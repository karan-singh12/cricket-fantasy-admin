import React from "react";
import errorHandler from "../../utils/errorHandler";
import { useNavigate, useParams } from "react-router-dom";
import { Form, FormikProvider, useFormik } from "formik";
import faqService from "../../services/faqService";
import { toast } from "react-toastify";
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
  Tooltip,
  Alert
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import { faqSchema } from "../../utils/Schema";
import { 
  Add as AddIcon,
  QuestionAnswer as QuestionIcon,
  ArrowBack as ArrowBackIcon,
  Info as InfoIcon
} from "@mui/icons-material";

const AddFaq = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
    },
    validationSchema: faqSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await faqService.add(values);

        toast.success(res?.data?.message);
        navigate("/faqs");
      } catch (error) {
        errorHandler(error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { errors, touched, handleSubmit, getFieldProps, values } = formik;

  const handleBack = () => {
    navigate("/faqs");
  };

  const handleReset = () => {
    formik.resetForm();
  };

  return (
    <Box sx={{ p: 3 }}>
      <Helmet>
        <title>Add FAQ | MyBest11 Admin</title>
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
                  <QuestionIcon sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={700} color="text.primary">
                    Add New FAQ
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Create a new frequently asked question for users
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
                  <strong>Tip:</strong> Keep your FAQ title concise and description detailed to help users find answers quickly.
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
                      FAQ Information
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Fill in the details below to create a new FAQ entry. All fields are required.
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
                                <AddIcon />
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
                        <Button
                          variant="outlined"
                          onClick={handleReset}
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
                          }}
                        >
                          Reset Form
                        </Button>
                        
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

export default AddFaq;
