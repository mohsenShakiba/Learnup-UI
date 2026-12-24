import LightbulbOutlined from "@mui/icons-material/LightbulbOutlined";
import { Box, Typography } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { alpha } from "@mui/material/styles";
import { HTMLTag, VocabLevel, type GrammarLessonResponse, type GrammarResponse } from "../../../api/Learnup";
import { GrammarExample, GrammarText } from "./GrammarExample";

type Block = {
  lesson: GrammarLessonResponse;
  examples?: string[];
  translations?: string[];
};

function matchesTranslations(examples: string[], lines: string[]) {
  if (lines.length > 1) return lines.length === examples.length;
  // The importer quotes single and shared meanings, but leaves notes plain.
  return examples.length <= 2 && /^«.+»$/.test(lines[0].trim());
}

function groupLessons(lessons: GrammarLessonResponse[], level?: VocabLevel) {
  const sections: { title: string; blocks: Block[]; reminder: boolean }[] = [];
  for (const lesson of [...lessons].sort((a, b) => a.order - b.order)) {
    const title = lesson.title?.trim() ?? "";
    if (!title || title !== sections.at(-1)?.title)
      sections.push({ title, blocks: [], reminder: false });
    const { blocks } = sections.at(-1)!;

    if (lesson.htmlTag === HTMLTag.PARAGRAPH) {
      const lines = lesson.content.split(/\r?\n/);
      if (lesson.language === "en") {
        blocks.push({ lesson, examples: lines });
        continue;
      }
      const previous = blocks.at(-1);
      if (
        lesson.language === "fa" &&
        previous?.examples &&
        !previous.translations &&
        matchesTranslations(previous.examples, lines)
      ) {
        previous.translations = lines;
        continue;
      }
    }
    blocks.push({ lesson });
  }
  // Only the final A1 subsection can be a prose-only reminder.
  if (level === VocabLevel.A1 && sections.length > 1) {
    const last = sections.at(-1)!;
    const [heading, ...body] = last.blocks;
    last.reminder =
      heading.lesson.htmlTag === HTMLTag.HEADING2 &&
      body.length > 0 &&
      body.every(({ lesson }) => lesson.language === "fa" && lesson.htmlTag === HTMLTag.PARAGRAPH);
  }
  return sections;
}

