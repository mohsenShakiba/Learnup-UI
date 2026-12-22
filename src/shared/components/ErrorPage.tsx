import { Alert, Box, Button, Typography } from '@mui/material';
import { pageLayout } from '../theme/pageLayout';

type ErrorPageProps = {
  inline?: boolean;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function ErrorPage ({
  inline = false,
  title = 'خطا!',
  message = 'خطا در دریافت اطلاعات',
  actionLabel,
  onAction,
}: ErrorPageProps) {
  return (
    <Box
      component={inline ? 'div' : 'main'}
      sx={{
        ...(!inline && pageLayout),
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
      }}
    >
      <Alert
        severity="error"
        sx={{
          width: '100%',
          textAlign: 'left',
        }}
        action={
          onAction && actionLabel ? (
            <Button color="inherit" size="small" onClick={onAction}>
              {actionLabel}
            </Button>
          ) : undefined
        }
      >
        <Typography component="h1" variant="h6" sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        <Typography component="p" variant="body2">
          {message}
        </Typography>
      </Alert>
    </Box>
  );
}
