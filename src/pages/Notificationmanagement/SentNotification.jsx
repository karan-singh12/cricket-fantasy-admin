import React, { useState, useEffect } from "react";
import {
  Box,
  CardContent,
  CardHeader,
  Grid,
  TextField,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography,
  Card,
  Paper,
  Divider,
  Alert,
  IconButton,
  Tooltip,
  Container,
  Stack,
  Avatar,
  Badge,
} from "@mui/material";
import * as Yup from "yup"; // Import Yup
import { Formik, Form } from "formik";
import { toast } from "react-toastify";
import userService from "../../services/usersService";
import NotificationServices from "../../services/notificationservices";
import errorHandler from "../../utils/errorHandler";
import CardLayout from "../../layouts/CardLayout";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import { Send, Article, Group, Edit, Message, Notifications, CheckCircle, Person } from "@mui/icons-material";

import { Helmet } from "react-helmet-async";

const notificationSchema = Yup.object({
  title: Yup.string()
    .required("Title is required")
    .min(5, "Title must be at least 5 characters")
    .max(50, "Title must not exceed 50 characters"),
  content: Yup.string()
    .required("Content is required")
    .min(10, "Content must be at least 10 characters")
    .max(500, "Content must not exceed 500 characters"),
  user_ids: Yup.array()
    .min(1, "At least one user must be selected")
    .required("Users are required"),
});

const stripHtmlTags = (str) => str.replace(/<\/?[^>]+(>|$)/g, "").trim();