export function GrammarContentRenderer({ grammar }: { grammar: GrammarResponse }) {
  const sections = groupLessons(grammar.lessons, grammar.level);
  return (
    <Box
      component="article"
      sx={({ palette }) => ({
        "--english": palette.mode === "dark" ? "#9ccaff" : palette.primary.dark,
        "--persian": palette.mode === "dark" ? "#80e1cb" : "#08695e",
        "--reminder": palette.mode === "dark" ? "#ffd183" : "#925100",
        "& bdi[lang=en]": {
          color: "var(--english)",
          fontFamily: "Roboto, Arial, sans-serif",
          fontWeight: 700,
        },
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 3.5,
        overflowWrap: "anywhere",
        textAlign: "start",
      })}
    >
      {sections.map(({ blocks, reminder }, index) => (
        <Box
          key={blocks[0].lesson.id}
          component="section"
          sx={({ palette }) => ({
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
            ...(reminder && {
              p: 2,
              borderRadius: 2,
              border: "1px solid",
              borderColor: alpha(palette.warning.main, 0.35),
              bgcolor: alpha(palette.warning.main, 0.08),
            }),
          })}
        >
          {blocks.map(({ lesson, examples, translations }, i) => {
            if (examples) {
              return (
                <GrammarExample
                  key={lesson.id}
                  lines={examples}
                  translations={translations}
                />
              );
            }
            const duplicateTitle =
              index === 0 &&
              i === 0 &&
              lesson.htmlTag === HTMLTag.HEADING1 &&
              lesson.content.trim() === grammar.name.trim();
            return (
              <Box
                key={lesson.id}
                dir={lesson.language === "fa" ? "rtl" : "ltr"}
                lang={lesson.language}
                sx={duplicateTitle ? visuallyHidden : undefined}
              >
                <GrammarBlock lesson={lesson} reminder={reminder} />
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}

function GrammarBlock({ lesson, reminder }: { lesson: GrammarLessonResponse; reminder: boolean }) {
  const { htmlTag, content, language } = lesson;
  const text = language === "fa" ? <GrammarText text={content} /> : content;
  switch (htmlTag) {
    case HTMLTag.HEADING1:
      return (
        <Typography
          component="h1"
          variant="h4"
          sx={{ fontSize: "1.6rem", fontWeight: 800, lineHeight: 1.6, mb: 0.5 }}
        >
          {text}
        </Typography>
      );
    case HTMLTag.HEADING2:
      return (
        <Typography
          component="h2"
          variant="h5"
          sx={{
            fontSize: "1.18rem",
            lineHeight: 1.65,
            fontWeight: 700,
            ...(reminder
              ? { color: "var(--reminder)", display: "flex", alignItems: "center", gap: 1 }
              : {
                  color: "text.primary",
                  borderInlineStart: "4px solid",
                  borderColor: "primary.main",
                  paddingInlineStart: 1.25,
                }),
          }}
        >
          {reminder && <LightbulbOutlined fontSize="small" />}
          <span>{text}</span>
        </Typography>
      );
    case HTMLTag.HEADING3:
    case HTMLTag.HEADING4:
    case HTMLTag.HEADING5: {
      const heading = `h${htmlTag}` as const;
      return (
        <Typography component={heading} sx={{ fontWeight: 700 }}>
          {text}
        </Typography>
      );
    }
    case HTMLTag.HORIZONTAL_RULE:
      return (
        <Box
          component="hr"
          sx={{
            my: 1,
            border: 0,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        />
      );
    case HTMLTag.FIGURE:
      return (
        <Box
          component="img"
          src={content}
          alt={lesson.title}
          sx={{ display: "block", width: "100%", borderRadius: 2 }}
        />
      );
    case HTMLTag.FIGCAPTION:
      return (
        <Typography
          component="figcaption"
          variant="caption"
          color="text.secondary"
        >
          {text}
        </Typography>
      );
    case HTMLTag.PREFORMATTED:
    case HTMLTag.CODE:
      return (
        <Box
          component="pre"
          sx={{
            m: 0,
            p: 1.5,
            overflowX: "auto",
            bgcolor: "action.hover",
            borderRadius: 1.5,
          }}
        >
          {content}
        </Box>
      );
    case HTMLTag.UNORDERED_LIST:
    case HTMLTag.ORDERED_LIST:
    case HTMLTag.LIST_ITEM:
      return (
        <Box
          component={htmlTag === HTMLTag.ORDERED_LIST ? "ol" : "ul"}
          sx={{ m: 0, paddingInlineStart: 2.5 }}
        >
          <li>{text}</li>
        </Box>
      );
    case HTMLTag.TABLE:
      return (
        <Box
          sx={{
            p: 1.5,
            whiteSpace: "pre-wrap",
            borderRadius: 1.5,
            bgcolor: "action.hover",
          }}
        >
          {content}
        </Box>
      );
    case HTMLTag.BLOCKQUOTE:
    case HTMLTag.STRONG: {
      const rule = htmlTag === HTMLTag.STRONG;
      return (
        <Box
          sx={(theme) => {
            const color = rule
              ? theme.palette.warning.main
              : theme.palette.primary.main;
            return {
              px: 1.5,
              py: 1,
              borderInlineStart: "3px solid",
              borderColor: color,
              bgcolor: alpha(color, 0.08),
            };
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {rule ? "Rule" : "Note"}
          </Typography>
          <Typography sx={{ fontWeight: rule ? 700 : 400, lineHeight: 1.8 }}>
            {text}
          </Typography>
        </Box>
      );
    }
    case HTMLTag.EMPHASIS:
      return (
        <Typography component="em" color="text.secondary">
          {text}
        </Typography>
      );
    default:
      return (
        <Typography
          component="p"
          sx={{
            fontSize: "0.9375rem",
            lineHeight: 1.85,
            whiteSpace: "pre-wrap",
          }}
        >
          {text}
        </Typography>
      );
  }
}
