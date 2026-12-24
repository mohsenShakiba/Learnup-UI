import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { toast } from '../../../shared/toast';
import type { ConversationItemResponse } from '../../../api/Learnup';
import { fileUrl, getFileById } from '../../../services/fetchFile';

export type PlaybackStatus = 'idle' | 'playing' | 'paused';

/** A single word with its start/end offset (seconds) inside the conversation audio. */
type WordTimestamp = {
  text: string;
  start: number;
  end: number;
};

/** The time range (seconds) a conversation item occupies inside the conversation audio. */
export type ConversationSegment = {
  itemId: number;
  clipUrl?: string;
  start: number;
  end: number;
};

type UseConversationAudioResult = {
  activeItemId: number | null;
  audioProgress: number;
  audioRef: RefObject<HTMLAudioElement | null>;
  playbackStatus: PlaybackStatus;
  playableItemCount: number;
  progressPercentage: number;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  hasAudio: (itemId: number | null | undefined) => boolean;
  playItemAudio: (itemId: number) => Promise<void>;
  play: () => Promise<void>;
  pause: () => void;
  restart: () => Promise<void>;
  playNextItem: () => Promise<void>;
  playPreviousItem: () => Promise<void>;
  handleAudioEnded: () => void;
  handleAudioError: () => void;
  handlePause: () => void;
  handleTimeUpdate: () => void;
};

const ConversationAudioContext = createContext<UseConversationAudioResult | null>(null);

/** Small epsilon (seconds) to make time comparisons tolerant of float drift. */
const TIME_EPSILON = 0.01;

/**
 * Aligns the flat word-timestamp list against the ordered conversation items to work
 * out the time range each item occupies. Words are assigned to items in order:
 * an item consumes as many words as its content has whitespace-separated tokens.
 * An item's end is the next item's start (so playback flows continuously); the
 * final item keeps its last word's end time.
 */
function legacySegments (conversationItems: ConversationItemResponse[], words: WordTimestamp[]): ConversationSegment[] {
  const orderedItems = [...conversationItems]
    .filter((item) => item.id != null)
    .sort((first, second) => first.order - second.order);

  const segments: ConversationSegment[] = [];
  let wordIndex = 0;

  for (const item of orderedItems) {
    const tokenCount = item.content.trim().split(/\s+/).filter(Boolean).length;

    if (tokenCount === 0 || wordIndex >= words.length) {
      continue;
    }

    const start = words[wordIndex].start;
    const lastWordIndex = Math.min(wordIndex + tokenCount, words.length) - 1;
    const end = words[lastWordIndex].end;
    wordIndex = lastWordIndex + 1;

    segments.push({ itemId: item.id as number, start, end });
  }

  for (let index = 0; index < segments.length - 1; index += 1) {
    segments[index].end = segments[index + 1].start;
  }

  return segments;
}

type Track = {
  url: string;
  segments: ConversationSegment[];
};

type Turn = {
  speaker: string;
  text: string;
  start_ms: number;
  end_ms: number;
  file: string;
};

async function loadTrack (voiceId: string, items: ConversationItemResponse[]): Promise<Track> {
  const isLegacy = voiceId.endsWith('.mp3');
  const jsonFile = isLegacy ? voiceId.slice(0, -4) + '.json' : `${voiceId}/metadata.json`;
  const data = JSON.parse(new TextDecoder().decode(await getFileById(jsonFile)));
  if (isLegacy) {
    return { url: fileUrl(voiceId), segments: legacySegments(items, data.words ?? []) };
  }

  // The recording is ordered by speaker turn. Never play a stale clip for a different line.
  if (data.conversation !== 'conversation.mp3' || !Array.isArray(data.turns)
    || data.turns.length !== items.length || !(data.duration_ms > 0)) {
    throw new Error('Invalid conversation metadata');
  }
  const segments = [...items].sort((a, b) => a.order - b.order).map((item, index) => {
    const turn: Turn = data.turns[index];
    if (turn.text !== item.content || ('person' in item && turn.speaker !== (item.person === 1 ? 'A' : 'B'))
      || turn.file !== String(index + 1).padStart(2, '0') + '.mp3'
      || !(turn.start_ms >= (data.turns[index - 1]?.end_ms ?? 0)
        && turn.start_ms < turn.end_ms && turn.end_ms <= data.duration_ms)) {
      throw new Error('Recording does not match the conversation');
    }
    return {
      itemId: item.id,
      start: turn.start_ms / 1000,
      end: turn.end_ms / 1000,
      clipUrl: fileUrl(`${voiceId}/${turn.file}`),
    };
  });
  return { url: fileUrl(`${voiceId}/conversation.mp3`), segments };
}

