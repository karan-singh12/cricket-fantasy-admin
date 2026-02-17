import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { alpha } from '@mui/material/styles';
import { Box, Divider, Typography, Stack, MenuItem, Avatar, IconButton, Popover } from '@mui/material';
import { toast } from "react-toastify"
import { logout } from '../../../features/AuthSlice';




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
        dispatch(logout());
        toast.success('You have been successfully logged out')
        localStorage.clear();
        navigate('/login', { replace: true });
    }

    return (
        <>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5} sx={{
                // float: "left",
                // marginLeft: '15px',
                position: "absolute",
                top: "5px",
                left: '15px',
                color: 'text.secondary'
            }}>
                <Typography variant="h4" gutterBottom>
                    User
                </Typography>
            </Stack>
        </>
    );
}
