import { CircularProgress, IconButton } from "@mui/material";
import { useState } from "react";
import { playAudio } from "../../../services/audioService";
import { AppIcon } from '../../../shared/components/AppIcon';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "";

type Props = {
  voiceId: string;
  word: string;
  color: "primary" | "default";
};

export function VocabPlayButton ({ voiceId, word, color }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  const handlePlay = async () => {
    try {
      setIsLoading(true);
      await playAudio(`${apiBaseUrl}/Mobile/Files/${voiceId}`);
    } catch (err) {
      console.error("Failed to play vocab voice:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <IconButton size="small" color={color} aria-label={`پخش تلفظ ${word}`} onClick={handlePlay}>
      {isLoading ? <CircularProgress size={20} /> : <AppIcon>volume_up</AppIcon>}
    </IconButton>
  );
}