function useConversationAudioState (voiceId: string | null, conversationItems: ConversationItemResponse[]): UseConversationAudioResult {
  const [track, setTrack] = useState<Track | null>(null);
  const [activeItemId, setActiveItemId] = useState<number | null>(null);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>('idle');
  const [audioProgress, setAudioProgress] = useState(0);
  const [showTranslation, setShowTranslation] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const clipRef = useRef<ConversationSegment | null>(null);

  useEffect(() => {
    if (!voiceId) return;
    let cancelled = false;
    loadTrack(voiceId, conversationItems).then((recording) => {
      if (!cancelled) setTrack(recording);
    }).catch((err) => {
      if (!cancelled) {
        console.error('Failed to load conversation audio:', err);
        toast.info('فایل صوتی مکالمه در دسترس نیست.');
      }
    });
    return () => { cancelled = true; };
  }, [voiceId, conversationItems]);

  const segments = track?.segments ?? [];
  const audioDuration = segments.at(-1)?.end ?? 0;

  const segmentByItemId = useMemo(() => {
    const map = new Map<number, ConversationSegment>();
    segments.forEach((segment) => map.set(segment.itemId, segment));
    return map;
  }, [segments]);

  const progressPercentage = audioDuration > 0
    ? Math.min((audioProgress / audioDuration) * 100, 100)
    : 0;

  /** Returns the last segment whose start is at or before the given time. */
  const segmentAtTime = (time: number): ConversationSegment | null => {
    let match: ConversationSegment | null = null;

    for (const segment of segments) {
      if (time + TIME_EPSILON >= segment.start) {
        match = segment;
      } else {
        break;
      }
    }

    return match;
  };

  const handleAudioError = () => {
    setPlaybackStatus('idle');
    setActiveItemId(null);
    setAudioProgress(0);
    toast.info('پخش فایل صوتی ممکن نشد. دوباره امتحان کن.');
  };

  const startPlayback = async (segment?: ConversationSegment, clip = false) => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (segment) {
      clipRef.current = clip && segment.clipUrl ? segment : null;
      const src = clipRef.current?.clipUrl ?? track.url;
      if (audio.getAttribute('src') !== src || audio.error) audio.src = src;
      audio.currentTime = clipRef.current ? 0 : segment.start;
      setActiveItemId(segment.itemId);
      setAudioProgress(segment.start);
    }
    setPlaybackStatus('playing');
    try {
      await audio.play();
    } catch (err) {
      // A rapid second tap or pause cancels the first play promise.
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!audio.error) handleAudioError();
    }
  };

  const playItemAudio = async (itemId: number) => {
    const segment = segmentByItemId.get(itemId);
    if (segment) await startPlayback(segment, true);
  };

  const play = async () => {
    if (segments.length) await startPlayback(playbackStatus === 'paused' ? undefined : segments[0]);
  };

  const pause = () => {
    audioRef.current?.pause();
    setPlaybackStatus('paused');
  };

  const restart = async () => {
    if (segments.length) await startPlayback(segments[0]);
  };

  const playNextItem = async () => {
    if (segments.length === 0) {
      return;
    }

    const currentIndex = activeItemId == null
      ? -1
      : segments.findIndex((segment) => segment.itemId === activeItemId);
    const nextSegment = segments[currentIndex + 1] ?? segments[0];

    await startPlayback(nextSegment);
  };

  const playPreviousItem = async () => {
    if (segments.length === 0) {
      return;
    }

    const currentIndex = activeItemId == null
      ? 0
      : segments.findIndex((segment) => segment.itemId === activeItemId);
    const previousSegment = segments[currentIndex - 1] ?? segments[segments.length - 1];

    await startPlayback(previousSegment);
  };

  const handleAudioEnded = () => {
    setPlaybackStatus('idle');
    setActiveItemId(null);
    setAudioProgress(0);
  };

  const handlePause = () => {
    if (audioRef.current?.paused && !audioRef.current.ended && !audioRef.current.error) {
      setPlaybackStatus('paused');
    }
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio || audio.ended) return;
    const clip = clipRef.current;
    setAudioProgress((clip?.start ?? 0) + audio.currentTime);
    const segment = clip ?? segmentAtTime(audio.currentTime);
    if (segment) setActiveItemId(segment.itemId);
  };

  return {
    activeItemId,
    audioProgress,
    audioRef,
    playbackStatus,
    playableItemCount: segments.length,
    progressPercentage,
    showTranslation,
    onToggleTranslation: () => setShowTranslation((current) => !current),
    hasAudio: (itemId) => itemId != null && segmentByItemId.has(itemId),
    playItemAudio,
    play,
    pause,
    restart,
    playNextItem,
    playPreviousItem,
    handleAudioEnded,
    handleAudioError,
    handlePause,
    handleTimeUpdate,
  };
}

export function ConversationAudioProvider (props: { voiceId: string | null; conversationItems: ConversationItemResponse[]; children: ReactNode; }) {
  const conversationAudio = useConversationAudioState(props.voiceId, props.conversationItems);

  return createElement(ConversationAudioContext.Provider, { value: conversationAudio }, props.children);
}

export function useConversationAudio (): UseConversationAudioResult {
  const conversationAudio = useContext(ConversationAudioContext);

  if (!conversationAudio) {
    throw new Error('useConversationAudio must be used within ConversationAudioProvider');
  }

  return conversationAudio;
}
