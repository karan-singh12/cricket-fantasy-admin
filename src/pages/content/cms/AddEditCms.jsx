import React, { useEffect, useState } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import errorHandler from "../../../utils/errorHandler";
import CardLayout from "../../../layouts/CardLayout";
import apiCms from "../../../services/cmsService";
import { toast } from "react-toastify";
import {
  Box,
  CardHeader,
  CardContent,
  Grid,
  FormHelperText,
  Stack,
  Select,
  MenuItem,
  TextField,
  Button,
  Typography,
  Paper,
  Divider,
  useTheme,
  alpha
} from "@mui/material";
import { removeSpaces } from "../../../utils/helpers";
import EditorJodit from "../../../components/editor/editor";
import CustomTextField from "../../../components/Inputs/Field";
import LoadingButton from "../../../components/Buttons/LoadingButton";
import { CmsSchema } from "../../../utils/Schema";
import FieldErrorMessage from "../../../components/FieldErrorMessage";
import SaveButton from "../../../components/SaveButton";

const AddEditPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const pageType = id ? "Edit" : "Add";
  const [cmsData, setCmsData] = useState("");
  const theme = useTheme();

  const formik = useFormik({
    enableReinitialize: true,

    initialValues: {
      contentType: cmsData?.contentType || "",
      title: cmsData?.title || "",
      description: cmsData?.description || "",
      slug: cmsData?.slug || "",

      // subSlug: cmsData?.subSlug || "",
      // status: cmsData?.status !== undefined ? String(cmsData.status) : "",
    },
    validationSchema: CmsSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitting(true);
      try {
      

        const payload = {
          title: values.title,
          description: values.description,
          slug: values.slug,
          subSlug: values.subSlug,
          contentType: values.contentType,
        };

        if (id) {
          payload.id = id;
        }

        const response = id
          ? await apiCms.edit(payload)
          : await apiCms.add(payload);

       

        if (response.data.status) {
          toast.success(response.data.message);
          navigate(-1);
        } else {
          toast.error(response.data.message);
        }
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
    handleChange,
  } = formik;

  useEffect(() => {
    const fetchData = async () => {
      if (id) {
        try {
          const { data } = await apiCms.getById({ id });
       
          resetForm({
            values: {
              contentType: data?.data?.contentType || "",
              title: data?.data?.title || "",
              description: data?.data?.description || "",
              slug: data?.data?.slug || "",
            },
          });
          setCmsData(data.data);
        } catch (error) {
          errorHandler(error);
        }
      } else {
        resetForm({
          values: {
            contentType: "",
            id: "",
            title: "",
            description: "",
            slug: "",
          },
        });
        setCmsData(null);
      }
    };

    fetchData();
  }, [id, resetForm]);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: alpha(theme.palette.background.default, 0.8) }}>
      <Helmet>
        <title>{pageType} CMS</title>
      </Helmet>
      <CardLayout>
        <Box sx={{ position: 'relative' }}>
          {/* Enhanced Header */}
          <CardHeader
            title={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 32,
                    backgroundColor: theme.palette.primary.main,
                    borderRadius: '4px',
                    display: 'inline-block'
                  }}
                />
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 80%, ${theme.palette.secondary.main} 100%)`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  {pageType} CMS
                </Typography>
              </Box>
            }
            sx={{
              pb: 0,
              '& .MuiCardHeader-content': {
                minHeight: 80,
                display: 'flex',
                alignItems: 'center'
              }
            }}
          />
          
          <Divider sx={{ mx: 3, mb: 4 }} />
          
          <CardContent sx={{ px: 4, pb: 4 }}>
            <FormikProvider value={formik}>
              <Form autoComplete="off" noValidate onSubmit={formik.handleSubmit}>
                <Grid container spacing={4}>
                  {/* Title Field */}
                  <Grid item xs={12}>
                    <Box sx={{ position: 'relative' }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 600,
                          color: theme.palette.text.primary,
                          mb: 1.5,
                          display: 'block'
                        }}
                      >
                        Title
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="Enter CMS title"
                        required
                        disabled={id ? true : false}
                        name="title"
                        value={formik.values.title}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        error={Boolean(
                          formik.touched.title && formik.errors.title
                        )}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            backgroundColor: theme.palette.background.paper,
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.background.paper, 0.9),
                            },
                            '&.Mui-focused': {
                              backgroundColor: theme.palette.background.paper,
                              boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
                            }
                          },
                          '& .MuiInputLabel-root': {
                            fontWeight: 500,
                            color: theme.palette.text.secondary,
                          }
                        }}
                      />
                      <FieldErrorMessage formik={formik} name="title" />
                    </Box>
                  </Grid>

                  {/* Content Type Field - Only show when adding new */}
                  {!id && (
                    <Grid item xs={12}>
                      <Box sx={{ position: 'relative' }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 600,
                            color: theme.palette.text.primary,
                            mb: 1.5,
                            display: 'block'
                          }}
                        >
                          Content Type
                        </Typography>
                        <TextField
                          fullWidth
                          placeholder="Enter content type"
                          required
                          name="contentType"
                          value={formik.values.contentType}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          error={Boolean(
                            formik.touched.contentType && formik.errors.contentType
                          )}
                          helperText={
                            formik.touched.contentType && formik.errors.contentType
                          }
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              backgroundColor: theme.palette.background.paper,
                              '&:hover': {
                                backgroundColor: alpha(theme.palette.background.paper, 0.9),
                              },
                              '&.Mui-focused': {
                                backgroundColor: theme.palette.background.paper,
                                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
                              }
                            },
                            '& .MuiInputLabel-root': {
                              fontWeight: 500,
                              color: theme.palette.text.secondary,
                            }
                          }}
                        />
                      </Box>
                    </Grid>
                  )}

                  {/* Slug Field - Only show when editing */}
                  {id && (
                    <Grid item xs={12}>
                      <Box sx={{ position: 'relative' }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 600,
                            color: theme.palette.text.primary,
                            mb: 1.5,
                            display: 'block'
                          }}
                        >
                          Slug
                        </Typography>
                        <TextField
                          fullWidth
                          placeholder="CMS slug"
                          required
                          disabled={true}
                          value={formik.values.slug}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          name="slug"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              backgroundColor: alpha(theme.palette.action.disabledBackground, 0.3),
                              '&.Mui-disabled': {
                                backgroundColor: alpha(theme.palette.action.disabledBackground, 0.3),
                              }
                            }
                          }}
                        />
                        <FieldErrorMessage formik={formik} name="slug" />
                      </Box>
                    </Grid>
                  )}

                  {/* Description Editor */}
                  <Grid item xs={12}>
                    <Box sx={{ position: 'relative' }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 600,
                          color: theme.palette.text.primary,
                          mb: 1.5,
                          display: 'block'
                        }}
                      >
                        Description
                      </Typography>
                      
                      <Paper
                        elevation={0}
                        sx={{
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 2,
                          overflow: 'hidden',
                          backgroundColor: theme.palette.background.paper,
                          '&:hover': {
                            borderColor: theme.palette.primary.main,
                            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`,
                          },
                          transition: 'all 0.2s ease-in-out'
                        }}
                      >
                        <EditorJodit
                          formik={formik}
                          fieldName="description"
                          onChange={(val) => formik.setFieldValue("description", val)}
                          data={formik.values.description}
                        />
                      </Paper>
                      
                      {formik.touched.description && formik.errors.description && (
                        <FormHelperText 
                          error 
                          sx={{ 
                            mt: 1, 
                            fontSize: '0.875rem',
                            fontWeight: 500
                          }}
                        >
                          {formik.errors.description}
                        </FormHelperText>
                      )}
                    </Box>
                  </Grid>
                </Grid>

                {/* Action Buttons */}
                <Box sx={{ mt: 6, pt: 3, borderTop: `1px solid ${theme.palette.divider}` }}>
                  <Stack
                    spacing={2}
                    direction="row"
                    alignItems="center"
                    justifyContent="flex-end"
                  >
                    <Button
                      variant="outlined"
                      onClick={() => navigate(-1)}
                      sx={{
                        textTransform: "none",
                        borderColor: theme.palette.divider,
                        color: theme.palette.text.secondary,
                        '&:hover': {
                          borderColor: theme.palette.primary.main,
                          color: theme.palette.primary.main,
                        }
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      disabled={formik.isSubmitting}
                      onClick={formik.handleSubmit}
                      sx={{
                        textTransform: "none",
                        backgroundColor: theme.palette.primary.main,
                        color: "white",
                        '&:hover': {
                          backgroundColor: theme.palette.primary.dark,
                        },
                        '&:disabled': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.5),
                        }
                      }}
                    >
                      {id ? "Update" : "Create"}
                    </Button>
                  </Stack>
                </Box>
              </Form>
            </FormikProvider>
          </CardContent>
        </Box>
      </CardLayout>
    </Box>
  );
};

export default AddEditPage;
