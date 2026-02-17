import { Form, FormikProvider, useFormik } from "formik";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import tournamentsTeamsService from "../../services/tournamentsTeams";
import { IMAGE_BASE } from "../../utils/constants";
import errorHandler from "../../utils/errorHandler";
import { toast } from "react-toastify";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  TextField,
  Typography,
  Paper,
  Container,
  Stack,
  Divider,
  IconButton,
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import { LoadingButton } from "@mui/lab";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import { 
  SportsSoccer, 
  CloudUpload, 
  Edit as EditIcon, 
  ArrowBack as ArrowBackIcon,
  PhotoCamera,
  Delete as DeleteIcon
} from "@mui/icons-material";

const UpdateTeam = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchTeamsdata = useCallback(async () => {
    if (id) {
      setLoading(true);
      try {
        const response = await tournamentsTeamsService.getOneTeam({ id });

        const team = await response?.data?.data;

        setData(team);

        if (team?.logo_url) {
          const fullImageUrl = IMAGE_BASE + team?.logo_url;

          setImagePreview(fullImageUrl);
        }
      } catch (error) {
        if (data?.id !== id) {
          navigate("/tournaments", { replace: true });
        }
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    } else {
      setData(null);
    }
  }, [id]);

  useEffect(() => {
    fetchTeamsdata();
  }, [fetchTeamsdata]);

  useEffect(() => {
    const loadImage = async () => {
      try {
        const response = await fetch(`${IMAGE_BASE}${data?.logo_url}`);
        const blob = await response.blob();
        const url = URL.createObjectURL(url);
        setImagePreview(url);
      } catch (err) {
        console.error("Failed to load image", err);
      }
    };

    if (data?.logo_url) {
      loadImage();
    }
  }, [data]);

  const formik = useFormik({
    enableReinitialize: true,

    initialValues: {
      logo_url: data?.logo_url || "",
      country: data?.country || ""
    },

    onSubmit: async (values) => {
      setLoading(true);

      try {
        const formData = new FormData();

        formData.append("image", values.logo_url);
        formData.append("country", values.country)
        formData.append("imagePath", "team");

        if (id) {
          formData.append("id", id);
        }

        if (selectedImage && selectedImage !== data?.logo_url) {
          formData.append("image", selectedImage);
        }

        const response = tournamentsTeamsService.updateTeam(formData);

        toast.success(response?.data?.message, { toastId: "success" });
        navigate(-1);
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    },
  });

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0];

    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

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
      toast.error("Please upload a valid image (JPEG, PNG, WEBP or GIF).");
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    formik.setFieldValue("image", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const {
    values,
    errors,
    touched,
    handleSubmit,
    getFieldProps,
    setFieldValue,
    resetForm,
    handleChange,
  } = formik;

  return (
    <div>
      <Box sx={{ p: 3, backgroundColor: "#fef6ec", minHeight: "100vh" }}>
        <Helmet>
          <title>Edit Team</title>
        </Helmet>
        
        <Container maxWidth="lg">
          {/* Header Section */}
          <Box sx={{ mb: 4 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate(-1)}
                sx={{
                  borderColor: "#cbd5e1",
                  color: "#475569",
                  "&:hover": {
                    backgroundColor: "#f1f5f9",
                    borderColor: "#94a3b8",
                  },
                }}
              >
                Back
              </Button>
            </Stack>
            
            <Typography 
              variant="h4" 
              sx={{ 
                fontWeight: 700, 
                color: "#1e293b", 
                mb: 1,
                display: "flex",
                alignItems: "center",
                gap: 2
              }}
            >
              <EditIcon sx={{ color: "#d97706", fontSize: "2rem" }} />
              Edit Team
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Update team information and logo
            </Typography>
          </Box>

          {/* Main Form Card */}
          <Card
            sx={{
              borderRadius: 4,
              backgroundColor: "#ffffff",
              boxShadow: "0px 10px 40px rgba(0, 0, 0, 0.08)",
              overflow: "hidden",
              border: "1px solid #e2e8f0",
            }}
          >
            {/* Card Header */}
            <Box
              sx={{
                background: "linear-gradient(135deg, #d97706 0%, #b45309 100%)",
                color: "white",
                p: 3,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Team Information
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                Modify team details and upload new logo
              </Typography>
            </Box>

            <CardContent sx={{ p: 4 }}>
            <FormikProvider value={formik}>
              <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
                  <Grid container spacing={4}>
                    {/* Image Upload Section */}
                    <Grid item xs={12} md={5}>
                                              <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            backgroundColor: "#fefefe",
                            borderRadius: 3,
                            border: "2px dashed #d1d5db",
                            textAlign: "center",
                            height: "fit-content",
                          }}
                        >
                        <Typography variant="h6" sx={{ mb: 3, color: "#475569" }}>
                          Team Logo
                    </Typography>
                        
                    <input
                      accept="image/*"
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      style={{ display: "none" }}
                    />
                        
                        <Box
                          sx={{
                            position: "relative",
                            display: "inline-block",
                            mb: 3,
                          }}
                    >
                      {imageLoading ? (
                                                    <CircularProgress
                              size={120}
                              sx={{ color: "#d97706" }}
                            />
                      ) : (
                        <Avatar
                              src={imagePreview}
                              alt="Team Logo"
                              sx={{
                                width: 120,
                                height: 120,
                                mx: "auto",
                                border: "4px solid #ffffff",
                                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
                            cursor: "pointer",
                                "&:hover": {
                                  opacity: 0.8,
                                },
                              }}
                              onClick={() => fileInputRef.current.click()}
                            />
                          )}
                          
                          {/* Upload Icon Overlay */}
                          <IconButton
                            sx={{
                              position: "absolute",
                              bottom: 0,
                              right: 0,
                              backgroundColor: "#d97706",
                              color: "white",
                              "&:hover": {
                                backgroundColor: "#b45309",
                              },
                            }}
                            onClick={() => fileInputRef.current.click()}
                          >
                            <PhotoCamera />
                          </IconButton>
                    </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {imagePreview ? "Click to change image" : "No image selected"}
                        </Typography>

                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Button
                            variant="contained"
                            startIcon={<CloudUpload />}
                            onClick={() => fileInputRef.current.click()}
                            sx={{
                              background: "linear-gradient(135deg, #d97706, #b45309)",
                              color: "white",
                              "&:hover": {
                                background: "linear-gradient(135deg, #b45309, #92400e",
                              },
                            }}
                          >
                            {imagePreview ? "Change Image" : "Upload Image"}
                          </Button>
                          
                          {imagePreview && (
                            <Button
                              variant="outlined"
                              startIcon={<DeleteIcon />}
                              onClick={handleRemoveImage}
                              sx={{
                                borderColor: "#ef4444",
                                color: "#ef4444",
                                "&:hover": {
                                  backgroundColor: "#fef2f2",
                                  borderColor: "#dc2626",
                                },
                              }}
                            >
                              Remove
                            </Button>
                          )}
                        </Stack>

                        {formik.touched.image && formik.errors.image && (
                          <Typography
                            variant="body2"
                            color="error"
                            sx={{ mt: 2, textAlign: "center" }}
                      >
                        {formik.errors.image}
                          </Typography>
                        )}
                      </Paper>
                    </Grid>

                    {/* Form Fields Section */}
                    <Grid item xs={12} md={7}>
                      <Stack spacing={3}>
                        {/* Current Team Info Display */}
                        {data && (
                          <Paper
                            elevation={0}
                            sx={{
                              p: 3,
                              backgroundColor: "#fefefe",
                              borderRadius: 2,
                              border: "1px solid #f1f5f9",
                            }}
                          >
                            <Typography variant="h6" sx={{ mb: 2, color: "#1e293b" }}>
                              Current Team Details
                            </Typography>
                            <Grid container spacing={2}>
                              <Grid item xs={6}>
                                <Typography variant="body2" color="text.secondary">
                                  Team Name
                                </Typography>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                  {data.name || "N/A"}
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography variant="body2" color="text.secondary">
                                  Short Name
                                </Typography>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                  {data.short_name || "N/A"}
                                </Typography>
                              </Grid>
                  </Grid>
                          </Paper>
                        )}

                        {/* Country Field */}
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            backgroundColor: "#fefefe",
                            borderRadius: 2,
                            border: "1px solid #f1f5f9",
                          }}
                        >
                          <Typography variant="h6" sx={{ mb: 2, color: "#1e293b" }}>
                            Update Country
                          </Typography>
                    <TextField
                      fullWidth
                      label="Country"
                      required
                      type="text"
                      error={Boolean(touched?.country && errors?.country)}
                      {...getFieldProps("country")}
                      onKeyDown={(e) => {
                        if ((e.key >= '0' && e.key <= '9') || ["e", "E", "+", "-"].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                "&:hover fieldset": {
                                  borderColor: "#7c4dff",
                                },
                                "&.Mui-focused fieldset": {
                                  borderColor: "#7c4dff",
                                },
                              },
                            }}
                    />
                    <FieldErrorMessage formik={formik} name="country" />
                        </Paper>

                        {/* Action Buttons */}
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            backgroundColor: "#fefefe",
                            borderRadius: 2,
                            border: "1px solid #e5e7eb",
                          }}
                        >
                          <Stack direction="row" spacing={2} justifyContent="flex-end">
                            <Button
                              variant="outlined"
                              onClick={() => navigate(-1)}
                              sx={{
                                borderColor: "#cbd5e1",
                                color: "#475569",
                                px: 4,
                                py: 1.5,
                                "&:hover": {
                                  backgroundColor: "#f1f5f9",
                                  borderColor: "#94a3b8",
                                },
                              }}
                            >
                              Cancel
                            </Button>
                                                  <LoadingButton
                              size="large"
                              type="submit"
                              variant="contained"
                              loading={loading}
                              sx={{
                                background: "linear-gradient(135deg, #d97706, #b45309)",
                                color: "white",
                                px: 4,
                                py: 1.5,
                                "&:hover": {
                                  background: "linear-gradient(135deg, #b45309, #92400e",
                                },
                                "&.MuiLoadingButton-loading": {
                                  background: "linear-gradient(135deg, #d97706, #b45309)",
                                },
                              }}
                            >
                        Update Team
                      </LoadingButton>
                          </Stack>
                        </Paper>
                      </Stack>
                    </Grid>
                </Grid>
              </Form>
            </FormikProvider>
          </CardContent>
          </Card>
        </Container>
      </Box>
    </div>
  );
};

export default UpdateTeam;
