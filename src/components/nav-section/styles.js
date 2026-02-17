// @mui
import { styled } from "@mui/material/styles";
import { ListItemIcon, ListItemButton } from "@mui/material";
import { useLocation } from "react-router-dom";

// ----------------------------------------------------------------------
// ✅ Styled Sidebar Navigation Item
export const StyledNavItem = styled(ListItemButton)(({ theme, active, hasChildren }) => ({
  ...theme.typography.body2,
  height: 48,
  display: "flex",
  alignItems: "center",
  position: "relative",
  textTransform: "capitalize",
  color: active 
    ? theme.palette.primary.dark 
    : theme.palette.text.secondary,
  backgroundColor: active 
    ? "#FFF6EC" 
    : "transparent",
  borderRadius: theme.shape.borderRadius,
  transition: "all 0.3s ease-in-out",

  // ✅ REMOVE default shadow/outlines
  boxShadow: "none !important",
  outline: "none !important",
  textShadow: "none !important",

  "&:hover": {
    backgroundColor: "#FFF6EC",
    color: theme.palette.primary.main,
    boxShadow: "none !important",
    outline: "none !important",
    textShadow: "none !important",
  },

  "&:focus": {
    boxShadow: "none !important",
    outline: "none !important",
    textShadow: "none !important",
  },

  "&:focus-visible": {
    boxShadow: "none !important",
    outline: "none !important",
    textShadow: "none !important",
  },

  ...(hasChildren && {
    backgroundColor: active 
      ? theme.palette.primary.main 
      : "transparent",
    "&:hover": {
      backgroundColor: "#FFF6EC",
      boxShadow: "none !important",
      outline: "none !important",
      textShadow: "none !important",
    },
  }),
}));


// ----------------------------------------------------------------------
// ✅ Styled Sidebar Navigation Icon
export const StyledNavItemIcon = styled(ListItemIcon)(({ theme }) => ({
  width: 22,
  height: 22,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#000000",
  transition: "color 0.3s ease-in-out",
  "&:hover": {
    color: theme.palette.primary.main,
  },
}));
