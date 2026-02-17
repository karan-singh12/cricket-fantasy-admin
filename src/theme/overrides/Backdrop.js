import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

export default function Backdrop(theme) {
  return {
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(theme.palette.primary.dark,0.5),
        },
        invisible: {
          background: 'transparent',
        },
      },
    },
  };
}
