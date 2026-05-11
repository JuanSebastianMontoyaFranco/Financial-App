// material-ui
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

// ==============================|| FOOTER - AUTHENTICATION 2 & 3 ||============================== //

const accentColor = '#6c152e';

export default function AuthFooter() {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
      <Typography
        variant="subtitle2"
        component={Link}
        href="https://juansmontoyaf.com"
        target="_blank"
        underline="hover"
        sx={{ color: accentColor }}
      >
        juansmontoyaf.com
      </Typography>
      <Typography
        variant="subtitle2"
        component={Link}
        href="https://juansmontoyaf.com"
        target="_blank"
        underline="hover"
        sx={{ color: accentColor }}
      >
        &copy; juansmontoyaf.com
      </Typography>
    </Stack>
  );
}
