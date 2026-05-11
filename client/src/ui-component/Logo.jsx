// material-ui
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// project imports

import logoLight from 'assets/images/logo.svg';

export default function Logo() {
  const theme = useTheme();
  const [useImage, setUseImage] = useState(true);

  const handleImageError = () => {
    setUseImage(false);
  };

  if (useImage) {
    return (
      <Box
        component="img"
        src={logoLight}
        alt="JuansMontoyaFA"
        width={120}
        onError={handleImageError}
        sx={{ filter: theme.vars.palette.mode === 'dark' ? 'invert(1)' : 'none' }}
      />
    );
  }

  return (
    <Box
      sx={{
        minWidth: 100,
        minHeight: 32,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 1,
        bgcolor: theme.vars.palette.grey[100]
      }}
    >
      <Typography variant="h6" sx={{ letterSpacing: 1, fontWeight: 700 }}>
        JUANSMONTOYAF
      </Typography>
    </Box>
  );
}
