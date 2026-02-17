import {
  Box,
  Button,
  CardContent,
  CardHeader,
  Grid,
  IconButton,
  TextField,
  Typography,
  Card,
  Paper,
  Stack,
  Divider,
  Avatar,
  Tooltip,
  Alert,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import { Form, FormikProvider, useFormik } from "formik";
import SaveButton from "../../components/SaveButton";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import errorHandler from "../../utils/errorHandler";
import howToPlayService from "../../services/howToPlayService";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { howtoplaySchema } from "../../utils/Schema";

const AddEditHowToPlay = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const formik = useFormik({
    initialValues: {
      tab: "",
      sections: [],
    },
    validationSchema: howtoplaySchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const payload = {
          tab: values.tab,
          data: { sections: values.sections },
        };

        let res;
        if (id) {
          res = await howToPlayService.update(id, payload);
        } else {
          res = await howToPlayService.add(payload);
        }

        toast.success(res?.data?.message);
        navigate("/howtoplay");
      } catch (error) {
        errorHandler(error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const {
    values,
    handleSubmit,
    getFieldProps,
    setFieldValue,
    touched,
    errors,
  } = formik;

  useEffect(() => {
  if (id) {
    const fetchData = async () => {
      try {
        const response = await howToPlayService.getOnebyid(id);
        const resData = response?.data?.data;

        // Transform dropdowns
        const transformedSections = resData?.data?.sections.map((section) => {
          const dropdowns = section.dropdowns || {};
          const newDropdowns = {};

          Object.entries(dropdowns).forEach(([key, items]) => {
            newDropdowns[key] = {
              name: key,
              items: items.map((item) => ({ ...item })) // preserve label/value
            };
          });

          return {
            ...section,
            dropdowns: newDropdowns
          };
        });

        setData(resData);
        setFieldValue("tab", resData?.tab || "");
        setFieldValue("sections", transformedSections || []);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }
}, [id]);


  const addSection = () => {
    const newSection = {
      title: "",
      points: [],
      dropdowns: {},
      content: [],
    };
    const updated = [...values.sections, newSection];
    setFieldValue("sections", updated);
    // Close old section and open new section
    setActiveTab(updated.length - 1);
  };

  const isFormValid = () => {
    return (
      values.tab.trim() !== "" &&
      values.sections.length > 0 &&
      Object.keys(errors).length === 0
    );
  };

  const removeSection = (sectionIdx) => {
    const updated = values.sections.filter((_, index) => index !== sectionIdx);
    setFieldValue("sections", updated);
    if (activeTab >= updated.length && updated.length > 0) {
      setActiveTab(updated.length - 1);
    }
  };

  const updateSection = (index, field, fieldValue) => {
    const updated = [...values.sections];
    updated[index][field] = fieldValue;
    setFieldValue("sections", updated);
  };

  const addPoint = (sectionIdx) => {
    const updated = [...values.sections];
    updated[sectionIdx].points = [
      ...(updated[sectionIdx].points || []),
      { label: "", value: "", note: "" },
    ];
    setFieldValue("sections", updated);
  };

  const removePoint = (sectionIdx, pointIdx) => {
    const updated = [...values.sections];
    updated[sectionIdx].points = updated[sectionIdx].points.filter(
      (_, index) => index !== pointIdx
    );
    setFieldValue("sections", updated);
  };

  const addDropdown = (sectionIdx) => {
    const updated = [...values.sections];
    if (!updated[sectionIdx].dropdowns) {
      updated[sectionIdx].dropdowns = {};
    }
    
    // Generate a unique key for the new dropdown
    const dropdownKey = `dropdown_${Date.now()}`;
    updated[sectionIdx].dropdowns[dropdownKey] = {
      name: "",
      items: []
    };
    setFieldValue("sections", updated);
  };

  const removeDropdown = (sectionIdx, dropdownKey) => {
    const updated = [...values.sections];
    delete updated[sectionIdx].dropdowns[dropdownKey];
    setFieldValue("sections", updated);
  };

  const updateDropdownName = (sectionIdx, dropdownKey, newName) => {
    const updated = [...values.sections];
    // Only update the name property, don't change the key
    updated[sectionIdx].dropdowns[dropdownKey].name = newName;
    setFieldValue("sections", updated);
  };

  const addDropdownItem = (sectionIdx, dropdownKey) => {
    const updated = [...values.sections];
    updated[sectionIdx].dropdowns[dropdownKey].items.push({ label: "", value: "" });
    setFieldValue("sections", updated);
  };

  const removeDropdownItem = (sectionIdx, dropdownKey, itemIdx) => {
    const updated = [...values.sections];
    updated[sectionIdx].dropdowns[dropdownKey].items.splice(itemIdx, 1);
    setFieldValue("sections", updated);
  };

  const addContentItem = (sectionIdx) => {
    const updated = [...values.sections];
    updated[sectionIdx].content = [...(updated[sectionIdx].content || []), ""];
    setFieldValue("sections", updated);
  };

  const removeContentItem = (sectionIdx, contentIdx) => {
    const updated = [...values.sections];
    updated[sectionIdx].content = updated[sectionIdx].content.filter(
      (_, index) => index !== contentIdx
    );
    setFieldValue("sections", updated);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Helmet>
        <title>{id ? "Edit" : "Add"} How to Play</title>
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
                {id ? "Edit" : "Add"} How to Play
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                {id
                  ? "Update your existing how-to-play configuration"
                  : "Create a new how-to-play configuration"}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Tooltip title="Back to List">
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/howtoplay")}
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
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        <FormikProvider value={formik}>
          <Form onSubmit={handleSubmit}>
            {/* Tab Field Card */}
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.08)",
                mb: 3,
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
                    <EditIcon />
                  </Avatar>
                }
              />
              <CardContent>
                <TextField
                  fullWidth
                  label="Tab Name"
                  required
                  inputProps={{ maxLength: 12 }}
                  value={values.tab}
                  onKeyDown={(e) => {
                    const allowed = /^[A-Za-z0-9]$/;
                    if (
                      !allowed.test(e.key) &&
                      ![
                        "Backspace",
                        "Delete",
                        "Tab",
                        "ArrowLeft",
                        "ArrowRight",
                      ].includes(e.key)
                    ) {
                      e.preventDefault();
                    }
                  }}
                  onPaste={(e) => {
                    const paste = e.clipboardData.getData("text");
                    if (/[^A-Za-z0-9]/.test(paste)) {
                      e.preventDefault();
                    }
                  }}
                  onBlur={(e) => {
                    setFieldValue("tab", e.target.value.trim());
                  }}
                  error={Boolean(touched?.tab && errors?.tab)}
                  {...getFieldProps("tab")}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                />
                <FieldErrorMessage formik={formik} name="tab" />
              </CardContent>
            </Card>

            {/* Sections */}
            {values.sections.length > 0 && (
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.08)",
                  mb: 3,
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
                      <AddIcon />
                    </Avatar>
                  }
                />
                <CardContent>
                  {/* FAQ Style Accordion Sections */}
                  {values.sections.length > 0 && (
                    <Stack spacing={2}>
                      {values.sections.map((section, index) => (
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
                                  ? "Editing"
                                  : "Click to edit"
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
                            <Tooltip title="Remove Section">
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeSection(index);
                                }}
                                color="error"
                                size="small"
                                sx={{
                                  backgroundColor: "rgba(244, 67, 54, 0.1)",
                                  "&:hover": {
                                    backgroundColor: "rgba(244, 67, 54, 0.2)",
                                  },
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </AccordionSummary>

                          <AccordionDetails
                            sx={{ backgroundColor: "white", p: 3 }}
                          >
                            {/* Section Title */}
                            <Box sx={{ mb: 3 }}>
                              <TextField
                                fullWidth
                                label="Section Title"
                                value={section.title || ""}
                                onChange={(e) =>
                                  updateSection(index, "title", e.target.value)
                                }
                                sx={{
                                  "& .MuiOutlinedInput-root": {
                                    borderRadius: 2,
                                  },
                                }}
                              />
                            </Box>

                            {/* Points */}
                            <Box sx={{ mb: 3 }}>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  mb: 2,
                                }}
                              >
                                <Typography
                                  variant="subtitle1"
                                  sx={{
                                    fontWeight: 600,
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
                                  Points ({section.points?.length || 0})
                                </Typography>
                                <Button
                                  onClick={() => addPoint(index)}
                                  startIcon={<AddIcon />}
                                  variant="outlined"
                                  size="small"
                                  sx={{
                                    borderColor: "#D78F03",
                                    color: "#D78F03",
                                    "&:hover": {
                                      backgroundColor:
                                        "rgba(215, 143, 3, 0.04)",
                                      borderColor: "#D78F03",
                                    },
                                  }}
                                >
                                  Add Point
                                </Button>
                              </Box>

                              {section.points?.map((pt, pIdx) => (
                                <Paper
                                  key={pIdx}
                                  elevation={0}
                                  sx={{
                                    p: 2,
                                    mb: 2,
                                    backgroundColor: "#fafafa",
                                    border: "1px solid #e8e8e8",
                                    borderRadius: 2,
                                    "&:hover": {
                                      backgroundColor: "#f5f5f5",
                                      borderColor: "#D78F03",
                                    },
                                  }}
                                >
                                  <Grid
                                    container
                                    spacing={2}
                                    alignItems="center"
                                  >
                                    <Grid item xs={12} md={4}>
                                      <TextField
                                        fullWidth
                                        label="Label"
                                        value={pt.label}
                                        onChange={(e) => {
                                          const updated = [...values.sections];
                                          updated[index].points[pIdx].label =
                                            e.target.value;
                                          setFieldValue("sections", updated);
                                        }}
                                        size="small"
                                        sx={{
                                          "& .MuiOutlinedInput-root": {
                                            borderRadius: 2,
                                          },
                                        }}
                                      />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                      <TextField
                                        fullWidth
                                        label="Value"
                                        value={pt.value}
                                        onChange={(e) => {
                                          const updated = [...values.sections];
                                          updated[index].points[pIdx].value =
                                            e.target.value;
                                          setFieldValue("sections", updated);
                                        }}
                                        size="small"
                                        sx={{
                                          "& .MuiOutlinedInput-root": {
                                            borderRadius: 2,
                                          },
                                        }}
                                      />
                                    </Grid>
                                    <Grid item xs={12} md={3}>
                                      <TextField
                                        fullWidth
                                        label="Note (Optional)"
                                        value={pt.note || ""}
                                        onChange={(e) => {
                                          const updated = [...values.sections];
                                          updated[index].points[pIdx].note =
                                            e.target.value;
                                          setFieldValue("sections", updated);
                                        }}
                                        size="small"
                                        sx={{
                                          "& .MuiOutlinedInput-root": {
                                            borderRadius: 2,
                                          },
                                        }}
                                      />
                                    </Grid>
                                    <Grid item xs={12} md={1}>
                                      <Tooltip title="Remove Point">
                                        <IconButton
                                          onClick={() =>
                                            removePoint(index, pIdx)
                                          }
                                          color="error"
                                          size="small"
                                        >
                                          <DeleteIcon />
                                        </IconButton>
                                      </Tooltip>
                                    </Grid>
                                  </Grid>
                                </Paper>
                              ))}
                            </Box>

                            {/* Dropdowns */}
                            <Box sx={{ mb: 3 }}>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  mb: 2,
                                }}
                              >
                                <Typography
                                  variant="subtitle1"
                                  sx={{
                                    fontWeight: 600,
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
                                  {Object.keys(section.dropdowns || {}).length})
                                </Typography>
                                <Button
                                  onClick={() => addDropdown(index)}
                                  startIcon={<AddIcon />}
                                  variant="outlined"
                                  size="small"
                                  sx={{
                                    borderColor: "#1976d2",
                                    color: "#1976d2",
                                    "&:hover": {
                                      backgroundColor:
                                        "rgba(25, 118, 210, 0.04)",
                                      borderColor: "#1976d2",
                                    },
                                  }}
                                >
                                  Add Dropdown
                                </Button>
                              </Box>

                              {Object.entries(section.dropdowns || {}).map(
                                ([key, dropdownData]) => (
                                  <Paper
                                    key={key}
                                    sx={{
                                      p: 2,
                                      mb: 2,
                                      border: "1px solid #ddd",
                                      borderRadius: 2,
                                    }}
                                  >
                                    <Grid container spacing={2} sx={{ mb: 2 }}>
                                      <Grid item xs={12} md={6}>
                                        <TextField
                                          fullWidth
                                          label="Dropdown Name"
                                          value={dropdownData.name || ""}
                                          onChange={(e) => {
                                            updateDropdownName(
                                              index,
                                              key,
                                              e.target.value
                                            );
                                          }}
                                          size="small"
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                                          <Tooltip title="Remove Dropdown">
                                            <IconButton
                                              onClick={() => removeDropdown(index, key)}
                                              color="error"
                                              size="small"
                                            >
                                              <DeleteIcon />
                                            </IconButton>
                                          </Tooltip>
                                        </Box>
                                      </Grid>
                                    </Grid>

                                    {/* Items inside this dropdown */}
                                    {dropdownData.items?.map((item, i) => (
                                      <Grid
                                        container
                                        spacing={2}
                                        alignItems="center"
                                        key={i}
                                        sx={{ mb: 2 }}
                                      >
                                        <Grid item xs={12} md={5}>
                                          <TextField
                                            fullWidth
                                            label="Label"
                                            value={item.label}
                                            onChange={(e) => {
                                              const updated = [
                                                ...values.sections,
                                              ];
                                              updated[index].dropdowns[key].items[i].label = 
                                                e.target.value;
                                              setFieldValue(
                                                "sections",
                                                updated
                                              );
                                            }}
                                            size="small"
                                          />
                                        </Grid>
                                        <Grid item xs={12} md={5}>
                                          <TextField
                                            fullWidth
                                            label="Value"
                                            value={item.value}
                                            onChange={(e) => {
                                              const updated = [
                                                ...values.sections,
                                              ];
                                              updated[index].dropdowns[key].items[i].value = 
                                                e.target.value;
                                              setFieldValue(
                                                "sections",
                                                updated
                                              );
                                            }}
                                            size="small"
                                          />
                                        </Grid>
                                        <Grid item xs={12} md={2}>
                                          <Tooltip title="Remove Item">
                                            <IconButton
                                              onClick={() =>
                                                removeDropdownItem(
                                                  index,
                                                  key,
                                                  i
                                                )
                                              }
                                              color="error"
                                              size="small"
                                            >
                                              <DeleteIcon />
                                            </IconButton>
                                          </Tooltip>
                                        </Grid>
                                      </Grid>
                                    ))}

                                    <Button
                                      onClick={() => addDropdownItem(index, key)}
                                      startIcon={<AddIcon />}
                                      variant="outlined"
                                      size="small"
                                      sx={{
                                        borderColor: "#1976d2",
                                        color: "#1976d2",
                                        "&:hover": {
                                          backgroundColor:
                                            "rgba(25, 118, 210, 0.04)",
                                          borderColor: "#1976d2",
                                        },
                                      }}
                                    >
                                      Add Item
                                    </Button>
                                  </Paper>
                                )
                              )}
                            </Box>

                            {/* Content */}
                            <Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  mb: 2,
                                }}
                              >
                                <Typography
                                  variant="subtitle1"
                                  sx={{
                                    fontWeight: 600,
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
                                  Content ({section.content?.length || 0} items)
                                </Typography>
                                <Button
                                  onClick={() => addContentItem(index)}
                                  startIcon={<AddIcon />}
                                  variant="outlined"
                                  size="small"
                                  sx={{
                                    borderColor: "#2e7d32",
                                    color: "#2e7d32",
                                    "&:hover": {
                                      backgroundColor:
                                        "rgba(46, 125, 50, 0.04)",
                                      borderColor: "#2e7d32",
                                    },
                                  }}
                                >
                                  Add Content
                                </Button>
                              </Box>

                              {section.content?.map((c, i) => (
                                <Grid
                                  container
                                  spacing={2}
                                  alignItems="center"
                                  key={i}
                                  sx={{ mb: 2 }}
                                >
                                  <Grid item xs={12} md={11}>
                                    <TextField
                                      fullWidth
                                      label={`Content ${i + 1}`}
                                      value={c}
                                      onChange={(e) => {
                                        const updated = [...values.sections];
                                        updated[index].content[i] =
                                          e.target.value;
                                        setFieldValue("sections", updated);
                                      }}
                                      multiline
                                      rows={2}
                                      sx={{
                                        "& .MuiOutlinedInput-root": {
                                          borderRadius: 2,
                                        },
                                      }}
                                    />
                                  </Grid>
                                  <Grid item xs={12} md={1}>
                                    <Tooltip title="Remove Content">
                                      <IconButton
                                        onClick={() =>
                                          removeContentItem(index, i)
                                        }
                                        color="error"
                                        size="small"
                                      >
                                        <DeleteIcon />
                                      </IconButton>
                                    </Tooltip>
                                  </Grid>
                                </Grid>
                              ))}
                            </Box>
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Add Section Button */}
            <Box sx={{ textAlign: "center", mb: 3 }}>
              <Button
                onClick={addSection}
                variant="contained"
                startIcon={<AddIcon />}
                sx={{
                  borderRadius: 3,
                  px: 4,
                  py: 1.5,
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  backgroundColor: "#D78F03",
                  "&:hover": {
                    backgroundColor: "#B87300",
                  },
                }}
              >
                Add New Section
              </Button>
            </Box>

            {/* Form Validation Alert */}
            {values.sections.length === 0 && (
              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                Please add at least one section to continue. Each section can
                contain points, dropdowns, and content.
              </Alert>
            )}

            {/* Save Button */}
            <Box sx={{ textAlign: "center" }}>
              <SaveButton
                loading={formik.isSubmitting}
                id={id}
                disabled={!isFormValid()}
              />
            </Box>
          </Form>
        </FormikProvider>
      </CardLayout>
    </Box>
  );
};

export default AddEditHowToPlay;