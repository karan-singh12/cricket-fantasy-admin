import React, { useEffect, useState } from "react";
import { styled } from "@mui/material/styles";
import {
  Grid,
  Card,
  Typography,
  CardHeader,
  CardContent, 
  Stack, 
  Button, 
  Box,
  Paper,
  Divider,
  useTheme,
  alpha
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import errorHandler from "../../utils/errorHandler";
import CardLayout from "../../layouts/CardLayout";
import EmailTemplateList from "../../services/emailTemplateLits"
import { Icon } from "@iconify/react";

const ViewEmailTemplate = () => {
  const { id } = useParams();
  const theme = useTheme();
  
  const [EmailData, setEmailData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await EmailTemplateList.getById({ id: id });
        setEmailData(response.data.data);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }, [id]);

  const handleEdit = () => {
    navigate(`/email-template/edit/${id}`);
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      backgroundColor: alpha(theme.palette.background.default, 0.8),
      p: 3 
    }}>
      <Helmet>
        <title>Email Template Management</title>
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
                  Email Template Details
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
            <Grid container spacing={4}>
              {[
                { 
                  label: "Title", 
                  value: EmailData?.title,
                  icon: "mdi:email-outline"
                },
                { 
                  label: "Subject", 
                  value: EmailData?.subject,
                  icon: "mdi:subject"
                },
                { 
                  label: "Slug", 
                  value: EmailData?.slug,
                  icon: "mdi:link-variant"
                },
                { 
                  label: "Created Date", 
                  value: EmailData?.createdAt ? new Date(EmailData.createdAt).toLocaleDateString("en-US", {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : "N/A",
                  icon: "mdi:calendar-clock"
                },
                { 
                  label: "Status", 
                  value: EmailData?.status === 1 ? "Active" : "Inactive",
                  icon: EmailData?.status === 1 ? "mdi:check-circle" : "mdi:close-circle",
                  status: EmailData?.status === 1 ? "success" : "error"
                },
              ].map((item, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2,
                      backgroundColor: theme.palette.background.paper,
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        borderColor: theme.palette.primary.main,
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`,
                      }
                    }}
                  >
                    <Stack spacing={2}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Icon 
                          icon={item.icon} 
                          style={{ 
                            fontSize: 20, 
                            color: item.status === 'success' 
                              ? theme.palette.success.main 
                              : item.status === 'error' 
                                ? theme.palette.error.main 
                                : theme.palette.primary.main 
                          }} 
                        />
                        <Typography 
                          variant="subtitle1" 
                          sx={{
                            fontWeight: 600,
                            color: theme.palette.text.primary,
                            fontSize: '0.95rem'
                          }}
                        >
                          {item.label}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body1" 
                        sx={{
                          color: item.status === 'success' 
                            ? theme.palette.success.main 
                            : item.status === 'error' 
                              ? theme.palette.error.main 
                              : theme.palette.text.secondary,
                          fontWeight: item.status ? 600 : 400,
                          fontSize: '1rem'
                        }}
                      >
                        {item.value || "N/A"}
                      </Typography>
                    </Stack>
                  </Paper>
                </Grid>
              ))}
              
              {/* Description Field - Full Width */}
              <Grid item xs={12}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 2,
                    backgroundColor: theme.palette.background.paper,
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`,
                    }
                  }}
                >
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Icon 
                        icon="mdi:file-document-outline" 
                        style={{ 
                          fontSize: 20, 
                          color: theme.palette.primary.main 
                        }} 
                      />
                      <Typography 
                        variant="subtitle1" 
                        sx={{
                          fontWeight: 600,
                          color: theme.palette.text.primary,
                          fontSize: '0.95rem'
                        }}
                      >
                        Description
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        p: 2,
                        backgroundColor: alpha(theme.palette.background.default, 0.5),
                        borderRadius: 1,
                        border: `1px solid ${theme.palette.divider}`,
                        minHeight: 100
                      }}
                    >
                      <div 
                        dangerouslySetInnerHTML={{ __html: EmailData?.content }} 
                        className="html-template linkdisable"
                        style={{
                          color: theme.palette.text.secondary,
                          lineHeight: 1.6
                        }}
                      />
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
            
            {/* Action Buttons */}
            <Box sx={{ 
              mt: 6, 
              pt: 3, 
              borderTop: `1px solid ${theme.palette.divider}`,
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 2
            }}>
              <Button
                variant="outlined"
                onClick={() => navigate(-1)}
                sx={{
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '0.95rem',
                  '&:hover': {
                    borderColor: theme.palette.primary.dark,
                    backgroundColor: alpha(theme.palette.primary.main, 0.04),
                  }
                }}
              >
                Back
              </Button>
              <Button
                variant="contained"
                startIcon={<Icon icon="fa-solid:edit" />}
                onClick={handleEdit}
                sx={{
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '0.95rem',
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark,
                    boxShadow: `0 6px 16px ${alpha(theme.palette.primary.main, 0.4)}`,
                  }
                }}
              >
                Edit Template
              </Button>
            </Box>
          </CardContent>
        </Box>
      </CardLayout>
    </Box>
  );
};

export default ViewEmailTemplate;
