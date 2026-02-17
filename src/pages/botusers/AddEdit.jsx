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
import botuserService from "../../services/botusersService";
import { userSchema } from "../../utils/Schema";
import { IMAGE_BASE } from "../../utils/constants";
import Iconify from "../../components/iconify";
import { alpha } from "@mui/material/styles";
import { 
  CloudUpload as CloudUploadIcon,
  Edit as EditIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon
} from "@mui/icons-material";

function EditAddUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [imageLoading, setImageLoading] = React.useState(false);
  const [imagePreview, setImagePreview] = React.useState(null);
  const [selectedImage, setSelectedImage] = React.useState(null);
  const fileInputRef = React.useRef(null);

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      image: "",
      id: "",
    },
    validationSchema: userSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("email", values.email);
        formData.append("phone", values.phone);
        formData.append("imagePath", "user");

        if (id) {
          formData.append("id", id);
        }

        if (selectedImage && selectedImage !== data?.image_url) {
          formData.append("image", selectedImage);
        }

        const res = id
          ? await botuserService.edit(formData)
          : await botuserService.add(values);

        toast.success(res?.data?.message);
        navigate("/users");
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
          const response = await botuserService.getById({ id });
          const resData = response?.data?.data;
         
          resetForm({
            values: {
              id: resData?.id,
              name: resData?.name || "",
              email: resData?.email || "",
              phone: resData?.phone || "",
              image: resData?.image_url || "",
            },
          });
          setData(resData);
        } catch (error) {
          errorHandler(error);
        }
      };

      getSubadminSingle();
    } else {
      resetForm({
        values: {
          name: "",
          email: "",
          phone: "",
          image: "",
          id: "",
        },
      });
      setData(null);
    }
  }, [id, resetForm]);

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0];
    const validTypes = ["image/jpeg", "image/png", "image/gif"];

    if (selectedImage && selectedImage.name === file?.name) {
      toast.error("You cannot upload the same image again.");
      fileInputRef.current.value = "";
      return;
    }

    if (file && validTypes.includes(file.type)) {
      setImageLoading(true);
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
      formik.setFieldValue("image", file);
      setTimeout(() => {
        setImageLoading(false);
      }, 2000);
    } else {
      toast.error("Please upload a valid image (JPEG, PNG, or GIF).");
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    const loadImage = async () => {
      try {
        const response = await fetch(`${IMAGE_BASE}${data?.image_url}`);
     
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setImagePreview(url);
      } catch (err) {
        console.error("Failed to load image", err);
      }
    };

    if (data?.image_url) {
      loadImage();
    }
  }, [data]);



  return (
    <Box>
      <Helmet>
        <title>{id ? "Edit Bot User" : "Add New Bot User"} | MyBest11 Admin</title>
      </Helmet>
      
      <CardLayout backLink="/bots">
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
                  {id ? "Edit Bot User" : "Add New Bot User"}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {id ? "Update Bot user information and settings" : "Create a new Bot user account"}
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
                {/* Image Upload Section */}
                {id && (
                  <Paper 
                    elevation={0}
                    sx={{ 
                      p: 3, 
                      mb: 4,
                      backgroundColor: alpha(theme.palette.primary.main, 0.02),
                      border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                      borderRadius: 2
                    }}
                  >
                    <Stack spacing={3} alignItems="center">
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
                          Profile Picture
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Upload or change the user's profile image
                        </Typography>
                        <Chip
                          label="JPEG, PNG, GIF up to 5MB"
                          size="small"
                          variant="outlined"
                          sx={{ 
                            mt: 1,
                            fontSize: '0.75rem',
                            backgroundColor: alpha(theme.palette.primary.main, 0.05),
                            borderColor: alpha(theme.palette.primary.main, 0.3),
                            color: theme.palette.primary.main,
                          }}
                        />
                      </Box>
                      
                      <input
                        accept="image/*"
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        style={{ display: "none" }}
                      />
                      
                      <Box
                        onClick={() => fileInputRef.current.click()}
                        sx={{
                          position: 'relative',
                          cursor: 'pointer',
                          borderRadius: '50%',
                          p: 1,
                          border: `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
                          backgroundColor: alpha(theme.palette.primary.main, 0.05),
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            borderColor: theme.palette.primary.main,
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            transform: 'scale(1.05)',
                          }
                        }}
                      >
                        {imageLoading ? (
                          <CircularProgress
                            size={isMobile ? 60 : 80}
                            sx={{ color: theme.palette.primary.main }}
                          />
                        ) : (
                          <Avatar
                            sx={{
                              width: isMobile ? 80 : 100,
                              height: isMobile ? 80 : 100,
                              border: `3px solid ${theme.palette.background.paper}`,
                              boxShadow: theme.shadows[4],
                            }}
                            src={imagePreview || "/placeholder-user.jpg"}
                            alt="User Image"
                          />
                        )}
                        
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            backgroundColor: theme.palette.primary.main,
                            color: 'white',
                            borderRadius: '50%',
                            width: isMobile ? 28 : 32,
                            height: isMobile ? 28 : 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: theme.shadows[2],
                          }}
                        >
                          <EditIcon sx={{ fontSize: isMobile ? '1rem' : '1.25rem' }} />
                        </Box>
                      </Box>
                      
                      {formik.touched.image && formik.errors.image && (
                        <Alert severity="error" sx={{ width: '100%', maxWidth: 400 }}>
                          {formik.errors.image}
                        </Alert>
                      )}
                      
                      <Button
                        size={isMobile ? "medium" : "large"}
                        variant="outlined"
                        startIcon={<CloudUploadIcon />}
                        onClick={() => fileInputRef.current.click()}
                        sx={{
                          borderColor: theme.palette.primary.main,
                          color: theme.palette.primary.main,
                          px: isMobile ? 2 : 3,
                          py: isMobile ? 1 : 1.5,
                          borderRadius: 2,
                          fontWeight: 600,
                          "&:hover": {
                            borderColor: theme.palette.primary.dark,
                            backgroundColor: alpha(theme.palette.primary.main, 0.04),
                          },
                        }}
                      >
                        {imagePreview ? "Change Image" : "Upload Image"}
                      </Button>
                    </Stack>
                  </Paper>
                )}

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
                        Bot User Information
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Fill in the Bot user's basic information below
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
                          placeholder="Enter user's full name"
                          onBlur={(e) => {
                            const trimmedValue = e.target.value.trim();
                            if (trimmedValue !== e.target.value) {
                              setFieldValue("name", trimmedValue);
                            }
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
                          placeholder="Enter user's email address"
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
                      
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Phone Number"
                          name="phone"
                          required
                          type="tel"
                          placeholder="Enter 10-digit phone number"
                          inputProps={{ 
                            maxLength: 10,
                            pattern: "[0-9]{10}",
                            inputMode: "numeric"
                          }}
                          error={Boolean(touched?.phone && errors?.phone)}
                          {...getFieldProps("phone")}
                          onKeyDown={(e) => {
                            if (["e", "E", "+", "-"].includes(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          InputProps={{
                            startAdornment: (
                              <PhoneIcon sx={{ color: 'text.secondary', mr: 1 }} />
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
                        <FieldErrorMessage formik={formik} name="phone" />
                      </Grid>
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

export default EditAddUser;
