import {
  Box,
  CardContent,
  CardHeader,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Avatar,
  Button,
  CircularProgress,
  Typography,
  Paper,
  Stack,
  Divider,
  useTheme,
  useMediaQuery,
  IconButton,
  Chip,
  Alert,
} from "@mui/material";
import { Form, FormikProvider, useFormik } from "formik";
import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useParams } from "react-router-dom";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import CardLayout from "../../layouts/CardLayout";
import errorHandler from "../../utils/errorHandler";
import { toast } from "react-toastify";
import subadminList from "../../services/subadminservice";
import { subAdminSchema, userSchema } from "../../utils/Schema";
import Iconify from "../../components/iconify";
import { alpha } from "@mui/material/styles";
import { 
  Edit as EditIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  ToggleOn as ToggleOnIcon
} from "@mui/icons-material";

function EditAddEmail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  
  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      status: typeof data?.status === "number" ? data.status : 1,
      id: "",
    },
    validationSchema: subAdminSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
     
        const res = id
          ? await subadminList.edit(values)
          : await subadminList.add(values);

       
        toast.success(res?.data?.message);
        navigate("/sub-admin");
      } catch (error) {
        errorHandler(error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const {
    values,
    errors,
    touched,
    handleSubmit,
    getFieldProps,
    setFieldValue,
    resetForm,
  } = formik;

  useEffect(() => {
    if (id) {
      const getSubadminSingle = async () => {
        try {
          const response = await subadminList.getById({ id });
          const resData = response?.data?.data;
          resetForm({
            values: {
              id: resData?.id,
              name: resData?.name || "",
              email: resData?.email || "",
              status: Number(resData?.status),
            },
          });
          setData(resData);
        } catch (error) {
          errorHandler(error);
        }
      };

      getSubadminSingle();
    } else {
      if (!id) {
        resetForm({
          values: {
            id: "",
            name: "",
            email: "",
            status: "",
          },
        });
        setData(null);
      }
    }
  }, [id, resetForm]);

  return (
    <Box>
      <Helmet>
        <title>{id ? "Edit Sub Admin" : "Add New Sub Admin"} | MyBest11 Admin</title>
      </Helmet>
      
      <CardLayout backLink="/sub-admin">
        <CardHeader 
          title={
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: theme.palette.primary.main,
                }}
              >
                <Iconify icon="mdi:account-plus" width={24} height={24} />
              </Box>
              <Box>
                <Typography variant="h4" fontWeight={700} color="text.primary">
                  {id ? "Edit Sub Admin" : "Add New Sub Admin"}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {id ? "Update sub admin information and settings" : "Create a new sub admin account"}
                </Typography>
              </Box>
            </Stack>
          }
          sx={{
            backgroundColor: theme.palette.background.default,
            borderBottom: `1px solid ${theme.palette.divider}`,
            pb: 3,
            pt: 3
          }}
        />
        
        <CardContent sx={{ p: 0 }}>
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Box sx={{ p: 3 }}>
                {/* Form Fields Section */}
                <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3,
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 2
                  }}
                >
                  <Stack spacing={3}>
                    <Box>
                      <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
                        Sub Admin Information
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Fill in the sub admin's basic information below
                      </Typography>
                    </Box>
                    
                    <Divider />
                    
                    {/* Form Summary */}
                    <Box sx={{ 
                      p: 2, 
                      backgroundColor: alpha(theme.palette.info.main, 0.05),
                      border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                      borderRadius: 2
                    }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Iconify 
                          icon="mdi:information-outline" 
                          width={20} 
                          height={20} 
                          sx={{ color: theme.palette.info.main }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          <strong>Form Status:</strong> {Object.keys(errors).length > 0 
                            ? `${Object.keys(errors).length} validation error(s) found` 
                            : 'All fields are valid'
                          }
                        </Typography>
                      </Stack>
                    </Box>
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Full Name"
                          name="name"
                          required
                          placeholder="Enter sub admin's full name"
                          onBlur={(e) => {
                            const trimmedValue = e.target.value.trim();
                            if (trimmedValue !== e.target.value) {
                              setFieldValue("name", trimmedValue);
                            }
                          }}
                          inputProps={{
                            maxLength: 30,
                          }}
                          onInput={(e) => {
                            e.target.value = e.target.value.replace(
                              /[^A-Za-z\s]/g,
                              ""
                            );
                          }}
                          error={Boolean(touched?.name && errors?.name)}
                          {...getFieldProps("name")}
                          InputProps={{
                            startAdornment: (
                              <PersonIcon sx={{ color: 'text.secondary', mr: 1 }} />
                            ),
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&:hover': {
                                backgroundColor: alpha(theme.palette.primary.main, 0.02),
                              },
                              '&.Mui-focused': {
                                borderColor: theme.palette.primary.main,
                              },
                            },
                          }}
                        />
                        <FieldErrorMessage formik={formik} name={"name"} />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Email Address"
                          name="email"
                          required
                          type="email"
                          placeholder="Enter sub admin's email address"
                          onBlur={(e) => {
                            const trimmedValue = e.target.value.trim();
                            if (trimmedValue !== e.target.value) {
                              setFieldValue("email", trimmedValue);
                            }
                          }}
                          error={Boolean(touched?.email && errors?.email)}
                          {...getFieldProps("email")}
                          InputProps={{
                            startAdornment: (
                              <EmailIcon sx={{ color: 'text.secondary', mr: 1 }} />
                            ),
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&:hover': {
                                backgroundColor: alpha(theme.palette.primary.main, 0.02),
                              },
                              '&.Mui-focused': {
                                borderColor: theme.palette.primary.main,
                              },
                            },
                          }}
                        />
                        <FieldErrorMessage formik={formik} name="email" />
                      </Grid>
                      
                      {id && (
                        <Grid item xs={12} md={6}>
                          <FormControl fullWidth>
                            <InputLabel
                              id="status-select-label"
                              error={Boolean(touched?.status && errors?.status)}
                            >
                              Account Status
                            </InputLabel>
                            <Select
                              labelId="status-select-label"
                              id="status-select"
                              value={values?.status}
                              label="Account Status"
                              onChange={(e) =>
                                setFieldValue("status", Number(e?.target?.value))
                              }
                              error={Boolean(touched?.status && errors?.status)}
                              sx={{
                                borderRadius: 2,
                                '& .MuiOutlinedInput-root': {
                                  '&:hover': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.02),
                                  },
                                  '&.Mui-focused': {
                                    borderColor: theme.palette.primary.main,
                                  },
                                },
                              }}
                            >
                              <MenuItem value={1}>Active</MenuItem>
                              <MenuItem value={0}>Inactive</MenuItem>
                            </Select>
                          </FormControl>
                          <FieldErrorMessage formik={formik} name={"status"} />
                        </Grid>
                      )}
                    </Grid>
                  </Stack>
                </Paper>
              </Box>
              
              <Box sx={{ 
                p: 3, 
                backgroundColor: theme.palette.background.default,
                borderTop: `1px solid ${theme.palette.divider}`,
                mt: 3
              }}>
                <SaveButton loading={formik.isSubmitting} id={id} />
              </Box>
            </Form>
          </FormikProvider>
        </CardContent>
      </CardLayout>
    </Box>
  );
}

export default EditAddEmail;
