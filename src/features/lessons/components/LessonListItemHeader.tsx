import { Box, Divider, Stack, Typography } from '@mui/material';
import { DurationBadge } from '../../../shared/components/DurationBadge';
import { LessonSectionIcon, type LessonSection } from './LessonSectionIcon';

const labels: Record<LessonSection, string> = {
    conversation: 'مکالمه',
    grammar: 'گرامر',
    vocabulary: 'لغات',
    test: 'آزمون',
};

type LessonListItemHeaderProps = {
    section: LessonSection;
    durationMinutes: number | null | undefined;
};

export function LessonListItemHeader ({
    section,
    durationMinutes,
}: LessonListItemHeaderProps) {
    return (
        <Stack spacing={1} >
            <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                <Stack
                    direction='row'
                    sx={{
                        gap: 1,
                        alignItems: 'center',
                        color: 'primary.main',
                    }}
                >
                    <LessonSectionIcon section={section} />
                    <Typography>{labels[section]}</Typography>
                </Stack>
                <Box sx={{ flex: 1 }} />
                <DurationBadge minutes={durationMinutes ?? 0} />
            </Stack>

            <Divider />
        </Stack>
    );
}
