import PropTypes from "prop-types";
import { Link as RouterLink } from "react-router-dom";
// @mui
import { Box, Link } from "@mui/material";

const Logo = ({ disabledLink = false, sx }) => {
  const logo = (
    <Box
      component="img"
      src="/assets/mybest11.png"
      sx={{
        width: "100px",
        height: "auto",
        cursor: "pointer",
        ...sx,
      }}
    />
  );

  if (disabledLink) {
    return <><Box
        sx={{
          width: '100%',
          textAlign: 'center',
          py: 1,
        }}
      >
        {logo}
      </Box></>;
  }

  return (
    <Box
      sx={{
         display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: { xs: '60px', md: '80px' },
        py: 1,
        textAlign: 'center',
      }}
    >
      <Link to="/" component={RouterLink} sx={{ display: 'inline-block' }}>
        {logo}
      </Link>
    </Box>
  );
};

Logo.propTypes = {
  sx: PropTypes.object,
  disabledLink: PropTypes.bool,
};

export default Logo;
