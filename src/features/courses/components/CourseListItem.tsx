import type { SxProps, Theme } from "@mui/material";
import { Box, LinearProgress, Stack, Typography, useTheme } from "@mui/material";
import { useNavigate } from "react-router-dom";
import type { CourseResponse } from "../../../api/Learnup";
import { AppIcon } from "../../../shared/components/AppIcon";
import { DotGrid } from "../../../shared/components/DotGrid";
import { DurationBadge } from "../../../shared/components/DurationBadge";
import { FancyButton } from "../../../shared/components/FancyButton";
import { CourseBlobs } from "./CourseBlobs";

type CourseListItemProps = {
  course: CourseResponse;
  sx?: SxProps<Theme>;
};


export function CourseListItem ({ course }: CourseListItemProps) {

  const navigate = useNavigate();
  const theme = useTheme();

  const progress = course.totalLessonsCount > 0
    ? (course.completedLessonsCount / course.totalLessonsCount) * 100
    : 0;

  const handleNavigateToCourseDetail = () => {
    navigate(`/courses/${course.id}`);
  };

  const stats = [
    { icon: "conversation", value: course.totalStories, label: "داستان" },
    { icon: "book_ribbon", value: course.totalGrammars, label: "گرامر" },
    { icon: "translate", value: course.totalVocabs, label: "کلمه" },
  ];

  return (
    <Box sx={{
      pb: 0.5,
      display: 'flex',
      height: '100%',
      boxSizing: 'border-box',
    }}>

      <Box
        sx={
          {
            position: 'relative',
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`,
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 2,
            p: 2
          }
        }
      >
        <Box />
        <Box sx={{ position: 'absolute', top: 16, right: 16, width: 140, height: 140, zIndex: 0 }}>
          <DotGrid zIndex={1} />
        </Box>
        {/* Header: big course code + level chip and English title */}
        <Stack direction="row" sx={{
          gap: 2,
          position: 'relative',
          alignItems: 'center',
          justifyContent: 'center',
          direction: 'rtl',
        }}>
          {/* Decorative blobs behind the course code */}
          <CourseBlobs />

          <Typography sx={{
            position: 'relative',
            zIndex: 1,
            fontSize: 130,
            color: theme.palette.mode === 'dark' ? '#e8ebf2' : '#18376e',
            fontFamily: 'Roboto',
            lineHeight: '100px',
            width: 60,
          }}>{course.code[0]}</Typography>

          <Typography sx={{
            position: 'relative',
            zIndex: 1,
            fontSize: 130,
            color: 'primary.main',
            fontFamily: 'Roboto',
            lineHeight: '100px',
          }}>{course.code[1]}</Typography>

          <Stack sx={{ alignItems: 'flex-start', gap: 1, position: 'relative', zIndex: 1 }}>
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1,
              py: 0.5,
              borderRadius: '4px',
              bgcolor: 'rgba(0,94,255,0.1)',
            }}>
              <Typography sx={{ fontSize: '0.75rem', color: 'primary.main' }}>{course.slug}</Typography>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main' }} />
            </Box>
            <Stack sx={{ alignItems: 'flex-start' }}>
              <Typography sx={{
                fontSize: 25,
                color: theme.palette.mode === 'dark' ? '#e8ebf2' : '#122444',
                lineHeight: '30px',
                fontFamily: 'Roboto',
              }}>English</Typography>
              <Typography sx={{
                fontSize: 25,
                color: theme.palette.mode === 'dark' ? '#e8ebf2' : '#122444',
                lineHeight: '30px',
                fontFamily: 'Roboto',
              }}>Course</Typography>
            </Stack>

            <Box sx={{ width: 60, height: '3px', borderRadius: 2, bgcolor: 'primary.main' }} />
          </Stack>
        </Stack>

        {/* Section heading + description */}
        <Stack direction="column" sx={{ gap: 1.5, position: 'relative' }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
            <Typography variant="h6">شروع مسیر</Typography>

            <Box sx={{ flex: 1 }} />
            <DurationBadge minutes={"15"} unit="hour" />
          </Stack>

          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {course.description}
          </Typography>

          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {course.brief}
          </Typography>

        </Stack>

        {/* Stats */}
        <Stack direction="row" sx={{
          justifyContent: 'space-around',
          position: 'relative'
        }}>
          {stats.map((stat) => (
            <Stack
              key={stat.label}
              sx={{
                width: 85,
                height: 80,
                alignItems: 'center',
                textAlign: 'center',
                p: 1.5,
                bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(0,94,255,0.15)' : 'rgba(0,94,255,0.02)',
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Box sx={{
                width: 42,
                height: 42,
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <AppIcon sx={{ color: 'primary.main' }}>{stat.icon}</AppIcon>
              </Box>
              <Typography variant="caption" sx={{
                color: 'text.primary',
              }}>
                {stat.value}  {stat.label}
              </Typography>

            </Stack>
          ))}
        </Stack>

        <Stack spacing={2} sx={{ position: 'relative' }}>
          <Box sx={{
          }}>
            <Stack spacing={1} sx={{ width: "100%" }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" sx={{ fontFamily: "Roboto", color: "text.secondary" }}>
                  {Math.round(progress)}%
                </Typography>

                <Typography variant="caption" sx={{ fontFamily: "Roboto", color: "text.secondary", direction: "rtl", textAlign: "right" }}>
                  {course.completedLessonsCount} of {course.totalLessonsCount} lessons
                </Typography>
              </Stack>
              <LinearProgress
                color="info"
                variant="determinate"
                value={progress}
                sx={{ borderRadius: 1 }}
              />
            </Stack>
          </Box>

          <FancyButton
            size="large"
            endIcon={
              <AppIcon>arrow_backward</AppIcon>
            }
            fullWidth
            onClick={handleNavigateToCourseDetail}
            variant='contained' >
            {course.completedLessonsCount > 0 ? 'ادامه بده' : 'بریم شروع کنیم'}
          </FancyButton>
        </Stack>
      </Box>
    </Box>
  );
}
