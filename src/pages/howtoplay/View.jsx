import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import howToPlayService from "../../services/howToPlayService";
import errorHandler from "../../utils/errorHandler";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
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
  Paper,
  Avatar,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EditIcon from "@mui/icons-material/Edit";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";

const View = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [howToPlay, setHowToPlay] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await howToPlayService.getOnebyid(id);
        setHowToPlay(response?.data?.data);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }, [id]);

  const handleEdit = () => navigate(`/howtoplay/edit/${id}`);
  const handleBack = () => navigate("/howtoplay");

  const sections = howToPlay?.data?.sections || [];

  const labelSet = new Set();
  sections.forEach((section) => {
    section?.points?.forEach((pt) => {
      if (pt.label) labelSet.add(pt.label);
      if (pt.note) labelSet.add(pt.note);
    });
    if (section?.dropdowns) {
      Object.values(section.dropdowns).forEach((dropdown) => {
        dropdown.items?.forEach((item) => {
          if (item.label) labelSet.add(item.label);
        });
      });
    }
  });

  const allLabels = Array.from(labelSet);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Helmet>
        <title>View How to Play</title>
      </Helmet>
      <CardLayout>
        {/* Header Section */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            p: 4,
            mb: 3,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.1)",
            }}
          />
          <Grid container alignItems="center" spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                How to Play Details
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                View and manage your how-to-play configuration
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Tooltip title="Back to List">
                  <Button
                    variant="outlined"
                    onClick={handleBack}
                    startIcon={<ArrowBackIcon />}
                    sx={{
                      color: "white",
                      borderColor: "rgba(255,255,255,0.3)",
                      "&:hover": {
                        borderColor: "white",
                        backgroundColor: "rgba(255,255,255,0.1)",
                      },
                    }}
                  >
                    Back
                  </Button>
                </Tooltip>
                <Tooltip title="Edit Configuration">
                  <Button
                    variant="contained"
                    onClick={handleEdit}
                    startIcon={<EditIcon />}
                    sx={{
                      backgroundColor: "#D78F03",
                      color: "white",
                      "&:hover": {
                        backgroundColor: "#B87300",
                      },
                    }}
                  >
                    Edit
                  </Button>
                </Tooltip>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Basic Information Card */}
          <Grid item xs={12} md={4}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.08)",
                height: "fit-content",
              }}
            >
              <CardHeader
                title="Basic Information"
                titleTypographyProps={{
                  variant: "h6",
                  sx: { fontWeight: 600, color: "text.primary" },
                }}
                avatar={
                  <Avatar sx={{ bgcolor: "#D78F03" }}>
                    <VisibilityIcon />
                  </Avatar>
                }
              />
              <CardContent>
                <Stack spacing={3}>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Tab Name
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {howToPlay?.tab || "NA"}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Status
                    </Typography>
                    <Chip
                      label={howToPlay?.status ? "Active" : "Inactive"}
                      sx={{
                        color: howToPlay?.status
                          ? "success.main"
                          : "error.main",
                        borderColor: howToPlay?.status
                          ? "success.main"
                          : "error.main",
                        backgroundColor: howToPlay?.status
                          ? "success.light"
                          : "error.light",
                        fontWeight: 600,
                        px: 2,
                        py: 1,
                        fontSize: "0.875rem",
                        "& .MuiChip-label": {
                          px: 1,
                        },
                      }}
                      variant="outlined"
                    />
                  </Box>

                  {howToPlay?.banner_url && (
                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Banner Image
                      </Typography>
                      <Box
                        component="img"
                        src={howToPlay.banner_url}
                        alt="banner"
                        sx={{
                          width: "100%",
                          height: 120,
                          borderRadius: 2,
                          objectFit: "cover",
                          border: "2px solid #f0f0f0",
                        }}
                      />
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Sections Card */}
          <Grid item xs={12} md={8}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.08)",
              }}
            >
              <CardHeader
                title="Content Sections"
                titleTypographyProps={{
                  variant: "h6",
                  sx: { fontWeight: 600, color: "text.primary" },
                }}
                avatar={
                  <Avatar sx={{ bgcolor: "#D78F03" }}>
                    <ExpandMoreIcon />
                  </Avatar>
                }
              />
              <CardContent>
                {sections.length === 0 ? (
                  <Box
                    sx={{
                      textAlign: "center",
                      py: 4,
                      color: "text.secondary",
                    }}
                  >
                    <Typography variant="h6" gutterBottom>
                      No sections available
                    </Typography>
                    <Typography variant="body2">
                      Add sections to create your how-to-play content
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    {/* FAQ Style Accordion Sections */}
                    {sections.length > 0 && (
                      <Stack spacing={2}>
                        {sections.map((section, index) => (
                          <Accordion
                            key={index}
                            expanded={activeTab === index}
                            onChange={() =>
                              setActiveTab(activeTab === index ? -1 : index)
                            }
                            sx={{
                              "&:before": { display: "none" },
                              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                              borderRadius: 2,
                              border: "1px solid #e0e0e0",
                              "&.Mui-expanded": {
                                borderColor: "#D78F03",
                                boxShadow: "0 4px 12px rgba(215, 143, 3, 0.2)",
                              },
                            }}
                          >
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              sx={{
                                backgroundColor:
                                  activeTab === index
                                    ? "rgba(215, 143, 3, 0.05)"
                                    : "#f8f9fa",
                                borderRadius:
                                  activeTab === index ? "8px 8px 0 0" : "8px",
                                "&:hover": {
                                  backgroundColor: "rgba(215, 143, 3, 0.1)",
                                },
                                "& .MuiAccordionSummary-content": {
                                  alignItems: "center",
                                  gap: 2,
                                },
                              }}
                            >
                              <Box
                                sx={{
                                  width: 24,
                                  height: 24,
                                  borderRadius: "50%",
                                  backgroundColor: "#D78F03",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "white",
                                  fontSize: "0.75rem",
                                  fontWeight: 600,
                                }}
                              >
                                {index + 1}
                              </Box>
                              <Typography
                                variant="h6"
                                sx={{
                                  fontWeight: 600,
                                  color:
                                    activeTab === index
                                      ? "#D78F03"
                                      : "text.primary",
                                }}
                              >
                                {section.title || `Section ${index + 1}`}
                              </Typography>
                              <Chip
                                label={
                                  activeTab === index
                                    ? "Expanded"
                                    : "Click to expand"
                                }
                                size="small"
                                sx={{
                                  ml: "auto",
                                  fontSize: "0.7rem",
                                  backgroundColor:
                                    activeTab === index
                                      ? "#D78F03"
                                      : "transparent",
                                  color:
                                    activeTab === index
                                      ? "white"
                                      : "text.secondary",
                                  borderColor:
                                    activeTab === index ? "#D78F03" : "#ddd",
                                }}
                                variant="outlined"
                              />
                            </AccordionSummary>

                            <AccordionDetails
                              sx={{ backgroundColor: "white", p: 3 }}
                            >
                              {/* Points */}
                              {section?.points && section.points.length > 0 && (
                                <Box sx={{ mb: 3 }}>
                                  <Typography
                                    variant="subtitle1"
                                    sx={{
                                      fontWeight: 600,
                                      mb: 2,
                                      color: "#D78F03",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 1,
                                    }}
                                  >
                                    <Box
                                      component="span"
                                      sx={{
                                        width: 6,
                                        height: 6,
                                        borderRadius: "50%",
                                        backgroundColor: "#D78F03",
                                      }}
                                    />
                                    Points ({section.points.length})
                                  </Typography>
                                  <Grid container spacing={2}>
                                    {section.points.map((pt, pIdx) => (
                                      <Grid item xs={12} key={pIdx}>
                                        <Paper
                                          elevation={0}
                                          sx={{
                                            p: 2,
                                            backgroundColor: "#fafafa",
                                            border: "1px solid #e8e8e8",
                                            borderRadius: 2,
                                            "&:hover": {
                                              backgroundColor: "#f5f5f5",
                                              borderColor: "#D78F03",
                                            },
                                          }}
                                        >
                                          <Grid container spacing={2}>
                                            <Grid item xs={12} md={4}>
                                              <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                gutterBottom
                                              >
                                                Label
                                              </Typography>
                                              <Typography
                                                variant="body1"
                                                sx={{ fontWeight: 500 }}
                                              >
                                                {pt.label}
                                              </Typography>
                                            </Grid>
                                            <Grid item xs={12} md={4}>
                                              <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                gutterBottom
                                              >
                                                Value
                                              </Typography>
                                              <Typography
                                                variant="body1"
                                                sx={{ fontWeight: 500 }}
                                              >
                                                {pt.value}
                                              </Typography>
                                            </Grid>
                                            {pt.note && (
                                              <Grid item xs={12} md={4}>
                                                <Typography
                                                  variant="body2"
                                                  color="text.secondary"
                                                  gutterBottom
                                                >
                                                  Note
                                                </Typography>
                                                <Typography
                                                  variant="body1"
                                                  sx={{ fontWeight: 500 }}
                                                >
                                                  {pt.note}
                                                </Typography>
                                              </Grid>
                                            )}
                                          </Grid>
                                        </Paper>
                                      </Grid>
                                    ))}
                                  </Grid>
                                </Box>
                              )}

                              {/* Dropdowns */}
                              {/* Dropdowns */}
                              {section?.dropdowns &&
                                Object.keys(section.dropdowns).length > 0 && (
                                  <Box sx={{ mb: 3 }}>
                                    <Typography
                                      variant="subtitle1"
                                      sx={{
                                        fontWeight: 600,
                                        mb: 2,
                                        color: "#1976d2",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                      }}
                                    >
                                      <Box
                                        component="span"
                                        sx={{
                                          width: 6,
                                          height: 6,
                                          borderRadius: "50%",
                                          backgroundColor: "#1976d2",
                                        }}
                                      />
                                      Dropdowns (
                                      {Object.keys(section.dropdowns).length})
                                    </Typography>

                                    {Object.entries(section.dropdowns).map(
                                      ([key, items], idx) => (
                                        <Accordion
                                          key={idx}
                                          sx={{
                                            mb: 2,
                                            "&:before": { display: "none" },
                                            boxShadow: "none",
                                            border: "1px solid #e0e0e0",
                                            borderRadius: 2,
                                          }}
                                        >
                                          <AccordionSummary
                                            expandIcon={<ExpandMoreIcon />}
                                            sx={{
                                              backgroundColor: "#f8f9fa",
                                              borderRadius: "8px 8px 0 0",
                                              "&:hover": {
                                                backgroundColor:
                                                  "rgba(25, 118, 210, 0.05)",
                                              },
                                            }}
                                          >
                                            <Typography
                                              variant="subtitle2"
                                              sx={{
                                                fontWeight: 600,
                                                color: "#1976d2",
                                              }}
                                            >
                                              {key} ({items?.length || 0} items)
                                            </Typography>
                                          </AccordionSummary>
                                          <AccordionDetails
                                            sx={{ backgroundColor: "white" }}
                                          >
                                            <Grid container spacing={2}>
                                              {items?.map((it, i) => (
                                                <Grid item xs={12} key={i}>
                                                  <Paper
                                                    elevation={0}
                                                    sx={{
                                                      p: 2,
                                                      backgroundColor:
                                                        "#fafafa",
                                                      border:
                                                        "1px solid #e8e8e8",
                                                      borderRadius: 2,
                                                    }}
                                                  >
                                                    <Grid container spacing={2}>
                                                      <Grid item xs={6}>
                                                        <Typography
                                                          variant="body2"
                                                          color="text.secondary"
                                                          gutterBottom
                                                        >
                                                          Label
                                                        </Typography>
                                                        <Typography
                                                          variant="body1"
                                                          sx={{
                                                            fontWeight: 500,
                                                          }}
                                                        >
                                                          {it.label}
                                                        </Typography>
                                                      </Grid>
                                                      <Grid item xs={6}>
                                                        <Typography
                                                          variant="body2"
                                                          color="text.secondary"
                                                          gutterBottom
                                                        >
                                                          Value
                                                        </Typography>
                                                        <Typography
                                                          variant="body1"
                                                          sx={{
                                                            fontWeight: 500,
                                                          }}
                                                        >
                                                          {it.value}
                                                        </Typography>
                                                      </Grid>
                                                    </Grid>
                                                  </Paper>
                                                </Grid>
                                              ))}
                                            </Grid>
                                          </AccordionDetails>
                                        </Accordion>
                                      )
                                    )}
                                  </Box>
                                )}

                              {/* Content */}
                              {section?.content &&
                                section.content.length > 0 && (
                                  <Box>
                                    <Typography
                                      variant="subtitle1"
                                      sx={{
                                        fontWeight: 600,
                                        mb: 2,
                                        color: "#2e7d32",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                      }}
                                    >
                                      <Box
                                        component="span"
                                        sx={{
                                          width: 6,
                                          height: 6,
                                          borderRadius: "50%",
                                          backgroundColor: "#2e7d32",
                                        }}
                                      />
                                      Content ({section.content.length} items)
                                    </Typography>
                                    <Stack spacing={2}>
                                      {section.content.map((c, i) => (
                                        <Paper
                                          key={i}
                                          elevation={0}
                                          sx={{
                                            p: 2,
                                            backgroundColor: "#fafafa",
                                            border: "1px solid #e8e8e8",
                                            borderRadius: 2,
                                            "&:hover": {
                                              backgroundColor: "#f5f5f5",
                                              borderColor: "#2e7d32",
                                            },
                                          }}
                                        >
                                          <Typography variant="body1">
                                            {c}
                                          </Typography>
                                        </Paper>
                                      ))}
                                    </Stack>
                                  </Box>
                                )}

                              {/* Empty State */}
                              {(!section?.points ||
                                section.points.length === 0) &&
                                (!section?.dropdowns ||
                                  Object.keys(section.dropdowns).length ===
                                    0) &&
                                (!section?.content ||
                                  section.content.length === 0) && (
                                  <Box
                                    sx={{
                                      textAlign: "center",
                                      py: 3,
                                      color: "text.secondary",
                                    }}
                                  >
                                    <Typography variant="body1" gutterBottom>
                                      This section is empty
                                    </Typography>
                                    <Typography variant="body2">
                                      Add points, dropdowns, or content to this
                                      section
                                    </Typography>
                                  </Box>
                                )}
                            </AccordionDetails>
                          </Accordion>
                        ))}
                      </Stack>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </CardLayout>
    </Box>
  );
};

export default View;
