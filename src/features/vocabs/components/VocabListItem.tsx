import {
  Box,
  Card,
  Chip,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  Typography
} from "@mui/material";
import { alpha, darken, lighten } from "@mui/material/styles";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { LeitnerBoxService } from "../../../api/Learnup";
import type { VocabResponse } from "../../../api/Learnup/models/VocabResponse";
import type { VocabSenseResponse } from "../../../api/Learnup/models/VocabSenseResponse";
import { VocabType } from "../../../api/Learnup/models/VocabType";
import { AppIcon } from "../../../shared/components/AppIcon";
import { lessonMeanings, normalizeVocabSense, VOCAB_BADGES } from "../vocabSense";
import { VocabPlayButton } from "./VocabPlayButton";

type Props = {
  lessonView?: boolean;
  showBookmark?: boolean;
  vocab: VocabResponse;
};

function hasSenseDetails (sense: VocabSenseResponse) {
  return Boolean(sense.description || sense.example || sense.exampleTranslation);
}

type TranslationRowProps = {
  lessonView?: boolean;
  translation: string | null;
  type?: VocabType;
  primary?: boolean;
};

function TranslationRow ({ lessonView, translation, type = VocabType.UNKNOWN, primary }: TranslationRowProps) {
  const badge = VOCAB_BADGES[type] ?? VOCAB_BADGES[VocabType.UNKNOWN];
  const label = lessonView ? badge.labelFa : badge.label;
  if (!label && !translation) return null;

  return (
    <Stack direction="row" sx={{ alignItems: lessonView ? "flex-start" : "center", gap: 1 }}>
      {label && (
        <Chip
          lang={lessonView ? "fa" : "en"}
          label={label}
          size="small"
          color={badge.color}
          sx={(theme) => {
            const base = { height: 20, fontSize: 12, flexShrink: 0 };
            if (!lessonView || badge.color === "default") return base;

            const accent = theme.palette[badge.color].main;
            const dark = theme.palette.mode === "dark";
            return {
              ...base,
              height: 24,
              borderRadius: 0.875,
              bgcolor: alpha(accent, dark ? 0.2 : 0.09),
              color: dark ? lighten(accent, 0.55) : darken(accent, 0.28),
            };
          }}
        />
      )}
      {translation && (
        <Typography variant={lessonView || primary ? "body1" : "body2"} dir="rtl" sx={{ overflowWrap: "anywhere" }}>
          {translation.replaceAll(",", "،")}
        </Typography>
      )}
    </Stack>
  );
}

function SenseDetails ({ sense, lessonView }: { sense: VocabSenseResponse; lessonView: boolean }) {
  return (
    <>
      {sense.description && (
        <Typography variant="body2" dir="auto">
          {sense.description}
        </Typography>
      )}

      {(sense.example || sense.exampleTranslation) && (
        <Stack spacing={0.5} sx={{ color: "text.secondary" }}>
          {sense.example && (
            <Typography variant="body2" dir="ltr" lang="en" sx={{ fontStyle: "italic" }}>
              {sense.example}
            </Typography>
          )}

          {sense.exampleTranslation && (
            <Typography variant="body2" dir="rtl" sx={{ textAlign: lessonView ? "start" : "end" }}>
              {sense.exampleTranslation}
            </Typography>
          )}
        </Stack>
      )}
    </>
  );
}

