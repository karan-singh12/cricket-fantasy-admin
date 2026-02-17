import { Form, FormikProvider, useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NotificationTemplatesapi from "../../services/notificationTemplatesService";
import { toast } from "react-toastify";
import errorHandler from "../../utils/errorHandler";
import { 
  Box, 
  CardContent, 
  CardHeader, 
  FormHelperText, 
  Grid, 
  TextField, 
  Typography, 
  Paper, 
  Divider,
  useTheme,
  alpha
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import EditorJodit from "../../components/editor/editor";
import { notificationTemplatesSchema } from "../../utils/Schema";

const NotificationTemplatesAddedit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const theme = useTheme();

  const formik = useFormik({
    initialValues: {
      title: "",
      content: "",
      notification_type: "",
    },
    validationSchema: notificationTemplatesSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (id) {
          values.id = id;
        } else {
          delete values.id;
        }
        const res = id
          ? await NotificationTemplatesapi.update(values)
          : await NotificationTemplatesapi.add(values);

        toast.success(res?.data?.message);
        navigate("/notificationTemplates");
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
    const fetchnotificationTemplatesData = async () => {
      try {
        if (id) {
          const response = await NotificationTemplatesapi.getById({ id });
          const resData = response?.data?.data;

          resetForm({
            values: {
              id: resData?.id ? resData : "",
              title: resData?.title ? resData?.title : "",
              content: resData?.content ? resData?.content : "",
              notification_type: resData?.notification_type || "",
            },
          });
          setData(resData);
        } else {
          resetForm({
            values: {
              id: "",
              title: "",
              content: "",
              notification_type: "",
            },
          });
          setData(null);
        }
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchnotificationTemplatesData();
  }, [id, resetForm]);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: alpha(theme.palette.background.default, 0.8) }}>
      <Helmet>
        <title>{id ? "Edit " : "Add "}Notification Templates</title>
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
                    // color: theme.palette.text.primary,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 80%, ${theme.palette.secondary.main} 100%)`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  {id ? "Edit" : "Add"} Notification Template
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
                  <Grid item xs={!id ? 6 : 12}>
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
                        Name
                      </Typography>
                      <TextField
                        fullWidth
                        // label="Enter template title"
                         placeholder="Name"
                        required
                        error={Boolean(touched?.title && errors?.title)}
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
                  
                  {/* Notification Type Field - Only show when adding new */}
                  {!id && (
                    <Grid item xs={6}>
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
                          Notification Type
                        </Typography>
                        <TextField
                          fullWidth
                          // label="Select notification type"
                           placeholder="Notification Type"
                          required
                          error={Boolean(
                            touched?.notification_type &&
                              errors?.notification_type
                          )}
                          {...getFieldProps("notification_type")}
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
                        <FieldErrorMessage
                          formik={formik}
                          name="notification_type"
                        />
                      </Box>
                    </Grid>
                  )}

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
                
                <Box sx={{ mt: 6, pt: 3, borderTop: `1px solid ${theme.palette.divider}` }}>
                  <SaveButton loading={formik.isSubmitting} id={id} />
                </Box>
              </Form>
            </FormikProvider>
          </CardContent>
        </Box>
      </CardLayout>
    </Box>
  );
};

export default NotificationTemplatesAddedit;
