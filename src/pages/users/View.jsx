import React, { useEffect, useState } from "react";
import {
  Grid,
  Card,
  Typography,
  CardHeader,
  CardContent,
  Stack,
  Button,
  Box,
  Divider,
  Chip,
  Avatar,
  Paper,
  useTheme,
  useMediaQuery,
  Skeleton,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import errorHandler from "../../utils/errorHandler";
import CardLayout from "../../layouts/CardLayout";
import userService from "../../services/usersService";
import { capitalize } from "../../utils/helpers";
import { IMAGE_BASE } from "../../utils/constants";
import { alpha } from "@mui/material/styles";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import {
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Visibility as VisibilityIcon,
  CalendarToday as CalendarIcon,
  Badge as BadgeIcon,
} from "@mui/icons-material";

const ViewUser = () => {
  const { id } = useParams();
  const [subadminView, setSubadminView] = useState(null);
  const [ImagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [imageLoading, setImageLoading] = useState(true);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await userService.getById({ id });
        setSubadminView(response.data.data);
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

 

  const handleEdit = () => {
    navigate(`/users/edit/${id}`);
  };

  const handleBack = () => {
    navigate("/users");
  };

  useEffect(() => {
    const loadImage = async () => {
      try {
        setImageLoading(true);
        const response = await fetch(`${IMAGE_BASE}${subadminView?.image_url}`);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setImagePreview(url);
      } catch (err) {
        console.error("Failed to load image", err);
      } finally {
        setImageLoading(false);
      }
    };

    if (subadminView?.image_url) {
      loadImage();
    } else {
      setImageLoading(false);
    }
  }, [subadminView]);

  

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <CardLayout>
          <Card sx={{ borderRadius: 3, p: 3 }}>
            <Stack spacing={3}>
              <Skeleton variant="rectangular" height={60} />
              <Skeleton variant="rectangular" height={200} />
              <Grid container spacing={3}>
                {[1, 2, 3, 4].map((item) => (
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
        <title>View User | MyBest11 Admin</title>
      </Helmet>

      <CardLayout>
        <Card
          sx={{
            borderRadius: 3,
            backgroundColor: theme.palette.background.paper,
            boxShadow: theme.shadows[4],
            overflow: "hidden",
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
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: theme.palette.primary.main,
                  }}
                >
                  <PersonIcon sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography
                    variant="h4"
                    fontWeight={700}
                    color="text.primary"
                  >
                    User Details
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    View and manage user information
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
                      backgroundColor: alpha(
                        theme.palette.text.secondary,
                        0.04
                      ),
                    },
                  }}
                  onClick={handleBack}
                >
                  Back to Users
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
                  Edit User
                </Button>
              </Stack>
            }
            sx={{
              backgroundColor: theme.palette.background.default,
              borderBottom: `1px solid ${theme.palette.divider}`,
              pb: 3,
              pt: 3,
            }}
          />

          <CardContent sx={{ p: 0 }}>
            <Box sx={{ p: 3 }}>
              {/* Profile Section */}
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  mb: 4,
                  backgroundColor: alpha(theme.palette.primary.main, 0.02),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  borderRadius: 3,
                  textAlign: "center",
                }}
              >
                <Stack spacing={3} alignItems="center">
                  <Box
                    sx={{
                      position: "relative",
                      display: "inline-block",
                    }}
                  >
                    {imageLoading ? (
                      <Skeleton
                        variant="circular"
                        width={isMobile ? 120 : 150}
                        height={isMobile ? 120 : 150}
                      />
                    ) : (
                      <Avatar
                        sx={{
                          width: isMobile ? 120 : 150,
                          height: isMobile ? 120 : 150,
                          border: `4px solid ${theme.palette.background.paper}`,
                          boxShadow: theme.shadows[8],
                          fontSize: isMobile ? "3rem" : "4rem",
                          backgroundColor: theme.palette.primary.main,
                        }}
                        src={ImagePreview}
                        alt="User Profile"
                      >
                        {subadminView?.name?.charAt(0)?.toUpperCase() || "U"}
                      </Avatar>
                    )}

                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        right: 0,
                        backgroundColor: theme.palette.primary.main,
                        color: "white",
                        borderRadius: "50%",
                        width: 40,
                        height: 40,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: theme.shadows[4],
                        border: `3px solid ${theme.palette.background.paper}`,
                      }}
                    >
                      <VisibilityIcon fontSize="small" />
                    </Box>
                  </Box>

                  <Box>
                    <Typography
                      variant="h4"
                      fontWeight={700}
                      color="text.primary"
                      gutterBottom
                    >
                      {capitalize(subadminView?.name || "N/A")}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      User ID: {subadminView?.id || "N/A"}
                    </Typography>
                  </Box>

                  <Chip
                    label={
                      subadminView?.status === 1
                        ? "Active User"
                        : "Inactive User"
                    }
                    color={subadminView?.status === 1 ? "success" : "default"}
                    variant="filled"
                    sx={{
                      px: 3,
                      py: 1,
                      fontSize: "1rem",
                      fontWeight: 600,
                      backgroundColor:
                        subadminView?.status === 1
                          ? alpha(theme.palette.success.main, 0.1)
                          : alpha(theme.palette.grey[500], 0.1),
                      color:
                        subadminView?.status === 1
                          ? theme.palette.success.main
                          : theme.palette.grey[600],
                      border: `2px solid ${
                        subadminView?.status === 1
                          ? theme.palette.success.main
                          : theme.palette.grey[500]
                      }`,
                    }}
                  />
                </Stack>
              </Paper>

              {/* User Information Section */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 3,
                }}
              >
                <Stack spacing={3}>
                  <Box>
                    <Typography
                      variant="h6"
                      fontWeight={600}
                      color="text.primary"
                      gutterBottom
                    >
                      Personal Information
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Basic user details and contact information
                    </Typography>
                  </Box>

                  <Divider />

                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 2,
                          backgroundColor: alpha(
                            theme.palette.primary.main,
                            0.02
                          ),
                          borderRadius: 2,
                        }}
                      >
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(
                                theme.palette.primary.main,
                                0.1
                              ),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.primary.main,
                            }}
                          >
                            <PersonIcon />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Full Name
                            </Typography>
                            <Typography
                              variant="h6"
                              fontWeight={600}
                              color="text.primary"
                            >
                              {capitalize(subadminView?.name || "N/A")}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 2,
                          backgroundColor: alpha(theme.palette.info.main, 0.02),
                          borderRadius: 2,
                        }}
                      >
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(
                                theme.palette.info.main,
                                0.1
                              ),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.info.main,
                            }}
                          >
                            <EmailIcon />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Email Address
                            </Typography>
                            <Typography
                              variant="h6"
                              fontWeight={600}
                              color="text.primary"
                            >
                              {subadminView?.email || "N/A"}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 2,
                          backgroundColor: alpha(
                            theme.palette.warning.main,
                            0.02
                          ),
                          borderRadius: 2,
                        }}
                      >
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(
                                theme.palette.warning.main,
                                0.1
                              ),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.warning.main,
                            }}
                          >
                            <PhoneIcon />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Phone Number
                            </Typography>
                            <Typography
                              variant="h6"
                              fontWeight={600}
                              color="text.primary"
                            >
                              {subadminView?.phone || "N/A"}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 2,
                          backgroundColor: alpha(
                            theme.palette.warning.main,
                            0.02
                          ),
                          borderRadius: 2,
                        }}
                      >
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(
                                theme.palette.warning.main,
                                0.1
                              ),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.warning.main,
                            }}
                          >
                            <AccountBalanceWalletIcon />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Wallet Balance{" "}
                            </Typography>
                            <Typography
                              variant="h6"
                              fontWeight={600}
                              color="text.primary"
                            >
                              ৳{Number(subadminView?.wallet_balance) || 0}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                    {subadminView?.referral_code &&
                      subadminView?.referral_bonus && (
                        <Grid item xs={12} md={6}>
                          <Box
                            sx={{
                              p: 2,
                              backgroundColor: alpha(
                                theme.palette.warning.main,
                                0.02
                              ),
                              borderRadius: 2,
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={2}
                              alignItems="center"
                            >
                              <Box
                                sx={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: 2,
                                  backgroundColor: alpha(
                                    theme.palette.warning.main,
                                    0.1
                                  ),
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: theme.palette.warning.main,
                                }}
                              >
                                <AccountBalanceWalletIcon />
                              </Box>
                              <Box sx={{ flex: 1 }}>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  gutterBottom
                                >
                                  Referral Code - Amount{" "}
                                </Typography>
                                <Typography
                                  variant="h6"
                                  fontWeight={600}
                                  color="text.primary"
                                >
                                  {(subadminView?.referral_code || 0) +
                                    " - ৳" +
                                    (Number(subadminView?.referral_bonus) || 0)}
                                </Typography>
                              </Box>
                            </Stack>
                          </Box>
                        </Grid>
                      )}

                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 2,
                          backgroundColor: alpha(
                            theme.palette.success.main,
                            0.02
                          ),
                          borderRadius: 2,
                        }}
                      >
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              backgroundColor: alpha(
                                theme.palette.success.main,
                                0.1
                              ),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: theme.palette.success.main,
                            }}
                          >
                            <BadgeIcon />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Account Status
                            </Typography>
                            <Chip
                              label={
                                subadminView?.status === 1
                                  ? "Active"
                                  : "Inactive"
                              }
                              color={
                                subadminView?.status === 1
                                  ? "success"
                                  : "default"
                              }
                              variant="outlined"
                              sx={{
                                fontWeight: 600,
                                borderWidth: 2,
                                backgroundColor:
                                  subadminView?.status === 1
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

              {/* Additional Information Section */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  mt: 3,
                  backgroundColor: alpha(theme.palette.grey[100], 0.5),
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 3,
                }}
              >
                <Stack spacing={2}>
                  <Typography
                    variant="h6"
                    fontWeight={600}
                    color="text.primary"
                  >
                    Account Information
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    This user account was created and is currently managed
                    through the MyBest11 admin panel.
                    {subadminView?.status === 1
                      ? " The account is active and can access the system."
                      : " The account is currently inactive and cannot access the system."}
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

export default ViewUser;
