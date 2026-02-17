import { Box, Card, CardContent, CardHeader, FormControl, FormHelperText, Grid, MenuItem, Select, TextField, Typography, Paper, Divider, useTheme, alpha } from "@mui/material";
import { Form, FormikProvider, useFormik } from "formik";
import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useParams } from "react-router-dom";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import CardLayout from "../../layouts/CardLayout";
import errorHandler from "../../utils/errorHandler";
import { toast } from "react-toastify";
import EmailTemplateList from "../../services/emailTemplateLits";
import EditorJodit from "../../components/editor/editor";
import { NOSPACE_REGEX } from "../../utils/constants";
import { MESSAGE } from "../../utils/validationMessage";
import * as Yup from "yup";

function EditAddEmail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();

  const editorContentValidation = (content, context) => {
    if (content === undefined || content === null) {
      return context.createError({ message: "Body is required" });
    }

    const plainText = content
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .trim();

    if (!plainText) {
      return context.createError({ message: "Body is required" });
    }

    if (/^\s|^(&nbsp;)+/i.test(content.replace(/<[^>]*>/g, ""))) {
      return context.createError({
        message: "Body should not start with a space",
      });
    }

    if (plainText.length < 10) {
      return context.createError({
        message: "Body must be at least 10 characters long",
      });
    }

    return true;
  };

  const validationSchema = Yup.object().shape({
    title: Yup.string()
      .required("Title is required")
      .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE)
      .min(2, "Please enter at least 2 characters")
      .max(100, "Title must not be more than 100 characters."),
    content: Yup.string().test(
      "custom-description-validation",
      "Body is required",
      function (value) {
        return editorContentValidation(value, this);
      }
    ),
    subject: Yup.string()
      .required("Subject is required")
      .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE)
      .min(2, "Please enter at least 2 characters")
      .max(100, "Subject must not be more than 100 characters."),
    slug: Yup.string()
      .required("Slug is required")
      .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE),
    status: Yup.string().required("Status is required"),
  });

  const formik = useFormik({
    initialValues: {
      slug: "",
      title: "",
      subject: "",
      status: "1", // default to "Active"
      content: "",
      id: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = id
          ? await EmailTemplateList.edit(values)
          : await EmailTemplateList.add(values);
        toast.success(res?.data?.message);
        navigate("/email-template");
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
      const getTemplateById = async () => {
        try {
          const response = await EmailTemplateList.getById({ id });
          const resData = response?.data?.data;

          resetForm({
            values: {
              id: resData?.id,
              title: resData?.title || "",
              subject: resData?.subject || "",
              status: resData?.status?.toString() || "0",
              slug: resData?.slug || "",
              content: resData?.content || "",
            },
          });
        } catch (error) {
          errorHandler(error);
        }
      };

      getTemplateById();
    }
  }, [id, resetForm]);

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      backgroundColor: alpha(theme.palette.background.default, 0.8) 
    }}>
      <Helmet>
        <title>{id ? "Edit" : "Add"} Email Template</title>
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
                  {id ? "Edit" : "Add"} Email Template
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
              <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
                <Grid container spacing={4}>
                  {/* Title Field */}
                  <Grid item xs={12} md={4}>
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
                        placeholder="Enter template title"
                        required
                        error={Boolean(touched.title && errors.title)}
                        {...getFieldProps("title")}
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

                  {/* Subject Field */}
                  <Grid item xs={12} md={4}>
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
                        Subject
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="Enter email subject"
                        required
                        error={Boolean(touched.subject && errors.subject)}
                        {...getFieldProps("subject")}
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
                      <FieldErrorMessage formik={formik} name="subject" />
                    </Box>
                  </Grid>

                  {/* Slug Field */}
                  {/* <Grid item xs={12} md={6}>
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
                        placeholder="Enter template slug"
                        required
                        error={Boolean(touched.slug && errors.slug)}
                        {...getFieldProps("slug")}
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
                      <FieldErrorMessage formik={formik} name="slug" />
                    </Box>
                  </Grid> */}

                  {/* Status Field */}
                  <Grid item xs={12} md={4}>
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
                        Status
                      </Typography>
                      <FormControl fullWidth>
                        <Select
                          value={values.status}
                          onChange={(e) => setFieldValue("status", e.target.value)}
                          error={Boolean(touched.status && errors.status)}
                          sx={{
                            borderRadius: 2,
                            backgroundColor: theme.palette.background.paper,
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.background.paper, 0.9),
                            },
                            '&.Mui-focused': {
                              backgroundColor: theme.palette.background.paper,
                              boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
                            }
                          }}
                        >
                          <MenuItem value="1">Active</MenuItem>
                          <MenuItem value="0">Inactive</MenuItem>
                        </Select>
                      </FormControl>
                      <FieldErrorMessage formik={formik} name="status" />
                    </Box>
                  </Grid>

                  {/* Content Editor */}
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
                        Template Content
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
                          fieldName="content"
                          onChange={(val) => setFieldValue("content", val)}
                          data={values.content}
                        />
                      </Paper>
                      
                      {touched.content && errors.content && (
                        <FormHelperText 
                          error 
                          sx={{ 
                            mt: 1, 
                            fontSize: '0.875rem',
                            fontWeight: 500
                          }}
                        >
                          {errors.content}
                        </FormHelperText>
                      )}
                    </Box>
                  </Grid>
                </Grid>

                {/* Action Buttons */}
                <Box sx={{ 
                  mt: 6, 
                  pt: 3, 
                  borderTop: `1px solid ${theme.palette.divider}` 
                }}>
                  <SaveButton loading={formik.isSubmitting} id={id} />
                </Box>
              </Form>
            </FormikProvider>
          </CardContent>
        </Box>
      </CardLayout>
    </Box>
  );
}

export default EditAddEmail;