const SentNotification = () => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [Ntemplates, setNtemplates] = useState([]);

  const initialValues = {
    title: "",
    content: "",
    user_ids: [],
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await userService.getAll();


        const filteredUsers =
          response?.data?.data?.result?.filter(
            (user) =>
              user.name &&
              (user.email || user.phone) &&
              user.is_verified === true &&
              user.is_name_setup === true
          ) || [];


        setUsers(filteredUsers);
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    };
    const fetchnotificationtempltes = async () => {
      try {
        const res = await NotificationServices.fetchallNotificationTemplates();
        setNtemplates(
          (res?.data?.data?.result || []).filter((item) => item.status === 1)
        );
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchnotificationtempltes();
    fetchUsers();
  }, []);



  const handleSubmit = async (values, { resetForm }) => {
    try {
      setLoading(true);
      const response = await NotificationServices.send(values);
      toast.success(response.data.message);
      resetForm();
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };



  return (
    <Box>
      <Helmet>
        <title>Send Notification</title>
      </Helmet>
      <CardLayout backLink="/dashboard">
        <Container maxWidth="lg" sx={{ px: { xs: 2, md: 3 } }}>
          {/* Enhanced Header Section */}
          <Box sx={{ mb: 5, textAlign: 'center' }}>
            <Box sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              mb: 3,
              boxShadow: '0 8px 32px rgba(245, 158, 11, 0.3)'
            }}>
              <Notifications sx={{ color: 'white', fontSize: 36 }} />
            </Box>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                color: '#1e293b',
                mb: 2,
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                fontSize: { xs: '2rem', md: '2.5rem' }
              }}
            >
              Send Notification
            </Typography>
            <Typography variant="h6" sx={{
              color: '#6b7280',
              fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
              fontWeight: 500,
              maxWidth: 600,
              mx: 'auto',
              lineHeight: 1.6
            }}>
              Reach out to your users with important updates and announcements.
              Choose from templates or create a custom message.
            </Typography>
          </Box>

          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '1px solid rgba(245, 158, 11, 0.2)',
              overflow: 'hidden',
              backgroundColor: 'white',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05)'
            }}
          >
            <CardHeader
              title={
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                    border: '2px solid #f59e0b'
                  }}>
                    <Edit sx={{ color: '#f59e0b', fontSize: 24 }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{
                      fontWeight: 700,
                      color: '#1e293b',
                      fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif'
                    }}>
                      Notification Details
                    </Typography>
                    <Typography variant="body1" sx={{
                      color: '#6b7280',
                      fontWeight: 500,
                      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif'
                    }}>
                      Fill in the details below to send your notification
                    </Typography>
                  </Box>
                </Stack>
              }
              sx={{
                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                borderBottom: '2px solid rgba(245, 158, 11, 0.3)',
                py: 4,
                px: 4
              }}
            />

            <CardContent sx={{ p: 5 }}>
              <Formik
                initialValues={initialValues}
                validationSchema={notificationSchema}
                onSubmit={handleSubmit}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  setFieldValue,
                  formik,
                }) => (
                  <Form>
                    {/* Enhanced Templates Section */}
                    <Box sx={{ mb: 5 }}>
                      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: 2,
                          backgroundColor: '#fef6ec',
                          border: '2px solid #f59e0b'
                        }}>
                          <Article sx={{ color: '#f59e0b', fontSize: 20 }} />
                        </Box>
                        <Box>
                          <Typography variant="h5" sx={{
                            fontWeight: 700,
                            color: '#1e293b',
                            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif'
                          }}>
                            Quick Templates
                          </Typography>
                          <Typography variant="body2" sx={{
                            color: '#6b7280',
                            fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                            fontWeight: 500
                          }}>
                            Choose from pre-defined notification templates to get started quickly
                          </Typography>
                        </Box>
                      </Stack>

                      <Box sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 2,
                        mb: 3,
                        p: 3,
                        backgroundColor: '#fef6ec',
                        borderRadius: 3,
                        border: '2px solid rgba(245, 158, 11, 0.3)',
                        minHeight: 80,
                        alignItems: 'center'
                      }}>
                        {Ntemplates.length > 0 ? (
                          Ntemplates.map((template) => (
                            <Button
                              key={template.id}
                              size="medium"
                              variant="outlined"
                              sx={{
                                borderRadius: 3,
                                borderColor: '#f59e0b',
                                backgroundColor: '#fef6ec',
                                color: '#000000',
                                textTransform: "none",
                                fontWeight: 600,
                                px: 3,
                                py: 1.5,
                                fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                                borderWidth: 2,
                                "&:hover": {
                                  backgroundColor: '#f59e0b',
                                  color: 'white',
                                  borderColor: '#f59e0b',
                                  transform: 'translateY(-3px)',
                                  boxShadow: '0 12px 30px rgba(245, 158, 11, 0.4)'
                                },
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                              }}
                              onClick={() => {
                                setFieldValue("title", stripHtmlTags(template.title));
                                setFieldValue("content", stripHtmlTags(template.content));
                              }}
                            >
                              {stripHtmlTags(template.title)}
                            </Button>
                          ))
                        ) : (
                          <Alert severity="info" sx={{ width: '100%' }}>
                            No notification templates available
                          </Alert>
                        )}
                      </Box>
                    </Box>

                    <Divider sx={{ my: 5, borderColor: 'rgba(245, 158, 11, 0.2)', borderWidth: 2 }} />

                    {/* Form Fields */}
                    <Grid container spacing={5}>
                      {/* Title Field */}
                      <Grid item xs={12}>
                        <Box sx={{ mb: 4 }}>
                          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
                            <Box sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: '#fef6ec',
                              border: '2px solid #f59e0b'
                            }}>
                              <Edit sx={{ color: '#f59e0b', fontSize: 20 }} />
                            </Box>
                            <Box>
                              <Typography variant="h5" sx={{
                                fontWeight: 700,
                                color: '#1e293b',
                                fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif'
                              }}>
                                Notification Title
                              </Typography>
                              <Typography variant="body2" sx={{
                                color: '#6b7280',
                                fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                                fontWeight: 500
                              }}>
                                Enter a clear and concise title for your notification
                              </Typography>
                            </Box>
                          </Stack>
                        </Box>

                        <TextField
                          fullWidth
                          label="Notification Title"
                          name="title"
                          value={values.title}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={Boolean(touched.title && errors.title)}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 3,
                              backgroundColor: '#fef6ec',
                              '& fieldset': {
                                borderColor: 'rgba(245, 158, 11, 0.3)',
                                borderWidth: 2
                              },
                              '&:hover fieldset': {
                                borderColor: '#f59e0b'
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: '#f59e0b',
                                borderWidth: 3
                              }
                            },
                            '& .MuiInputLabel-root': {
                              color: '#6b7280',
                              fontWeight: 600,
                              fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif'
                            },
                            '& .MuiInputBase-input': {
                              fontWeight: 500,
                              fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif'
                            }
                          }}
                        />
                        <FieldErrorMessage formik={formik} name="title" />
                      </Grid>

                      {/* Content Field */}
                      <Grid item xs={12}>
                        <Box sx={{ mb: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Message sx={{ color: '#f59e0b', fontSize: 24 }} />
                            <Typography variant="h6" sx={{
                              fontWeight: 700,
                              color: '#1e293b',
                              fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif'
                            }}>
                              Notification Content
                            </Typography>
                          </Box>
                          <Typography variant="body2" sx={{
                            color: '#6b7280',
                            mb: 2,
                            fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                            fontWeight: 500
                          }}>
                            Write the main message content for your notification
                          </Typography>
                        </Box>

                        <TextField
                          fullWidth
                          label="Notification Content"
                          name="content"
                          rows={5}
                          value={values.content}
                          onChange={(e) => {
                            const text = e.target.value;
                            if (text.length <= 150) {
                              handleChange(e);
                            }
                          }}
                          onBlur={handleBlur}
                          // helperText={`${values.content.length} / 150 characters`}
                          error={Boolean(touched.content && errors.content)}
                          multiline
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '& fieldset': {
                                borderColor: '#e2e8f0',
                                borderWidth: 2
                              },
                              '&:hover fieldset': {
                                borderColor: '#f59e0b'
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: '#f59e0b',
                                borderWidth: 2
                              }
                            },
                            '& .MuiInputLabel-root': {
                              color: '#6b7280',
                              fontWeight: 500,
                              fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif'
                            },
                            '& .MuiFormHelperText-root': {
                              color: values.content.length > 120 ? '#f59e0b' : '#6b7280',
                              fontWeight: 500,
                              fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif'
                            }
                          }}
                        />
                        <FieldErrorMessage formik={formik} name="content" />
                      </Grid>

                      {/* Users Selection - Moved to bottom */}
                      <Grid item xs={12}>
                        <Box sx={{ mb: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Group sx={{ color: '#f59e0b', fontSize: 24 }} />
                            <Typography variant="h6" sx={{
                              fontWeight: 700,
                              color: '#1e293b',
                              fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif'
                            }}>
                              Select Recipients
                            </Typography>
                          </Box>
                          <Typography variant="body2" sx={{
                            color: '#6b7280',
                            mb: 2,
                            fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                            fontWeight: 500
                          }}>
                            Choose the users who will receive this notification
                          </Typography>
                        </Box>

                        <FormControl
                          fullWidth
                          error={Boolean(touched.user_ids && errors.user_ids)}
                          sx={{ mb: 2 }}
                        >

                          <label
                            id="users-select-label"
                            sx={{
                              color: '#64748b',
                              fontWeight: 500,
                              mb: 1
                            }}
                          >
                            Select Users
                          </label>
                          <Select
                            labelId="users-select-label"
                            id="users-select"
                            multiple
                            name="user_ids"
                            value={values.user_ids}
                            onChange={(e) =>
                              setFieldValue("user_ids", e.target.value)
                            }
                            onBlur={handleBlur}
                            sx={{
                              borderRadius: 2,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#e2e8f0',
                                borderWidth: 2
                              },
                              '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#f59e0b'
                              },
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#f59e0b',
                                borderWidth: 2
                              }
                            }}
                            renderValue={(selected) => (
                              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                {selected.map((userId) => {
                                  const user = users.find((u) => u.id === userId);
                                  return (
                                    <Chip
                                      key={userId}
                                      label={user ? user.name : "Unknown User"}
                                      onDelete={() =>
                                        setFieldValue(
                                          "user_ids",
                                          values.user_ids.filter(
                                            (id) => id !== userId
                                          )
                                        )
                                      }
                                      sx={{
                                        backgroundColor: '#fef6ec',
                                        color: '#92400e',
                                        fontWeight: 500,
                                        '& .MuiChip-deleteIcon': {
                                          color: '#92400e'
                                        }
                                      }}
                                      onMouseDown={(event) =>
                                        event.stopPropagation()
                                      }
                                    />
                                  );
                                })}
                              </Box>
                            )}
                            MenuProps={{
                              PaperProps: {
                                style: {
                                  maxHeight: 340,
                                  borderRadius: 12,
                                  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                                },
                              },
                              MenuListProps: {
                                style: { padding: 0 }
                              }
                            }}
                          >
                            {users.map((user) => (
                              <MenuItem
                                key={user.id}
                                value={user.id}
                                sx={{
                                  py: 1.5,
                                  '&:hover': {
                                    backgroundColor: '#fef6ec'
                                  }
                                }}
                              >
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                  <Typography sx={{ fontWeight: 600, color: '#1e293b' }}>
                                    {user.name || "No Name"}
                                  </Typography>
                                  <Typography variant="body2" sx={{ color: '#64748b' }}>
                                    {user.email || "No Email"}
                                  </Typography>
                                </Box>
                              </MenuItem>
                            ))}
                          </Select>
                          <FieldErrorMessage formik={formik} name="user_ids" />

                          {/* User Count Display */}
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" sx={{
                              color: '#6b7280',
                              fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                              fontWeight: 500
                            }}>
                              Total {users.length} users available
                            </Typography>

                            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                              <Button
                                size="medium"
                                variant="contained"
                                sx={{
                                  borderRadius: 2,
                                  backgroundColor: '#fef6ec',
                                  color: '#92400e',
                                  boxShadow: '0 4px 14px rgba(254, 246, 236, 0.4)',
                                  textTransform: "none",
                                  fontWeight: 600,
                                  px: 3,
                                  py: 1.5,
                                  "&:hover": {
                                    backgroundColor: '#fde68a',
                                    color: '#92400e',
                                    boxShadow: '0 6px 20px rgba(254, 246, 236, 0.6)',
                                    transform: 'translateY(-1px)'
                                  },
                                  transition: 'all 0.3s ease'
                                }}
                                onClick={() => {
                                  const isAllSelected =
                                    values.user_ids.length === users.length &&
                                    users.length > 0;
                                  setFieldValue(
                                    "user_ids",
                                    isAllSelected ? [] : users.map((user) => user.id)
                                  );
                                }}
                              >
                                {values.user_ids.length === users.length &&
                                  users.length > 0
                                  ? "Clear All"
                                  : "Select All"}
                              </Button>
                            </Box>
                          </Box>
                        </FormControl>

                      </Grid>

                      {/* Submit Button */}
                      <Grid item xs={12}>
                        <Box sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          mt: 4,
                          p: 4,
                          // background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                          borderRadius: 4,
                          border: '2px solid rgba(245, 158, 11, 0.3)'
                        }}>
                          <Button
                            type="submit"
                            variant="contained"
                            disabled={loading || values.user_ids.length === 0}
                            size="large"
                            sx={{
                              borderRadius: 4,
                              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                              boxShadow: '0 12px 40px rgba(245, 158, 11, 0.4)',
                              textTransform: "none",
                              fontWeight: 800,
                              fontSize: '1.2rem',
                              px: 8,
                              py: 3,
                              minWidth: 280,
                              fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
                              "&:hover": {
                                background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
                                boxShadow: '0 20px 50px rgba(245, 158, 11, 0.6)',
                                transform: 'translateY(-3px)'
                              },
                              "&:disabled": {
                                background: '#cbd5e1',
                                boxShadow: 'none',
                                transform: 'none'
                              },
                              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                            startIcon={
                              loading ? (
                                <CircularProgress size={28} sx={{ color: 'white' }} />
                              ) : (
                                <Send sx={{ fontSize: 28 }} />
                              )
                            }
                          >
                            {loading ? "Sending Notification..." : "Send Notification"}
                          </Button>
                        </Box>
                      </Grid>
                    </Grid>
                  </Form>
                )}
              </Formik>
            </CardContent>
          </Paper>
        </Container>
      </CardLayout>
    </Box>
  );
};

export default SentNotification;
