import PropTypes from 'prop-types';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import { Box } from '@mui/material';
//
import Iconify from '../iconify';

// ----------------------------------------------------------------------

Icon.propTypes = {
  sx: PropTypes.object,
  checked: PropTypes.bool,
  whiteColor: PropTypes.bool,
};

export default function Icon({ checked = false, whiteColor = false, sx = {}, ...other }) {
  const theme = useTheme();

  const icon = (
    <Iconify
      icon="eva:checkmark-fill"
      sx={{
        fontSize: 12,
        transition: 'all 0.3s ease',
        opacity: checked ? 1 : 0,
        color: whiteColor ? theme.palette.grey[900] : theme.palette.common.white,
      }}
    />
  );

  return (
    <Box
      sx={{
        width: 20,
        height: 20,
        display: 'flex',
        borderRadius: '50%',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: checked
          ? whiteColor
            ? theme.palette.grey[100]
            : theme.palette.primary.main
          : 'transparent',
        border: whiteColor ? `1px solid ${theme.palette.divider}` : 'none',
        boxShadow: checked
          ? `0 2px 6px ${alpha(theme.palette.primary.main, 0.3)}`
          : whiteColor
          ? `0 2px 4px ${alpha(theme.palette.grey[500], 0.24)}`
          : 'none',
        transform: checked ? 'scale(1.2)' : 'scale(1)',
        transition: theme.transitions.create(['all'], {
          duration: theme.transitions.duration.shortest,
        }),
        ...sx,
      }}
      {...other}
    >
      {icon}
    </Box>
  );
}
