import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import faqService from "../../services/faqService";
import errorHandler from "../../utils/errorHandler";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
  useTheme,
  useMediaQuery,
  Paper,
  alpha,
  Skeleton,
  Alert,
  IconButton,
  Tooltip
} from "@mui/material";
import CardLayout from "../../layouts/CardLayout";
import { Helmet } from "react-helmet-async";
import { 
  QuestionAnswer as QuestionIcon,
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  Visibility as VisibilityIcon,
  Description as DescriptionIcon,
  CalendarToday as CalendarIcon,
  Info as InfoIcon,
  ContentCopy as CopyIcon
} from "@mui/icons-material";

const ViewFaq = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (id) {
          const response = await faqService.getOnebyid({ id });
          const resData = response?.data?.data;

          setData(resData);
        } else {
          setData(null);
        }
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleEdit = () => {
    navigate(`/faqs/edit/${id}`);
  };

  const handleBack = () => {
    navigate("/faqs");
  };

  const handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You can add a toast notification here if you want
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
                {[1, 2, 3].map((item) => (
                  <Grid item xs={12} md={6} key={item}>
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
        <title>View FAQ | MyBest11 Admin</title>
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
                    FAQ Details
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    View frequently asked question information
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
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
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
                  Edit FAQ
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
              {/* FAQ Information Section */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 3,
                  mb: 3,
                }}
              >
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
                      FAQ Information
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Question details and answer information
                    </Typography>
                  </Box>
                  
                  <Divider />
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 3, backgroundColor: alpha(theme.palette.info.main, 0.02), borderRadius: 3, border: `1px solid ${alpha(theme.palette.info.main, 0.1)}` }}>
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
                          </Box>
                        </Stack>
                        <Typography variant="h6" fontWeight={600} color="text.primary">
                          {data?.title || "N/A"}
                        </Typography>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 3, backgroundColor: alpha(theme.palette.success.main, 0.02), borderRadius: 3, border: `1px solid ${alpha(theme.palette.success.main, 0.1)}` }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(theme.palette.success.main, 0.1),
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: theme.palette.success.main,
                            }}
                          >
                            <VisibilityIcon />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              FAQ Status
                            </Typography>
                            <Chip
                              label={data?.status === 1 ? "Active" : "Inactive"}
                              color={data?.status === 1 ? "success" : "default"}
                              variant="outlined"
                              sx={{
                                fontWeight: 600,
                                borderWidth: 2,
                                backgroundColor: data?.status === 1 
                                  ? alpha(theme.palette.success.main, 0.1)
                                  : alpha(theme.palette.grey[500], 0.1),
                              }}
                            />
                          </Box>

                        </Stack>
                      </Box>
                    </Grid>

                  </Grid>
                </Stack>
              </Paper>

              {/* Answer Description Section */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 3,
                  mb: 3,
                }}
              >
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
                      Answer Description
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Detailed answer content for the FAQ question
                    </Typography>
                  </Box>
                  
                  <Divider />
                  
                  <Box sx={{ 
                    p: 3, 
                    backgroundColor: alpha(theme.palette.warning.main, 0.02), 
                    borderRadius: 3, 
                    border: `1px solid ${alpha(theme.palette.warning.main, 0.1)}`,
                    position: 'relative'
                  }}>
                    <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ mb: 2 }}>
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
                          mt: 0.5,
                        }}
                      >
                        <DescriptionIcon />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Content
                        </Typography>
                      </Box>
                      <Tooltip title="Copy to clipboard">
                        <IconButton 
                          size="small" 
                          onClick={() => handleCopyToClipboard(data?.description)}
                          sx={{ color: theme.palette.warning.main, mt: -0.5 }}
                        >
                          <CopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                    
                    <Box sx={{ 
                      mt: 2,
                      p: 3,
                      backgroundColor: theme.palette.background.paper,
                      borderRadius: 2,
                      border: `1px solid ${theme.palette.divider}`,
                      minHeight: '120px'
                    }}>
                      <Typography 
                        variant="body1" 
                        color="text.primary" 
                        sx={{ 
                          lineHeight: 1.6,
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word'
                        }}
                      >
                        {data?.description || "N/A"}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Paper>

              {/* Additional Information Section */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  backgroundColor: alpha(theme.palette.grey[100], 0.5),
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 3,
                }}
              >
                <Stack spacing={2}>
                  <Typography variant="h6" fontWeight={600} color="text.primary">
                    FAQ Information
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    This FAQ entry is part of the MyBest11 knowledge base and helps users understand common questions.
                    {data?.status === 1 
                      ? " The FAQ is currently active and visible to users." 
                      : " The FAQ is currently inactive and not visible to users."
                    }
                  </Typography>
                </Stack>
              </Paper>
            </Box>
          </CardContent>
        </Card>
      </CardLayout>
    </Box>
  );
};

export default ViewFaq;
