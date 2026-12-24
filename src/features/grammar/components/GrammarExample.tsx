import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";

// Keep punctuation inside a quoted English sentence in the same LTR run.
const englishRun =
  /(«[A-Za-z][A-Za-z .,?!’'-]*»|[’']?[A-Za-z]+(?:[ ’'-][A-Za-z]+)*)/g;

const persianQuote = /(«[^«»]*[\u0600-\u06ff][^«»]*»)/g;

export function GrammarText({ text }: { text: string }) {
  return text.split(persianQuote).map((part, i) => {
    const content = englishTerms(part);
    return i % 2 === 0 ? content : (
      <span key={i} style={{ color: "var(--persian)", fontWeight: 600 }}>
        {content}
      </span>
    );
  });
}

function englishTerms(text: string) {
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
  const shared = translations?.length === 1 && lines.length === 2;
  const pair = translations && !shared ? undefined : contractionPair(lines);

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
          pb: shared ? 1 : 0,
          textAlign: "start",
          fontFamily: "Roboto, Arial, sans-serif",
          lineHeight: 1.55,
          color: "var(--english)",
          "& strong": { color: "text.primary", fontWeight: 700 },
          "& > * + *": {
            borderTop: shared ? "none" : "1px solid",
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
            pt: 1.5,
            pb: shared ? 0.5 : 1.5,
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
          <Box key={i} sx={{ pt: 1, pb: shared ? 0 : 1 }}>
            <span style={{ whiteSpace: "pre-wrap" }}>{line}</span>
            {translations && !shared && <Translation text={translations[i]} />}
          </Box>
        ))
      )}
      {shared && <Translation text={translations[0]} />}
    </Box>
  );
}

function Translation({ text }: { text: string }) {
  return (
    <Typography
      dir="rtl"
      lang="fa"
      variant="body2"
      sx={{ mt: 0.25, lineHeight: 1.8, textAlign: "start", color: "var(--persian)" }}
    >
      {englishTerms(text)}
    </Typography>
  );
}
