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
  Paper,
  Avatar,
  IconButton,
  Tooltip,
  LinearProgress,
  Fade,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import { useNavigate, useParams } from "react-router-dom";
import errorHandler from "../../utils/errorHandler";
import contestmanagerapi from "../../services/contestmanager";
import { capitalize, capitalizeText } from "../../utils/helpers";
import {
  ArrowBack,
  Edit,
  EmojiEvents,
  Schedule,
  People,
  AttachMoney,
  SportsEsports,
  TrendingUp,
  CheckCircle,
  Cancel,
  AccessTime,
  Star,
  Rule,
  Visibility,
} from "@mui/icons-material";

const ViewContestmanager = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [contestview, setcontestview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await contestmanagerapi.getById({ id });
        setcontestview(response.data.data);
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleEdit = () => {
    navigate(`/contest/edit/${id}`);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "ongoing":
        return { bg: "#f0f9ff", color: "#0369a1", icon: <TrendingUp /> };
      case "completed":
        return { bg: "#f0fdf4", color: "#16a34a", icon: <CheckCircle /> };
      case "upcoming":
        return { bg: "#fef6ec", color: "#ea580c", icon: <Schedule /> };
      default:
        return { bg: "#fef2f2", color: "#dc2626", icon: <Cancel /> };
    }
  };

  const getStatusIcon = (status) => {
    return getStatusColor(status).icon;
  };

  const getStatusChipColor = (status) => {
    return getStatusColor(status);
  };

  const calculateProgress = () => {
    if (!contestview?.total_spots || !contestview?.filled_spots) return 0;
    return (contestview.filled_spots / contestview.total_spots) * 100;
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <CardLayout>
          <Card sx={{ borderRadius: 3, backgroundColor: "#fef6ec" }}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                <LinearProgress sx={{ width: "60%" }} />
              </Box>
            </CardContent>
          </Card>
        </CardLayout>
      </Box>
    );
  }

  return (
    <div>
      <Box sx={{ p: 3 }}>
        <Helmet>
          <title>View Contest Manager</title>
        </Helmet>
        <CardLayout>
          <Fade in={true} timeout={800}>
            <Card
              sx={{
                borderRadius: 4,
                backgroundColor: "#ffffff",
                boxShadow: "0px 20px 40px rgba(0, 0, 0, 0.08)",
                overflow: "hidden",
                border: "1px solid #fef6ec",
              }}
            >
              {/* Header Section */}
              <Box
                sx={{
                  background:
                    "linear-gradient(135deg, #fef6ec 0%, #fed7aa 100%)",
                  color: "#92400e",
                  p: 4,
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
                    background: "rgba(254, 215, 170, 0.3)",
                  }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    bottom: -30,
                    left: -30,
                    width: 150,
                    height: 150,
                    borderRadius: "50%",
                    background: "rgba(254, 215, 170, 0.2)",
                  }}
                />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ position: "relative", zIndex: 1 }}
                >
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                      {capitalize(contestview?.name || "Contest Details")}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ opacity: 0.9, fontSize: "1.1rem" }}
                    >
                      Contest Manager Information
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={2}>
                    <Button
                      variant="outlined"
                      startIcon={<ArrowBack />}
                      sx={{
                        borderColor: "rgba(146, 64, 14, 0.3)",
                        color: "#92400e",
                        "&:hover": {
                          borderColor: "#92400e",
                          backgroundColor: "rgba(146, 64, 14, 0.1)",
                        },
                      }}
                      onClick={() => navigate("/contest")}
                    >
                      Back
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Edit />}
                      sx={{
                        background: "rgba(146, 64, 14, 0.2)",
                        color: "#92400e",
                        backdropFilter: "blur(10px)",
                        "&:hover": {
                          background: "rgba(146, 64, 14, 0.3)",
                        },
                      }}
                      onClick={handleEdit}
                    >
                      Edit
                    </Button>
                  </Stack>
                </Stack>
              </Box>

              <CardContent sx={{ p: 4 }}>
                {/* Status and Key Info Cards */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid item xs={12} md={3}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid #fef6ec",
                        textAlign: "center",
                        background:
                          "linear-gradient(135deg, #fef6ec 0%, #fed7aa 100%)",
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 60,
                          height: 60,
                          mx: "auto",
                          mb: 2,
                          background: getStatusChipColor(contestview?.status)
                            .bg,
                          color: getStatusChipColor(contestview?.status).color,
                        }}
                      >
                        {getStatusIcon(contestview?.status)}
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        Status
                      </Typography>
                      <Chip
                        label={capitalize(contestview?.status || "N/A")}
                        sx={{
                          backgroundColor: getStatusChipColor(
                            contestview?.status
                          ).bg,
                          color: getStatusChipColor(contestview?.status).color,
                          fontWeight: 600,
                          fontSize: "0.9rem",
                        }}
                      />
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid #fef6ec",
                        textAlign: "center",
                        background:
                          "linear-gradient(135deg, #fef6ec 0%, #fbbf24 100%)",
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 60,
                          height: 60,
                          mx: "auto",
                          mb: 2,
                          background: "#fef6ec",
                          color: "#ea580c",
                        }}
                      >
                        <AttachMoney />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        Prize Pool
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 700, color: "#ea580c" }}
                      >
                        ₹{contestview?.prize_pool || "0"}
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid #fef6ec",
                        textAlign: "center",
                        background:
                          "linear-gradient(135deg, #fef6ec 0%, #a3e635 100%)",
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 60,
                          height: 60,
                          mx: "auto",
                          mb: 2,
                          background: "#f0fdf4",
                          color: "#16a34a",
                        }}
                      >
                        <People />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        Participants
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 700, color: "#16a34a" }}
                      >
                        {contestview?.filled_spots || "0"}/
                        {contestview?.total_spots || "0"}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={calculateProgress()}
                        sx={{
                          mt: 1,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: "#e0e0e0",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 4,
                            background:
                              "linear-gradient(90deg, #16a34a, #22c55e)",
                          },
                        }}
                      />
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid #fef6ec",
                        textAlign: "center",
                        background:
                          "linear-gradient(135deg, #fef6ec 0%, #fda4af 100%)",
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 60,
                          height: 60,
                          mx: "auto",
                          mb: 2,
                          background: "#fef6ec",
                          color: "#e11d48",
                        }}
                      >
                        <SportsEsports />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        Contest Type
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, color: "#e11d48" }}
                      >
                        {contestview?.contest_type || "N/A"}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 4, borderColor: "#fef6ec" }} />

                {/* Detailed Information */}
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 600, mb: 3, color: "#92400e" }}
                >
                  Contest Details
                </Typography>

                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid item xs={12} md={6}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid #fef6ec",
                        background: "#fef6ec",
                      }}
                    >
                      <Stack spacing={3}>
                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <Star
                              sx={{ mr: 1, fontSize: 18, color: "#f59e0b" }}
                            />
                            Contest Name
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{ fontWeight: 500, fontSize: "1.1rem" }}
                          >
                            {capitalize(contestview?.name || "N/A")}
                          </Typography>
                        </Box>

                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <EmojiEvents
                              sx={{ mr: 1, fontSize: 18, color: "#f59e0b" }}
                            />
                            Tournament
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {contestview?.tournament_name || "N/A"}
                          </Typography>
                        </Box>

                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <AttachMoney
                              sx={{ mr: 1, fontSize: 18, color: "#16a34a" }}
                            />
                            Entry Fee
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            ₹
                            {contestview?.entry_fee
                              ? Math.floor(contestview.entry_fee)
                              : "0"}
                          </Typography>
                        </Box>

                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <People
                              sx={{ mr: 1, fontSize: 18, color: "#0369a1" }}
                            />
                            Per User Entry
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {contestview?.per_user_entry || "N/A"}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            {/* <People sx={{ mr: 1, fontSize: 18, color: "#0369a1" }} /> */}
                            Commission %
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {contestview?.commission_percentage || "0"}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid #fef6ec",
                        background: "#fef6ec",
                      }}
                    >
                      <Stack spacing={3}>
                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <Schedule
                              sx={{ mr: 1, fontSize: 18, color: "#ea580c" }}
                            />
                            Start Time
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {contestview?.start_time_formatted || "N/A"}
                          </Typography>
                        </Box>

                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <AccessTime
                              sx={{ mr: 1, fontSize: 18, color: "#dc2626" }}
                            />
                            End Time
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {contestview?.end_time_formatted || "N/A"}
                          </Typography>
                        </Box>

                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <People
                              sx={{ mr: 1, fontSize: 18, color: "#7c3aed" }}
                            />
                            Total Spots
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {contestview?.total_spots || "0"}
                          </Typography>
                        </Box>

                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <TrendingUp
                              sx={{ mr: 1, fontSize: 18, color: "#16a34a" }}
                            />
                            Filled Spots
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {contestview?.filled_spots || "0"}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                </Grid>

                {/* Winnings Section */}
                {contestview?.winnings && contestview.winnings.length > 0 && (
                  <>
                    <Divider sx={{ my: 4, borderColor: "#fef6ec" }} />
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 600, mb: 3, color: "#92400e" }}
                    >
                      Prize Distribution
                    </Typography>
                    <Grid container spacing={2}>
                      {contestview.winnings.map((win, index) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 3,
                              borderRadius: 3,
                              border: "1px solid #fef6ec",
                              textAlign: "center",
                              background:
                                index === 0
                                  ? "linear-gradient(135deg, #fef6ec 0%, #fbbf24 100%)"
                                  : index === 1
                                  ? "linear-gradient(135deg, #fef6ec 0%, #fda4af 100%)"
                                  : index === 2
                                  ? "linear-gradient(135deg, #fef6ec 0%, #a3e635 100%)"
                                  : "linear-gradient(135deg, #fef6ec 0%, #fed7aa 100%)",
                              position: "relative",
                              overflow: "hidden",
                            }}
                          >
                            {index < 3 && (
                              <Box
                                sx={{
                                  position: "absolute",
                                  top: -10,
                                  right: -10,
                                  width: 40,
                                  height: 40,
                                  borderRadius: "50%",
                                  background:
                                    index === 0
                                      ? "#fbbf24"
                                      : index === 1
                                      ? "#fda4af"
                                      : "#a3e635",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "white",
                                  fontWeight: "bold",
                                  fontSize: "0.8rem",
                                }}
                              >
                                {index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}
                              </Box>
                            )}
                            <Typography
                              variant="h6"
                              sx={{ fontWeight: 600, mb: 1, color: "#92400e" }}
                            >
                              Rank {win.from} - {win.to}
                            </Typography>
                            <Typography
                              variant="h5"
                              sx={{ fontWeight: 700, color: "#ea580c" }}
                            >
                              ₹{win.price}
                            </Typography>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </>
                )}

                {/* Rules Section */}
                {contestview?.rules &&
                  Object.keys(contestview.rules).length > 0 && (
                    <>
                      <Divider sx={{ my: 4, borderColor: "#fef6ec" }} />
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 600, mb: 3, color: "#92400e" }}
                      >
                        Contest Rules
                      </Typography>
                      <Grid container spacing={2}>
                        {Object.entries(contestview.rules).map(
                          ([position, amount], index) => (
                            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                              <Paper
                                elevation={0}
                                sx={{
                                  p: 3,
                                  borderRadius: 3,
                                  border: "1px solid #fef6ec",
                                  textAlign: "center",
                                  background:
                                    "linear-gradient(135deg, #fef6ec 0%, #fed7aa 100%)",
                                }}
                              >
                                <Avatar
                                  sx={{
                                    width: 50,
                                    height: 50,
                                    mx: "auto",
                                    mb: 2,
                                    background: "#fef6ec",
                                    color: "#ea580c",
                                  }}
                                >
                                  <Rule />
                                </Avatar>
                                <Typography
                                  variant="h6"
                                  sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    color: "#92400e",
                                  }}
                                >
                                  Position {position}
                                </Typography>
                                <Typography
                                  variant="h6"
                                  sx={{ fontWeight: 700, color: "#ea580c" }}
                                >
                                  ₹{amount}
                                </Typography>
                              </Paper>
                            </Grid>
                          )
                        )}
                      </Grid>
                    </>
                  )}
                {/* Leaderboard Section */}
                {/* Leaderboard Section */}
                {contestview?.leaderboard &&
                  contestview.leaderboard.length > 0 && (
                    <>
                      <Divider sx={{ my: 4, borderColor: "#fef6ec" }} />
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 600, mb: 3, color: "#92400e" }}
                      >
                        Leaderboard
                      </Typography>

                      <Paper
                        elevation={0}
                        sx={{
                          borderRadius: 3,
                          border: "1px solid #fef6ec",
                          overflowX: "auto",
                        }}
                      >
                        <table
                          style={{ width: "100%", borderCollapse: "collapse" }}
                        >
                          <thead style={{ background: "#fef6ec" }}>
                            <tr>
                              <th
                                style={{ padding: "12px", textAlign: "left" }}
                              >
                                Rank
                              </th>
                              <th
                                style={{ padding: "12px", textAlign: "left" }}
                              >
                                Player
                              </th>
                              <th
                                style={{ padding: "12px", textAlign: "left" }}
                              >
                                Total Score
                              </th>
                              <th
                                style={{ padding: "12px", textAlign: "left" }}
                              >
                                Transactions
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {contestview.leaderboard.map((player) => (
                              <tr
                                key={player.id}
                                style={{
                                  borderBottom: "1px solid #f3f4f6",
                                }}
                              >
                                <td
                                  style={{ padding: "12px", fontWeight: 600 }}
                                >
                                  #{player.rank}
                                </td>
                                <td style={{ padding: "12px" }}>
                                  {player.user_name ? player.user_name :`user_${player.userId}`}
                                </td>
                                <td
                                  style={{
                                    padding: "12px",
                                    fontWeight: 600,
                                    color: "#16a34a",
                                  }}
                                >
                                  {player.totalScore}
                                </td>
                                <td style={{ padding: "12px" }}>
                                  {player.transactions?.map((txn) => (
                                    <div
                                      key={txn.id}
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        padding: "4px 8px",
                                        marginBottom: "4px",
                                        borderRadius: "6px",
                                        background: "#fff7ed",
                                        fontSize: "0.9rem",
                                      }}
                                    >
                                      <span style={{ fontWeight: 500 }}>
                                        {txn.transactionType.replace("_", " ")}
                                      </span>
                                      <span
                                        style={{
                                          fontWeight: 600,
                                          color:
                                            txn.transactionType ===
                                            "contest_winning"
                                              ? "#16a34a"
                                              : "#dc2626",
                                        }}
                                      >
                                        ₹{txn.amount}
                                      </span>
                                    </div>
                                  ))}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </Paper>
                    </>
                  )}
              </CardContent>
            </Card>
          </Fade>
        </CardLayout>
      </Box>
    </div>
  );
};

export default ViewContestmanager;
