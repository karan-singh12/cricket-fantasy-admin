import { Form, FormikProvider, useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import faqService from "../../services/faqService";
import { toast } from "react-toastify";
import errorHandler from "../../utils/errorHandler";
import { 
  Box, 
  CardContent, 
  CardHeader, 
  Grid, 
  TextField, 
  Card, 
  Typography, 
  Stack, 
  Button, 
  useTheme, 
  useMediaQuery,
  Paper,
  alpha,
  Skeleton,
  Alert,
  Tooltip,
  Chip
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import { faqSchema } from "../../utils/Schema";
import { 
  Edit as EditIcon,
  QuestionAnswer as QuestionIcon,
  ArrowBack as ArrowBackIcon,
  Description as DescriptionIcon,
  Info as InfoIcon,
  History as HistoryIcon
} from "@mui/icons-material";

const EditFaq = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const formik = useFormik({
    initialValues: {
      id: "",
      title: "",
      description: "",
    },
    validationSchema: faqSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await faqService.update(values);

        toast.success(res?.data?.message);
        navigate("/faqs");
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
    dirty,
    isValid,
  } = formik;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (id) {
          const response = await faqService.getOnebyid({ id });
          const resData = response?.data?.data;

          resetForm({
            values: {
              id: resData?.id,
              title: resData?.title || "",
              description: resData?.description || "",
            },
          });
          setData(resData);
        } else {
          resetForm({
            values: {
              id: "",
              title: "",
              description: "",
            },
          });
          setData(null);
        }
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, resetForm]);

  const handleBack = () => {
    navigate("/faqs");
  };

  const handleReset = () => {
    if (data) {
      resetForm({
        values: {
          id: data?.id,
          title: data?.title || "",
          description: data?.description || "",
        },
      });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <CardLayout>
          <Card sx={{ borderRadius: 3, p: 3 }}>
            <Stack spacing={3}>
              <Skeleton variant="rectangular" height={60} />
              <Skeleton variant="rectangular" height={200} />
              <Grid container spacing={3}>
                {[1, 2].map((item) => (
                  <Grid item xs={12} key={item}>
                    <Skeleton variant="text" height={40} />
                    <Skeleton variant="text" height={30} />
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </Card>
        </CardLayout>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Helmet>
        <title>Edit FAQ | MyBest11 Admin</title>
      </Helmet>
      
      <CardLayout>
        <Card
          sx={{
            borderRadius: 3,
            backgroundColor: theme.palette.background.paper,
            boxShadow: theme.shadows[4],
            overflow: 'hidden',
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          {/* Header Section */}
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
                  <EditIcon sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={700} color="text.primary">
                    Edit FAQ
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Update frequently asked question information
                  </Typography>
                </Box>
              </Stack>
            }
            action={
              <Stack direction="row" spacing={2}>
                <Button
                  variant="outlined"
                  startIcon={<ArrowBackIcon />}
                  sx={{
                    borderColor: theme.palette.divider,
                    color: theme.palette.text.secondary,
                    px: 3,
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: 600,
                    "&:hover": {
                      borderColor: theme.palette.text.secondary,
                      backgroundColor: alpha(theme.palette.text.secondary, 0.04),
                    },
                  }}
                  onClick={handleBack}
                >
                  Back to FAQs
                </Button>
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
            <Box sx={{ p: 3 }}>

              {/* Info Alert */}
              <Alert 
                severity="info" 
                icon={<InfoIcon />}
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  backgroundColor: alpha(theme.palette.info.main, 0.1),
                  border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                  '& .MuiAlert-icon': {
                    color: theme.palette.info.main,
                  }
                }}
              >
                <Typography variant="body2" color="text.primary" fontWeight={500}>
                  <strong>Editing Tip:</strong> Make sure your changes are clear and helpful. You can always revert to the original content using the reset button.
                </Typography>
              </Alert>

              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  backgroundColor: alpha(theme.palette.primary.main, 0.02),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  borderRadius: 3,
                  mb: 3,
                }}
              >
                <Stack spacing={4}>
                  <Box>
                    <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
                      Update FAQ Information
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Modify the details below to update the FAQ entry. All fields are required.
                    </Typography>
                  </Box>
                  
                  <FormikProvider value={formik}>
                    <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
                      <Grid container spacing={4}>
                        <Grid item xs={12}>
                          <Box sx={{ 
                            p: 3, 
                            backgroundColor: alpha(theme.palette.info.main, 0.02), 
                            borderRadius: 3,
                            border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`,
                          }}>
                            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                              <Box
                                sx={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: 2,
                                  backgroundColor: alpha(theme.palette.info.main, 0.1),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: theme.palette.info.main,
                                }}
                              >
                                <QuestionIcon />
                              </Box>
                              <Box>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                  Question Title
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Keep it clear and specific
                                </Typography>
                              </Box>
                            </Stack>
                            <TextField
                              fullWidth
                              label="FAQ Title"
                              required
                              placeholder="e.g., How do I reset my password?"
                              error={Boolean(touched?.title && errors?.title)}
                              {...getFieldProps("title")}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                  '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: theme.palette.info.main,
                                  },
                                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: theme.palette.info.main,
                                    borderWidth: 2,
                                  },
                                },
                              }}
                            />
                            <FieldErrorMessage formik={formik} name="title" />
                          </Box>
                        </Grid>

                        <Grid item xs={12}>
                          <Box sx={{ 
                            p: 3, 
                            backgroundColor: alpha(theme.palette.warning.main, 0.02), 
                            borderRadius: 3,
                            border: `1px solid ${alpha(theme.palette.warning.main, 0.1)}`,
                          }}>
                            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                              <Box
                                sx={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: 2,
                                  backgroundColor: alpha(theme.palette.warning.main, 0.1),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: theme.palette.warning.main,
                                }}
                              >
                                <DescriptionIcon />
                              </Box>
                              <Box>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                  Answer Description
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Provide a comprehensive answer
                                </Typography>
                              </Box>
                            </Stack>
                            <TextField
                              fullWidth
                              multiline
                              rows={6}
                              label="FAQ Description"
                              required
                              placeholder="Enter a detailed answer that will help users understand the solution..."
                              error={Boolean(touched?.description && errors?.description)}
                              {...getFieldProps("description")}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                  '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: theme.palette.warning.main,
                                  },
                                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: theme.palette.warning.main,
                                    borderWidth: 2,
                                  },
                                },
                              }}
                            />
                            <FieldErrorMessage formik={formik} name="description" />
                          </Box>
                        </Grid>
                      </Grid>

                      {/* Action Buttons */}
                      <Box sx={{ 
                        mt: 5, 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        pt: 3,
                        borderTop: `1px solid ${theme.palette.divider}`,
                      }}>
                        <Stack direction="row" spacing={2}>
                          <Button
                            variant="outlined"
                            onClick={handleReset}
                            disabled={!dirty}
                            sx={{
                              borderColor: theme.palette.grey[400],
                              color: theme.palette.text.secondary,
                              px: 4,
                              py: 1.5,
                              borderRadius: 2,
                              fontWeight: 600,
                              "&:hover": {
                                borderColor: theme.palette.text.secondary,
                                backgroundColor: alpha(theme.palette.text.secondary, 0.04),
                              },
                              "&:disabled": {
                                borderColor: theme.palette.grey[300],
                                color: theme.palette.grey[400],
                              }
                            }}
                          >
                            Reset to Original
                          </Button>
                          
                          {dirty && (
                            <Chip 
                              label="Unsaved Changes" 
                              color="warning" 
                              variant="outlined"
                              sx={{ fontWeight: 600 }}
                            />
                          )}
                        </Stack>
                        
                        <SaveButton loading={formik.isSubmitting} id={id} />
                      </Box>
                    </Form>
                  </FormikProvider>
                </Stack>
              </Paper>
            </Box>
          </CardContent>
        </Card>
      </CardLayout>
    </Box>
  );
};

export default EditFaq;
