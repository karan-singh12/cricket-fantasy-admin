import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NotificationTemplatesapi from "../../services/notificationTemplatesService";
import errorHandler from "../../utils/errorHandler";
import { Box, Button, Card, CardContent, CardHeader, Chip, Divider, Grid, Stack, Typography, Paper, Container, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, useTheme } from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import { capitalize } from "../../utils/helpers";
import EditorJodit from "../../components/editor/editor";
import Iconify from "../../components/iconify";
import { alpha } from "@mui/material/styles";

const NotificationTemplatesView = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await NotificationTemplatesapi.getById({ id });
        setData(response.data.data);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }, [id]);

  const handleEdit = () => {
    navigate(`/notificationTemplates/edit/${id}`);
  };

  const handlePreviewOpen = () => {
    setPreviewOpen(true);
  };

  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };

  const InfoField = ({ label, value, icon, isContent = false }) => (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: theme.palette.primary.main,
          boxShadow: theme.shadows[4],
        },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2} mb={1.5}>
        {icon && (
          <Box
            sx={{
              p: 1,
              borderRadius: 1.5,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Iconify icon={icon} width={20} height={20} />
          </Box>
        )}
        <Typography
          variant="caption"
          sx={{
            color: theme.palette.text.secondary,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            fontSize: "0.75rem",
          }}
        >
          {label}
        </Typography>
      </Stack>
      
      {isContent ? (
        <Box sx={{ mt: 2 }}>
          {value}
        </Box>
      ) : (
        <Typography
          variant="body1"
          sx={{
            fontWeight: 500,
            color: theme.palette.text.primary,
            fontSize: "1rem",
            lineHeight: 1.6,
          }}
        >
          {value || "-"}
        </Typography>
      )}
    </Paper>
  );

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: theme.palette.background.default }}>
      <Helmet>
        <title>View Notification Template | MyBest11 Admin</title>
      </Helmet>
      
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <CardLayout>
          {/* Header Section */}
          <Box sx={{ mb: 4 }}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 3 }}
            >
              <Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    mb: 1,
                  }}
                >
                  Notification Template Details
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: theme.palette.text.secondary,
                    fontSize: "1.1rem",
                  }}
                >
                  View and manage notification template information
                </Typography>
              </Box>
              
              <Stack direction="row" spacing={2}>
                <Tooltip title="Back to List">
                  <Button
                    variant="outlined"
                    startIcon={<Iconify icon="eva:arrow-back-fill" />}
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
                    onClick={() => navigate("/notificationTemplates")}
                  >
                    Back
                  </Button>
                </Tooltip>
                
                <Tooltip title="Edit Template">
                  <Button
                    variant="contained"
                    startIcon={<Iconify icon="eva:edit-fill" />}
                    sx={{
                      backgroundColor: "#D78F03",
                      color: "white",
                      px: 3,
                      py: 1.5,
                      borderRadius: 2,
                      fontWeight: 600,
                      boxShadow: theme.shadows[2],
                      "&:hover": {
                        backgroundColor: "#B87300",
                        boxShadow: theme.shadows[4],
                        transform: "translateY(-1px)",
                      },
                      transition: "all 0.2s ease-in-out",
                    }}
                    onClick={handleEdit}
                  >
                    Edit Template
                  </Button>
                </Tooltip>
              </Stack>
            </Stack>
          </Box>

          {/* Content Section */}
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: theme.palette.background.paper,
                  boxShadow: theme.shadows[4],
                  overflow: "hidden",
                }}
              >
                <CardHeader
                  title={
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main,
                        }}
                      >
                        <Iconify icon="eva:file-text-fill" width={24} height={24} />
                      </Box>
                      <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                        Template Information
                      </Typography>
                    </Stack>
                  }
                  sx={{
                    backgroundColor: theme.palette.background.default,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    py: 3,
                  }}
                />
                
                <CardContent sx={{ p: 4 }}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, backgroundColor: alpha(theme.palette.primary.main, 0.02), borderRadius: 2 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.primary.main,
                            }}
                          >
                            <Iconify icon="eva:title-fill" width={20} height={20} />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Template Title
                            </Typography>
                            <Typography variant="h6" fontWeight={600} color="text.primary">
                              {capitalize(data?.title || "-")}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, backgroundColor: alpha(theme.palette.info.main, 0.02), borderRadius: 2 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(theme.palette.info.main, 0.1),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.info.main,
                            }}
                          >
                            <Iconify icon="eva:hash-fill" width={20} height={20} />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Template Slug
                            </Typography>
                            <Typography variant="h6" fontWeight={600} color="text.primary">
                              {data?.slug || "-"}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, backgroundColor: alpha(theme.palette.warning.main, 0.02), borderRadius: 2 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(theme.palette.warning.main, 0.1),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.warning.main,
                            }}
                          >
                            <Iconify icon="eva:bell-fill" width={20} height={20} />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Notification Type
                            </Typography>
                            <Typography variant="h6" fontWeight={600} color="text.primary">
                              {capitalize(data?.notification_type || "-")}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, backgroundColor: alpha(theme.palette.success.main, 0.02), borderRadius: 2 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(theme.palette.success.main, 0.1),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.success.main,
                            }}
                          >
                            <Iconify icon="eva:checkmark-circle-fill" width={20} height={20} />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Status
                            </Typography>
                            <Chip
                              label={data?.status === 1 ? "Active" : "Inactive"}
                              icon={
                                <Iconify
                                  icon={data?.status === 1 ? "eva:checkmark-circle-fill" : "eva:close-circle-fill"}
                                  width={16}
                                  height={16}
                                />
                              }
                              sx={{
                                color: data?.status === 1 ? theme.palette.success.main : theme.palette.error.main,
                                backgroundColor: data?.status === 1 ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.error.main, 0.1),
                                border: "2px solid",
                                borderColor: data?.status === 1 ? theme.palette.success.main : theme.palette.error.main,
                                fontWeight: 600,
                                px: 2,
                                py: 1,
                                fontSize: "0.875rem",
                                "& .MuiChip-icon": {
                                  color: "inherit",
                                },
                              }}
                            />
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Content Section */}
            <Grid item xs={12}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: theme.palette.background.paper,
                  boxShadow: theme.shadows[4],
                  overflow: "hidden",
                }}
              >
                <CardHeader
                  title={
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          backgroundColor: alpha(theme.palette.success.main, 0.1),
                          color: theme.palette.success.main,
                        }}
                      >
                        <Iconify icon="eva:file-text-fill" width={24} height={24} />
                      </Box>
                      <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                        Template Content
                      </Typography>
                    </Stack>
                  }
                  sx={{
                    backgroundColor: alpha(theme.palette.success.main, 0.02),
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    py: 3,
                  }}
                />
                
                <CardContent sx={{ p: 4 }}>
                  <InfoField
                    label="Content Preview"
                    value={
                      <EditorJodit
                        fieldName="content"
                        data={data?.content}
                        config={{ readonly: true, toolbar: false }}
                      />
                    }
                    isContent={true}
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </CardLayout>
      </Container>

      <Dialog 
        open={previewOpen} 
        onClose={handlePreviewClose} 
        maxWidth="lg" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            maxHeight: '90vh',
            backgroundColor: theme.palette.background.paper,
            boxShadow: theme.shadows[8],
          }
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: alpha(theme.palette.primary.main, 0.02),
            borderBottom: `1px solid ${theme.palette.divider}`,
            py: 3,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                backgroundColor: theme.palette.primary.main,
                color: "white",
              }}
            >
              <Iconify icon="eva:eye-fill" width={24} height={24} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                Preview Notification Template
              </Typography>
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary, mt: 0.5 }}>
                {data?.title ? `Template: ${data.title}` : "Preview Mode"}
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>
        
        <DialogContent sx={{ p: 4 }}>
          <Grid container spacing={3}>
            {/* Template Details */}
            <Grid item xs={12}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: alpha(theme.palette.grey[100], 0.5),
                  mb: 3,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.text.primary }}>
                  Template Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontWeight: 600 }}>
                      Title
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500, color: theme.palette.text.primary }}>
                      {capitalize(data?.title || "-")}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontWeight: 600 }}>
                      Type
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500, color: theme.palette.text.primary }}>
                      {capitalize(data?.notification_type || "-")}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontWeight: 600 }}>
                      Status
                    </Typography>
                    <Chip
                      label={data?.status === 1 ? "Active" : "Inactive"}
                      icon={
                        <Iconify
                          icon={data?.status === 1 ? "eva:checkmark-circle-fill" : "eva:close-circle-fill"}
                          width={16}
                          height={16}
                        />
                      }
                      sx={{
                        color: data?.status === 1 ? theme.palette.success.main : theme.palette.error.main,
                        backgroundColor: data?.status === 1 ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.error.main, 0.1),
                        border: "2px solid",
                        borderColor: data?.status === 1 ? theme.palette.success.main : theme.palette.error.main,
                        fontWeight: 600,
                        px: 2,
                        py: 1,
                        fontSize: "0.875rem",
                        "& .MuiChip-icon": {
                          color: "inherit",
                        },
                      }}
                    />
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
            
            {/* Content Preview */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: theme.palette.text.primary }}>
                Content Preview
              </Typography>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: theme.palette.background.paper,
                  minHeight: "300px",
                }}
              >
                <EditorJodit
                  fieldName="content"
                  data={data?.content}
                  config={{ readonly: true, toolbar: false }}
                />
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, backgroundColor: alpha(theme.palette.grey[100], 0.5) }}>
          <Button
            onClick={handlePreviewClose}
            variant="contained"
            startIcon={<Iconify icon="eva:close-fill" />}
            sx={{
              backgroundColor: "#D78F03",
              color: "white",
              px: 3,
              py: 1.5,
              borderRadius: 2,
              fontWeight: 600,
              "&:hover": {
                backgroundColor: "#B87300",
                boxShadow: theme.shadows[4],
                transform: "translateY(-1px)",
              },
              transition: "all 0.2s ease-in-out",
            }}
          >
            Close Preview
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NotificationTemplatesView;
