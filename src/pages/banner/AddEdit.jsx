import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Grid,
  CardHeader,
  CardContent,
  Box,
  TextField,
  CircularProgress,
  Avatar,
  Button,
  Select,
  MenuItem,
  FormHelperText,
  Typography,
  Modal,
  IconButton,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { Helmet } from "react-helmet-async";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import CardLayout from "../../layouts/CardLayout";
import errorHandler from "../../utils/errorHandler";
import { bannerSchema } from "../../utils/Schema";
import { bannerServices } from "../../services/bannerService";
import { IMAGE_BASE } from "../../utils/constants";
import tournamentsService from "../../services/tournaments";
import moment from "moment";
function AddEditBanner() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [tournaments, setTournaments] = useState([]);
  const [openModal, setOpenModal] = useState(false);

  const fetchTaskData = useCallback(async () => {
    if (id) {
      setLoading(true);
      try {
        const response = await bannerServices.getById({ id });

        const user = await response?.data?.data;

        setData(user);

        if (user?.image_url) {
          const fullImageUrl = IMAGE_BASE + user.image_url;

          setImagePreview(fullImageUrl);
        }
      } catch (error) {
        if (data?.id !== id) {
          navigate("/banners", { replace: true });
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
    fetchTaskData();
  }, [fetchTaskData]);
  // setting tournaments
  useEffect(() => {
    const fetchTournaments = async () => {
      const payload = {
        pageSize:1000
      }
      try {
        const response = await tournamentsService.getAll(payload);
        if (response?.data?.data) {
          setTournaments(response.data.data.result);
        }
      } catch (error) {
        errorHandler(error);
      }
    };
    fetchTournaments();
  }, []);

  const formik = useFormik({
    enableReinitialize: true,
    validationSchema: bannerSchema,
    initialValues: {
      image: data?.image_url || "",
      tournamentId: data?.tournament_id ? String(data?.tournament_id) : "",
      name: data?.name || "",
      startDate: data?.start_date
        ? moment(data.start_date).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
      endDate: data?.end_date
        ? moment(data.end_date).format("YYYY-MM-DD")
        : moment().add(1, "day").format("YYYY-MM-DD"),
      description: data?.description || "",
      status: 1,
    },

    onSubmit: async (values) => {
      setLoading(true);
    

      try {
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("startDate", values.startDate);
        formData.append("endDate", values.endDate);
        formData.append("imagePath", "banner");
        formData.append("tournamentId", String(values.tournamentId));
        formData.append("status", values.status);
        formData.append("description", values.description);

        if (id) {
          formData.append("id", id);
        }

        if (selectedImage && selectedImage !== data?.image_url) {
          formData.append("image", selectedImage);
        }

        // for (let [key, value] of formData.entries()) {
        //   console.log(`${key}:`, value);
        // }

        const response = id
          ? await bannerServices.updateBanner(formData)
          : await bannerServices.add(formData);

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

  const { values, touched, errors, handleChange, handleSubmit } = formik;

 

  return (
    <Box>
      <Helmet>
        <title>{id ? "Edit" : "Add"} Banner</title>
      </Helmet>
      <CardLayout backLink="/banners">
        <CardHeader title={`${id ? "Edit" : "Add"} Banner`} />
        <CardContent>
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" mb={2} align="center">
                    Upload Banner Image
                  </Typography>
                  <input
                    accept="image/*"
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    style={{ display: "none" }}
                  />
                  <Box
                    mt={1}
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    gap={2}
                  >
                    {/* Banner Image Preview */}
                    <Box
                      onClick={() => fileInputRef.current.click()}
                      sx={{
                        width: '100%',
                        maxWidth: 500,
                        minHeight: 400,
                        maxHeight: 400,
                        border: '2px dashed #ccc',
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        backgroundColor: '#fafafa',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          borderColor: '#1976d2',
                          backgroundColor: '#f5f5f5',
                        },
                        overflow: 'hidden',
                        position: 'relative',
                        padding: 2
                      }}
                    >
                      {imageLoading ? (
                        <CircularProgress size={40} />
                      ) : imagePreview ? (
                        <Box
                          component="img"
                          src={imagePreview}
                          alt="Banner Preview"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenModal(true);
                          }}
                          sx={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            width: 'auto',
                            height: 'auto',
                            objectFit: 'contain',
                            borderRadius: 1,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            cursor: 'pointer',
                            transition: 'transform 0.2s ease',
                            '&:hover': {
                              transform: 'scale(1.02)',
                            }
                          }}
                        />
                      ) : (
                        <Box
                          display="flex"
                          flexDirection="column"
                          alignItems="center"
                          gap={1}
                          color="text.secondary"
                        >
                          <Typography variant="h4" color="text.secondary">
                            📷
                          </Typography>
                          <Typography variant="body2" textAlign="center">
                            Click to upload banner image
                          </Typography>
                          <Typography variant="caption" color="text.disabled">
                            Recommended: 1200x400px
                          </Typography>
                        </Box>
                      )}
                    </Box>
                    
                    {/* Upload Button */}
                    <Button
                      size="large"
                      type="button"
                      variant="contained"
                      onClick={() => fileInputRef.current.click()}
                      startIcon={<Typography>📁</Typography>}
                    >
                      {id ? "Change Banner Image" : "Upload Banner Image"}
                    </Button>
                    
                    {/* Error Message */}
                    {formik.touched.image && formik.errors.image && (
                      <Typography
                        variant="caption"
                        color="error"
                        textAlign="center"
                      >
                        {formik.errors.image}
                      </Typography>
                    )}
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Select
                    MenuProps={{
                      PaperProps: {
                        style: {
                          maxHeight: 150,
                        },
                      },
                    }}
                    fullWidth
                    displayEmpty
                    name="tournamentId"
                    value={values.tournamentId}
                    onChange={handleChange}
                    error={Boolean(touched.tournamentId && errors.tournamentId)}
                    disabled={Boolean(id)} // acnnot update id while edit
                  >
                    <MenuItem value="">
                      <Typography>Select Tournament</Typography>
                    </MenuItem>
                    {tournaments.map((tournament) => (
                      <MenuItem key={tournament.id} value={tournament.id}>
                        {tournament.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {touched.tournamentId && errors.tournamentId && (
                    <FormHelperText error>{errors.tournamentId}</FormHelperText>
                  )}
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Name"
                    name="name"
                    required
                    value={values.name}
                    onChange={handleChange}
                    error={Boolean(touched.name && errors.name)}
                    helperText={touched.name && errors.name}
                    inputProps={{ maxLength: 50 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Start Date"
                    name="startDate"
                    Inactive
                    type="date"
                    required
                    value={values.startDate}
                    onChange={handleChange}
                    error={Boolean(touched.startDate && errors.startDate)}
                    helperText={touched.startDate && errors.startDate}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      min: moment().format("YYYY-MM-DD"), // Set minimum date in the browser
                    }}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="End Date"
                    name="endDate"
                    type="date"
                    required
                    value={values.endDate}
                    onChange={handleChange}
                    error={Boolean(touched.endDate && errors.endDate)}
                    helperText={touched.endDate && errors.endDate}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      min: values.startDate || moment().format("YYYY-MM-DD"),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    required
                    value={values.description}
                    onChange={handleChange}
                    error={Boolean(touched.description && errors.description)}
                    helperText={touched.description && errors.description}
                    inputProps={{ maxLength: 60 }}  
                  />
                </Grid>

                {/* <Grid item xs={6}>
                  <Select
                    labelId="status-label"
                    id="status"
                    name="status"
                    value={formik.values.status ?? ""} // Handle undefined
                    onChange={(e) => {
                      formik.setFieldValue("status", Number(e.target.value));
                    }}
                    fullWidth
                    error={Boolean(
                      formik.touched.status && formik.errors.status
                    )}
                    displayEmpty
                    // disabled={Boolean(id)}
                  >
                    <MenuItem value="" disabled>
                      Select Status
                    </MenuItem>
                    <MenuItem value={1}>Active</MenuItem>
                    <MenuItem value={0}>Inactive</MenuItem>
                  </Select>
                  {formik.touched.status && formik.errors.status && (
                    <FormHelperText error>
                      {formik.errors.status}
                    </FormHelperText>
                  )}
                </Grid> */}
                <Grid item xs={12}>
                  <Box mt={2}>
                    <LoadingButton
                      fullWidth
                      size="large"
                      type="submit"
                      variant="contained"
                      loading={loading}
                    >
                      {id ? "Update" : "Add"} Banner
                    </LoadingButton>
                  </Box>
                </Grid>
              </Grid>
            </Form>
          </FormikProvider>
        </CardContent>
      </CardLayout>

      {/* Full Size Image Modal */}
      <Modal
        open={openModal}
        onClose={() => setOpenModal(false)}
        aria-labelledby="full-image-modal"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2
        }}
      >
        <Box
          sx={{
            position: 'relative',
            maxWidth: '90vw',
            maxHeight: '90vh',
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            overflow: 'hidden'
          }}
        >
          <IconButton
            onClick={() => setOpenModal(false)}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              '&:hover': {
                bgcolor: 'rgba(0,0,0,0.7)',
              },
              zIndex: 1
            }}
          >
            ✕
          </IconButton>
          <Box
            component="img"
            src={imagePreview}
            alt="Banner Full Size"
            sx={{
              width: '100%',
              height: 'auto',
              maxHeight: '85vh',
              objectFit: 'contain',
              display: 'block'
            }}
          />
        </Box>
      </Modal>
    </Box>
  );
}

export default AddEditBanner;
