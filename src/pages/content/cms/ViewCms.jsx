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
  alpha,
  Chip
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import errorHandler from "../../../utils/errorHandler";
import CardLayout from "../../../layouts/CardLayout";
import apiCms from "../../../services/cmsService";
import { Icon } from "@iconify/react";

const View = () => {
  const { id } = useParams();
  const [cmsData, setCmsData] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiCms.getById({ id: id });
        setCmsData(response.data.data);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }, [id]);

 

  const handleEdit = () => {
    navigate(`/cms/edit/${id}`);
  };

  const fields = [
    { 
      label: "Title", 
      value: cmsData?.title,
      icon: "mdi:format-title"
    },
    { 
      label: "Slug", 
      value: cmsData?.slug,
      icon: "mdi:link-variant"
    },
    { 
      label: "Status", 
      value: cmsData?.status ? "Active" : "Inactive",
      icon: cmsData?.status ? "mdi:check-circle" : "mdi:close-circle",
      status: cmsData?.status ? "success" : "error"
    },
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      backgroundColor: alpha(theme.palette.background.default, 0.8),
      p: 3 
    }}>
      <Helmet>
        <title>View CMS</title>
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
                  CMS Details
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
              {/* Regular Fields - Two Column Layout */}
              {fields.map((field, index) => (
                <Grid item xs={12} md={6} key={field.label || index}>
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
                          icon={field.icon} 
                          style={{ 
                            fontSize: 20, 
                            color: field.status === 'success' 
                              ? theme.palette.success.main 
                              : field.status === 'error' 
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
                          {field.label}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body1" 
                        sx={{
                          color: field.status === 'success' 
                            ? theme.palette.success.main 
                            : field.status === 'error' 
                              ? theme.palette.error.main 
                              : theme.palette.text.secondary,
                          fontWeight: field.status ? 600 : 400,
                          fontSize: '1rem'
                        }}
                      >
                        {field.value || "N/A"}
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
                        dangerouslySetInnerHTML={{ __html: cmsData?.description }} 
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
                Edit CMS
              </Button>
            </Box>
          </CardContent>
        </Box>
      </CardLayout>
    </Box>
  );
};

export default View;
