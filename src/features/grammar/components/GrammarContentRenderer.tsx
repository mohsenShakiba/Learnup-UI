import { Box, Typography } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { alpha } from "@mui/material/styles";
import { HTMLTag, type GrammarLessonResponse } from "../../../api/Learnup";
import { GrammarExample, GrammarText } from "./GrammarExample";

type GrammarContentRendererProps = {
  lessons: GrammarLessonResponse[];
  pageTitle?: string;
};

type Block = {
  lesson: GrammarLessonResponse;
  examples?: string[];
  translations?: string[];
};

function groupLessons(lessons: GrammarLessonResponse[]) {
  const sections: { title: string; blocks: Block[] }[] = [];
  for (const lesson of [...lessons].sort((a, b) => a.order - b.order)) {
    const title = lesson.title?.trim() ?? "";
    if (!title || title !== sections.at(-1)?.title)
      sections.push({ title, blocks: [] });
    const { blocks } = sections.at(-1)!;

    // A multiline example can have one Persian translation per line.
    // Leave single explanations and mismatched blocks in their original order.
    if (lesson.htmlTag === HTMLTag.PARAGRAPH) {
      const lines = lesson.content.split(/\r?\n/);
      if (lesson.language === "en") {
        blocks.push({ lesson, examples: lines });
        continue;
      }
      const previous = blocks.at(-1);
      if (
        lesson.language === "fa" &&
        lines.length > 1 &&
        previous?.examples?.length === lines.length &&
        !previous.translations
      ) {
        previous.translations = lines;
        continue;
      }
    }
    blocks.push({ lesson });
  }
  return sections;
}

export function GrammarContentRenderer({
  lessons,
  pageTitle,
}: GrammarContentRendererProps) {
  const sections = groupLessons(lessons);
  return (
    <Box
      component="article"
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 2.5,
        overflowWrap: "anywhere",
        textAlign: "start",
      }}
    >
      {sections.map(({ blocks }, index) => (
        <Box
          key={blocks[0].lesson.id}
          component="section"
          sx={{ display: "flex", flexDirection: "column", gap: 1 }}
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
              lesson.content.trim() === pageTitle?.trim();
            return (
              <Box
                key={lesson.id}
                dir={lesson.language === "fa" ? "rtl" : "ltr"}
                lang={lesson.language}
                sx={duplicateTitle ? visuallyHidden : undefined}
              >
                <GrammarBlock lesson={lesson} />
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}

function GrammarBlock({ lesson }: { lesson: GrammarLessonResponse }) {
  const { htmlTag, content, language } = lesson;
  const text = language === "fa" ? <GrammarText text={content} /> : content;
  switch (htmlTag) {
    case HTMLTag.HEADING1:
      return (
        <Typography
          component="h1"
          variant="h4"
          sx={{ fontSize: "1.35rem", fontWeight: 800, lineHeight: 1.6 }}
        >
          {text}
        </Typography>
      );
    case HTMLTag.HEADING2:
      return (
        <Typography
          component="h2"
          variant="h5"
          sx={(theme) => ({
            fontSize: "1.08rem",
            lineHeight: 1.6,
            fontWeight: 700,
            "& bdi": {
              color:
                theme.palette.mode === "dark"
                  ? "#a6caff"
                  : theme.palette.primary.dark,
            },
          })}
        >
          {text}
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
