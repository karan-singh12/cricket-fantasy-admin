import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SupportServices from "../../services/supportqueryService";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Paper,
  Avatar,
  IconButton,
  Tooltip,
  Alert,
  Skeleton,
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import userService from "../../services/usersService";
import { toast } from "react-toastify";
import {
  ArrowBack,
  Support,
  CheckCircle,
  Schedule,
  Person,
  Message,
  Category,
  Send,
  Close,
} from "@mui/icons-material";

const SupportView = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [userName, setUserName] = useState("NA");
  const [responseMessage, setResponseMessage] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await SupportServices.getById({ id });
        const supportData = response?.data?.data;
        setData(supportData);

        if (supportData?.user_id) {
          try {
            const userRes = await userService.getById({
              id: supportData.user_id,
            });
            const name = userRes?.data?.data?.name || "NA";
            setUserName(name);
          } catch (err) {
            setUserName("NA");
          }
        }
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleResolveSubmit = async () => {
    if (!responseMessage.trim()) {
      toast.warn("Please enter a response message.");
      return;
    }

    try {
      const res = await SupportServices.resolveQuery({
        id: data?.id,
        responseMessage: responseMessage.trim(),
      });

      setData((prev) => ({ ...prev, response: responseMessage }));
      setDialogOpen(false);
      setResponseMessage("");
      toast.success(res?.data?.message);
      navigate("/support");
    } catch (error) {
      errorHandler(error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 1:
        return { bg: "#e8f5e8", color: "#2e7d32", border: "#4caf50" };
      case 2:
        return { bg: "#e3f2fd", color: "#1976d2", border: "#2196f3" };
      default:
        return { bg: "#fff3e0", color: "#f57c00", border: "#ff9800" };
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 1:
        return <Schedule sx={{ fontSize: 20 }} />;
      case 2:
        return <CheckCircle sx={{ fontSize: 20 }} />;
      default:
        return <Support sx={{ fontSize: 20 }} />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <CardLayout>
          <Card sx={{ borderRadius: 3, p: 3 }}>
            <Skeleton variant="rectangular" height={60} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={200} />
          </Card>
        </CardLayout>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      <Helmet>
        <title>Support Query Details</title>
      </Helmet>

      <CardLayout>
        {/* Header Section */}
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
            {/* <Tooltip title="Back to Support List">
              <IconButton
                onClick={() => navigate("/support")}
                sx={{
                  backgroundColor: "#f3e8ff",
                  color: "#7c4dff",
                  "&:hover": {
                    backgroundColor: "#e8d5ff",
                  },
                }}
              >
                <ArrowBack />
              </IconButton>
            </Tooltip> */}
            <Typography variant="h4" sx={{ fontWeight: 700, color: "#1a202c" }}>
              Support Query Details
            </Typography>
          </Stack>

          {data?.response && (
            <Alert
              severity="success"
              sx={{
                borderRadius: 2,
                "& .MuiAlert-icon": { alignItems: "center" },
              }}
            >
              This query has been resolved successfully.
            </Alert>
          )}
        </Box>

        {/* Main Content Card */}
        <Card
          sx={{
            borderRadius: 4,
            backgroundColor: "#ffffff",
            boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.08)",
            overflow: "hidden",
            border: "1px solid #e2e8f0",
          }}
        >
          {/* Card Header */}
          <Box
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              p: 3,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    backgroundColor: "rgba(255,255,255,0.2)",
                    width: 56,
                    height: 56,
                  }}
                >
                  <Support sx={{ fontSize: 28 }} />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {data?.type}
                  </Typography>
                  {/* <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {data?.type || "General Support"}
                  </Typography> */}
                </Box>
              </Stack>

              <Stack direction="row" spacing={2}>
                <Button
                  variant="outlined"
                  sx={{
                    borderColor: "rgba(255,255,255,0.3)",
                    color: "white",
                    "&:hover": {
                      borderColor: "white",
                      backgroundColor: "rgba(255,255,255,0.1)",
                    },
                  }}
                  onClick={() => navigate("/support")}
                >
                  Back to List
                </Button>

                {!data?.response && (
                  <Button
                    variant="contained"
                    startIcon={<Send />}
                    sx={{
                      background: "rgba(255,255,255,0.2)",
                      color: "white",
                      backdropFilter: "blur(10px)",
                      "&:hover": {
                        background: "rgba(255,255,255,0.3)",
                      },
                    }}
                    onClick={() => setDialogOpen(true)}
                  >
                    Resolve Query
                  </Button>
                )}
              </Stack>
            </Stack>
          </Box>

          {/* Card Content */}
          <CardContent sx={{ p: 4 }}>
            <Grid container spacing={4}>
              {/* User Information */}
              <Grid item xs={12} md={6}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    sx={{ mb: 2 }}
                  >
                    <Avatar sx={{ backgroundColor: "#7c4dff" }}>
                      <Person />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        User
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {userName}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ backgroundColor: "#10b981" }}>
                      <Category />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Type
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {data?.type || "General"}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>

              {/* Status and Date Information */}
              <Grid item xs={12} md={6}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    sx={{ mb: 2 }}
                  >
                    <Avatar
                      sx={{
                        backgroundColor: getStatusColor(data?.status).color,
                      }}
                    >
                      {getStatusIcon(data?.status)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Status
                      </Typography>
                      <Chip
                        label={
                          data?.status === 1
                            ? "Active"
                            : data?.status === 2
                            ? "Resolved"
                            : "Unknown"
                        }
                        sx={{
                          backgroundColor: getStatusColor(data?.status).bg,
                          color: getStatusColor(data?.status).color,
                          borderColor: getStatusColor(data?.status).border,
                          fontWeight: 600,
                          px: 2,
                          py: 0.5,
                          fontSize: "0.875rem",
                        }}
                        variant="outlined"
                      />
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ backgroundColor: "#f59e0b" }}>
                      <Schedule />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Created
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {data?.created_at
                          ? new Date(data.created_at).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )
                          : "N/A"}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>

              {/* Query Message */}
              <Grid item xs={12}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    sx={{ mb: 2 }}
                  >
                    <Avatar sx={{ backgroundColor: "#8b5cf6" }}>
                      <Message />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Query Message
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    sx={{
                      lineHeight: 1.7,
                      color: "#374151",
                      backgroundColor: "white",
                      p: 2,
                      borderRadius: 2,
                      border: "1px solid #e5e7eb",
                    }}
                  >
                    {data?.message || "No message provided"}
                  </Typography>
                </Paper>
              </Grid>

              {/* Response Section */}
              <Grid item xs={12}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    backgroundColor: data?.response ? "#f0f9ff" : "#fef3c7",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    sx={{ mb: 2 }}
                  >
                    <Avatar
                      sx={{
                        backgroundColor: data?.response ? "#10b981" : "#f59e0b",
                      }}
                    >
                      {data?.response ? <CheckCircle /> : <Schedule />}
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {data?.response ? "Response" : "Pending Response"}
                    </Typography>
                  </Stack>

                  {data?.response ? (
                    <Typography
                      variant="body1"
                      sx={{
                        lineHeight: 1.7,
                        color: "#065f46",
                        backgroundColor: "white",
                        p: 2,
                        borderRadius: 2,
                        border: "1px solid #d1fae5",
                      }}
                    >
                      {data.response}
                    </Typography>
                  ) : (
                    <Typography
                      variant="body1"
                      sx={{
                        lineHeight: 1.7,
                        color: "#92400e",
                        fontStyle: "italic",
                      }}
                    >
                      This query is waiting for a response from the support
                      team.
                    </Typography>
                  )}
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </CardLayout>

      {/* Resolve Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: "0px 20px 60px rgba(0, 0, 0, 0.15)",
          },
        }}
      >
        <DialogTitle
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ backgroundColor: "rgba(255,255,255,0.2)" }}>
              <Send />
            </Avatar>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Resolve Support Query
            </Typography>
          </Stack>
          <IconButton
            onClick={() => setDialogOpen(false)}
            sx={{ color: "white" }}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Please provide a detailed response to resolve this support query.
            Your response will be sent to the user.
          </Typography>

          <TextField
            label="Response Message"
            fullWidth
            multiline
            rows={6}
            margin="normal"
            value={responseMessage}
            onChange={(e) => {
              const value = e.target.value;
              const words = value.trim().split(/\s+/);

              const hasTooLongWord = words.some((word) => word.length > 150);
              if (!hasTooLongWord && words.length <= 150) {
                setResponseMessage(value);
              }
            }}
            helperText={`${
              responseMessage.trim().split(/\s+/).filter(Boolean).length
            }/150 words (max 15 chars per word)`}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#7c4dff",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#7c4dff",
                },
              },
            }}
          />
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setDialogOpen(false)}
            sx={{
              borderColor: "#d1d5db",
              color: "#6b7280",
              "&:hover": {
                borderColor: "#9ca3af",
                backgroundColor: "#f9fafb",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleResolveSubmit}
            startIcon={<Send />}
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              "&:hover": {
                background: "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
              },
            }}
          >
            Submit Response
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SupportView;
