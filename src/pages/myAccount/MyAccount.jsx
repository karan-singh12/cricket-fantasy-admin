import { 
  Box, 
  CardContent, 
  CardHeader, 
  Grid, 
  TextField, 
  Typography, 
  Avatar, 
  Divider, 
  Paper,
  Stack,
  Alert,
  Chip
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import CardLayout from '../../layouts/CardLayout';
import errorHandler from '../../utils/errorHandler';
import ResetPassword from '../auth/ChangePassword';
import { apiAuth } from '../../services/authService';
import { LoadingButton } from '@mui/lab';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { adminSchema } from '../../utils/Schema';
import Iconify from '../../components/iconify/Iconify';

const MyAccount = () => {
  const navigate = useNavigate();
  const [data, setData] = useState();
  const [isChanged, setIsChanged] = useState(false);

  const formik = useFormik({
    initialValues: { name: '', email: '' },
    validationSchema: adminSchema,
    onSubmit: (values, { setSubmitting }) => {
      apiAuth
        .updateAdminProfile(values)
        .then((res) => {
          toast.success(res?.data?.message);
          navigate('/dashboard');
        })
        .catch((err) => {
          errorHandler(err);
          setSubmitting(false);
        });
    },
  });

  const { errors, touched, isSubmitting, handleSubmit, getFieldProps } = formik;
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiAuth.getAdminDetails();
        const adminData =  response?.data?.data;
        setData(adminData);
         localStorage.setItem("email",adminData.email)
         localStorage.setItem("name",adminData.name)
        formik.setValues({
          name: adminData?.name || '',
          email: adminData?.email || '',
          // phoneNumber: adminData?.phoneNumber || '',
        });
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (data) {
      const { name, email } = data;
      const { name: formName, email: formEmail} = formik.values;

      // Check if any value is different from the initial data
      setIsChanged(
        name !== formName || email !== formEmail 
      );
    }
  }, [formik.values, data]);

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Box sx={{ py: 3 }}>
      <CardLayout>
        <CardHeader 
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {/* <Iconify icon="mdi:account-circle" sx={{ fontSize: 28, color: 'primary.main' }} /> */}
              <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary' }}>
                My Account
              </Typography>
            </Box>
          }
          sx={{
            pb: 0,
            '& .MuiCardHeader-content': {
              minHeight: 60,
            }
          }}
        />
        <CardContent sx={{ pt: 0 }}>
          {/* Profile Header Section */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4, 
              mb: 4, 
              background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid item>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    fontSize: '2rem',
                    fontWeight: 600,
                    bgcolor: 'primary.main',
                    border: '4px solid white',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                  }}
                >
                  {getInitials(data?.name)}
                </Avatar>
              </Grid>
              <Grid item xs>
                <Stack spacing={1}>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {data?.name || 'Admin User'}
                  </Typography>
                  <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                    {data?.email || 'admin@example.com'}
                  </Typography>
                  <Chip 
                    label="Administrator" 
                    color="primary" 
                    variant="outlined"
                    size="small"
                    sx={{ alignSelf: 'flex-start' }}
                  />
                </Stack>
              </Grid>
            </Grid>
          </Paper>

          {/* Profile Information Form */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4, 
              mb: 4, 
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              background: 'white'
            }}
          >
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
                Personal Information
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Update your account information and settings
              </Typography>
            </Box>

            {isChanged && (
              <Alert 
                severity="info" 
                sx={{ mb: 3 }}
                action={
                  <Chip 
                    label="Changes detected" 
                    color="primary" 
                    size="small" 
                    variant="outlined"
                  />
                }
              >
                You have unsaved changes. Click update to save your modifications.
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    {...getFieldProps('name')}
                    error={touched.name && Boolean(errors.name)}
                    helperText={touched.name && errors.name}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    InputProps={{
                      startAdornment: (
                        <Iconify 
                          icon="mdi:account" 
                          sx={{ mr: 1, color: 'text.secondary' }} 
                        />
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    {...getFieldProps('email')}
                    error={touched.email && Boolean(errors.email)}
                    helperText={touched.email && errors.email}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    InputProps={{
                      startAdornment: (
                        <Iconify 
                          icon="mdi:email" 
                          sx={{ mr: 1, color: 'text.secondary' }} 
                        />
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main',
                        },
                      },
                    }}
                  />
                </Grid>
                {/* <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    {...getFieldProps('phoneNumber')}
                    error={touched.phoneNumber && Boolean(errors.phoneNumber)}
                    helperText={touched.phoneNumber && errors.phoneNumber}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    InputProps={{
                      startAdornment: (
                        <Iconify 
                          icon="mdi:phone" 
                          sx={{ mr: 1, color: 'text.secondary' }} 
                        />
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main',
                        },
                      },
                    }}
                  />
                </Grid> */}
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <LoadingButton
                      size="large"
                      type="submit"
                      variant="contained"
                      loading={isSubmitting}
                      disabled={!isChanged || isSubmitting}
                      startIcon={<Iconify icon="mdi:content-save" />}
                      sx={{ 
                        px: 4, 
                        py: 1.5, 
                        borderRadius: 2,
                        fontWeight: 600,
                        textTransform: 'none',
                        fontSize: '1rem',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        '&:hover': {
                          boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
                        }
                      }}
                    >
                      {isSubmitting ? 'Updating...' : 'Update Profile'}
                    </LoadingButton>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Paper>

          {/* Divider */}
          <Box sx={{ my: 4, display: 'flex', alignItems: 'center' }}>
            <Divider sx={{ flex: 1 }} />
            <Typography 
              variant="body2" 
              sx={{ 
                px: 2, 
                color: 'text.secondary',
                fontWeight: 500
              }}
            >
              Security Settings
            </Typography>
            <Divider sx={{ flex: 1 }} />
          </Box>

          {/* Password Reset Section */}
          <Paper 
            elevation={0} 
            sx={{ 
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              background: 'white',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ 
              p: 3, 
              background: 'linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%)',
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Password Management
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                Change your password to keep your account secure
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <ResetPassword />
            </Box>
          </Paper>
        </CardContent>
      </CardLayout>
    </Box>
  );
};

export default MyAccount;