export function VocabListItem ({ vocab, lessonView = false, showBookmark = true }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [isInLeitnerBox, setIsInLeitnerBox] = useState(vocab.isInLeitnerBox);

  useEffect(() => {
    setIsInLeitnerBox(vocab.isInLeitnerBox);
  }, [vocab.isInLeitnerBox]);

  const addToLeitnerMutation = useMutation({
    mutationFn: () => LeitnerBoxService.addVocabToLeitnerBox(vocab.id),
    onSuccess: () => {
      setIsInLeitnerBox(true);
      setOpen(true);
    },
  });

  const handleAddToLeitner = () => {
    if (isInLeitnerBox || addToLeitnerMutation.isPending) return;
    addToLeitnerMutation.mutate();
  };

  const senses = vocab.senses.map(normalizeVocabSense);
  const hasBaseForm = Boolean(vocab.parentVocab || vocab.parentVocabDescription);
  const canExpand = lessonView && Boolean(vocab.description || hasBaseForm || senses.some(hasSenseDetails));
  const showDetails = !lessonView || expanded;

  const meanings = lessonView
    ? lessonMeanings(vocab.translation, senses).filter((row) =>
      row.translation || (expanded && row.senses.some(hasSenseDetails))
    )
    : senses.map((sense) => ({ type: sense.type, translation: sense.translation, senses: [sense] }));

  const playButton = vocab.voiceId && (
    <VocabPlayButton voiceId={vocab.voiceId} word={vocab.word} color={lessonView ? "primary" : "default"} />
  );

  return (
    <Card dir={lessonView ? "rtl" : "ltr"} sx={{ px: 2, py: lessonView ? 1.5 : 2 }}>
      <Stack spacing={1}>

        <Stack direction="row" sx={{ alignItems: "center" }}>
          <Typography
            variant="body1"
            dir="ltr"
            lang="en"
            sx={{
              overflowWrap: "anywhere",
              ...(lessonView ? {
                fontFamily: "Roboto, Arial, sans-serif",
                fontSize: "1.25rem",
                fontWeight: 600,
                lineHeight: 1.3,
                textAlign: "end",
              } : { textTransform: "capitalize", fontWeight: 500 }),
            }}
          >
            {vocab.word}
          </Typography>

          {lessonView && playButton}
          <Box sx={{ flex: 1 }} />

          {showBookmark &&
            <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
              {!lessonView && playButton}
              <IconButton
                onClick={handleAddToLeitner}
                disabled={addToLeitnerMutation.isPending}
                size="small"
                aria-label={isInLeitnerBox ? "Saved in Leitner box" : "Save to Leitner box"}
                sx={{ color: isInLeitnerBox ? "primary.main" : "text.secondary" }}
              >
                <AppIcon>{isInLeitnerBox ? "bookmark" : "bookmark_border"}</AppIcon>
              </IconButton>
            </Stack>
          }
          {canExpand && (
            <IconButton
              size="small"
              aria-label={expanded ? `پنهان کردن جزئیات ${vocab.word}` : `نمایش جزئیات ${vocab.word}`}
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              <AppIcon sx={{ transform: expanded ? "rotate(180deg)" : "none" }}>expand_more</AppIcon>
            </IconButton>
          )}
        </Stack>

        {!lessonView && <TranslationRow primary translation={vocab.translation} />}

        {lessonView && expanded && hasBaseForm && (
          <Stack direction="row" sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            {vocab.parentVocab && <Chip dir="ltr" lang="en" size="small" label={vocab.parentVocab} />}
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {vocab.parentVocabDescription || "شکل پایهٔ کلمه"}
            </Typography>
          </Stack>
        )}

        {showDetails && vocab.description && (
          <Typography variant="body2" dir={lessonView ? "auto" : undefined} sx={{ color: "text.secondary" }}>
            {vocab.description}
          </Typography>
        )}

        {meanings.length > 0 && (
          <Stack spacing={showDetails ? 1.5 : 1}>
            {meanings.map((row, index) => (
              <Stack key={row.senses[0]?.id ?? "summary"} spacing={1.5}>
                {showDetails && (!lessonView || index > 0) && <Divider />}
                <TranslationRow lessonView={lessonView} type={row.type} translation={row.translation} />

                {showDetails && row.senses.map((sense) => (
                  <SenseDetails key={sense.id} sense={sense} lessonView={lessonView} />
                ))}
              </Stack>
            ))}
          </Stack>
        )}

        <Snackbar
          open={open}
          autoHideDuration={3000}
          onClose={() => setOpen(false)}
          message="Note archived"
          color="success"
        />

      </Stack>

    </Card>
  );
}
