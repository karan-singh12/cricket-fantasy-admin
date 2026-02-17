import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { alpha } from "@mui/material/styles";
import {
  Box,
  Divider,
  Typography,
  Stack,
  MenuItem,
  Avatar,
  IconButton,
  Popover,
} from "@mui/material";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { toast } from "react-toastify";
import account from "../../../_mock/account";
import { logout } from "../../../features/AuthSlice";
import Swal from "sweetalert2";


export default function AccountPopover() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);

  const handleOpen = (event) => {
    setOpen(event.currentTarget);
  };

  const handleClose = () => {
    setOpen(null);
  };

  const handleLogout = () => {
    Swal.fire({
      
      title: "Are you sure you want to log out?",
      text: "You won't be able to stay logged in!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "theme.palette.text.secondary",
      confirmButtonText: "Yes, Log out!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        dispatch(logout());
        toast.success("You have been successfully logged out");
        localStorage.clear();
        navigate("/login", { replace: true });
      }
    });
  };

  return (
    <>
      <IconButton
        onClick={handleOpen}
        sx={{
          p: 0,
          position: 'relative',
          ...(open && {
            "&:before": {
              zIndex: 1,
              content: "''",
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              position: "absolute",
              // bgcolor: (alpha("#1E2022", 0.8)),
            },
          }),
        }}
      >
        <Avatar style={{backgroundColor:"#D78F03"}} src={account.photoURL} alt={account.displayName?.charAt(0) } />
        <Box
          sx={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            backgroundColor: 'white',
            borderRadius: '50%',
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid #D78F03',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
        >
          <KeyboardArrowDownIcon 
            sx={{ 
              fontSize: 12, 
              color: '#D78F03',
              transition: 'transform 0.2s ease',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)'
            }} 
          />
        </Box>
      </IconButton>

      <Popover
        open={Boolean(open)}
        anchorEl={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          sx: {
            p: 0,
            mt: 1.5,
            ml: 0.75,
            width: 200,
            backgroundColor:"#FFF6EC",
            "& .MuiMenuItem-root": {
              typography: "body2",
              borderRadius: 0.75,
            },
          },
        }}
      >
        {
          account.displayName && account.email ? (<Box sx={{ my: 1.5, px: 2.5 }}>
          <Typography variant="subtitle2" noWrap>
            {account.displayName}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }} noWrap>
            {account.email}
          </Typography>
        </Box>) : null
        }

        <Divider sx={{ borderStyle: "dashed" }} />
        <MenuItem
          onClick={() => {
            handleClose();
            navigate("/profile");
          }}
          sx={{ m: 1 }}
        >
          My Profile
        </MenuItem>

        
        <Divider sx={{ borderStyle: "dashed" }} />
        <MenuItem
          onClick={() => {
            handleClose();
            navigate("/global-settings");
          }}
          sx={{ m: 1 }}
        >
          Global Settings
        </MenuItem>

        <Divider sx={{ borderStyle: 'dashed' }} />
        <MenuItem
          onClick={() => {
            handleClose();
            handleLogout();
          }}
          sx={{ m: 1 }}
        >
          Logout
        </MenuItem>
      </Popover>
    </>
  );
}
