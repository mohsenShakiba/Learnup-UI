import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";

// Keep punctuation inside a quoted English sentence in the same LTR run.
const englishRun =
  /(«[A-Za-z][A-Za-z .,?!’'-]*»|[’']?[A-Za-z]+(?:[ ’'-][A-Za-z]+)*)/g;

export function GrammarText({ text }: { text: string }) {
  return text.split(englishRun).map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <bdi
        key={i}
        dir="ltr"
        lang="en"
        style={{ whiteSpace: part.length <= 20 ? "nowrap" : "normal" }}
      >
        {part}
      </bdi>
    ),
  );
}

type ExampleProps = {
  lines: string[];
  translations?: string[];
};

function contractionPair(lines: string[]) {
  if (lines.length !== 2) return;
  const [full, short] = lines;
  const match = full.match(/^([A-Za-z]+) (am|is|are)\b(.*)$/);
  if (!match) return;

  const [, subject, verb, rest] = match;
  const ending = verb.slice(1);
  const contraction = subject + "'" + ending;
  if (short.replace("’", "'") !== contraction + rest) return;

  return {
    full: subject + " " + verb,
    short: short.slice(0, contraction.length),
    rest,
  };
}

export function GrammarExample({ lines, translations }: ExampleProps) {
  const pair = translations ? undefined : contractionPair(lines);

  return (
    <Box
      lang="en"
      dir="ltr"
      sx={(theme) => {
        const dark = theme.palette.mode === "dark";
        const accent = dark ? "#a6caff" : theme.palette.primary.dark;
        return {
          containerType: "inline-size",
          borderRadius: 1.75,
          bgcolor: alpha(
            dark ? theme.palette.primary.light : theme.palette.primary.main,
            dark ? 0.1 : 0.045,
          ),
          border: "1px solid",
          borderColor: alpha(accent, 0.16),
          px: 1.75,
          textAlign: "start",
          fontFamily: "Roboto, Arial, sans-serif",
          lineHeight: 1.55,
          "& strong": { color: accent, fontWeight: 700 },
          "& > * + *": {
            borderTop: "1px solid",
            borderColor: alpha(accent, 0.16),
          },
        };
      }}
    >
      {pair ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-evenly",
            gap: 1,
            py: 1.5,
            "@container (max-width: 19rem)": {
              flexDirection: "column",
              alignItems: "start",
              gap: 0.375,
              py: 1,
              "& [aria-hidden]": { display: "none" },
            },
          }}
        >
          <span>
            <b>{pair.full}</b>
            {pair.rest}
          </span>
          <Box
            component="span"
            aria-hidden
            sx={{ color: "text.secondary", fontSize: "1.15rem" }}
          >
            →
          </Box>
          <span>
            <strong>{pair.short}</strong>
            {pair.rest}
          </span>
        </Box>
      ) : (
        lines.map((line, i) => (
          <Box key={i} sx={{ py: 1 }}>
            <span style={{ whiteSpace: "pre-wrap" }}>{line}</span>
            {translations && (
              <Typography
                dir="rtl"
                lang="fa"
                variant="body2"
                sx={{ mt: 0.25, lineHeight: 1.8, textAlign: "start" }}
              >
                <GrammarText text={translations[i]} />
              </Typography>
            )}
          </Box>
        ))
      )}
    </Box>
  );
}
