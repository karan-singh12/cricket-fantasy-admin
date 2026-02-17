import PropTypes from "prop-types";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { styled, alpha } from "@mui/material/styles";
import { Box, Link, Drawer, Typography, Avatar } from "@mui/material";
import account from "../../../_mock/account";
import useResponsive from "../../../hooks/useResponsive";
import Logo from "../../../components/logo";
import Scrollbar from "../../../components/scrollbar";
import NavSection from "../../../components/nav-section";
import navConfig from "./Config";
import { red } from "@mui/material/colors";

// ----------------------------------------------------------------------

const NAV_WIDTH = 350;

const StyledAccount = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(2, 2.5),
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  backgroundColor: theme.palette.common.white,
  // position: "relative",

  // backgroundColor: alpha(theme.palette.grey[500], 0.12),bac
}));

// ----------------------------------------------------------------------

Nav.propTypes = {
  openNav: PropTypes.bool,
  onCloseNav: PropTypes.func,
};

export default function Nav({ openNav, onCloseNav }) {
  const { pathname } = useLocation();

  const isDesktop = useResponsive("up", "md");

  useEffect(() => {
    if (openNav) {
      onCloseNav();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const renderContent = (
    <Scrollbar
      sx={{
        height: 1,
        "& .simplebar-content": {
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#0000",
        },
      }}
    >
      <Box
  sx={{
    px: 2.5,
    py: 3,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  }}
>
  <Logo />
</Box>

      <Box  sx={{ mb: 5, mx: 2.5,color:"black", mt:1 }}>
        <Link underline="none">
          <StyledAccount>
            <Box sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                // width: "100%",
                textAlign: "center",
              }}>
              <Avatar
                src={account.photoURL}
                alt="User Photo"
                sx={{
                  bgcolor: "#D78F03",
                  color: "white",
                  width: 40,
                  height: 40,
                  fontWeight: "bold",
                }}
              >
                {!account.photoURL && account.name?.[0]?.toUpperCase()}
              </Avatar>
              <Typography
                variant="subtitle1"
                sx={{ ml: 2, fontWeight: 600, color: "#333" , textShadow:"none", cursor:"pointer" }}
              >
                My Best 11
              </Typography>
            </Box>

            <Box sx={{ ml: 2 }}>
              <Typography variant="subtitle2" sx={{ color: "text.primary" }}>
                {/* {account.displayName} */}
              </Typography>

              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {account.role}
              </Typography>
            </Box>
          </StyledAccount>
        </Link>
      </Box>

      <NavSection data={navConfig} />

      <Box sx={{ flexGrow: 1 }} />
    </Scrollbar>
  );

  return (
    <Box
      component="nav"
      sx={{
        flexShrink: { md: 0 },
        width: { md: NAV_WIDTH },
      }}
    >
      {isDesktop ? (
        <Drawer
          open
          variant="permanent"
          PaperProps={{
            sx: {
              width: NAV_WIDTH,
              // bgcolor: 'background.default',
              borderRightStyle: "dashed",
            },
          }}
        >
          {renderContent}
        </Drawer>
      ) : (
        <Drawer
          open={openNav}
          onClose={onCloseNav}
          ModalProps={{
            keepMounted: true,
          }}
          PaperProps={{
            sx: { width: NAV_WIDTH },
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </Box>
  );
}
