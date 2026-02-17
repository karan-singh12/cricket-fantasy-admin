import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import teamsManagerService from "../../services/teamsManagerService";
import errorHandler from "../../utils/errorHandler";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Stack,
  Typography,
  Avatar,
  Chip,
  Paper,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";

import EditIcon from "@mui/icons-material/Edit";

import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import PersonIcon from "@mui/icons-material/Person";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GroupIcon from "@mui/icons-material/Group";
import botuserService from "../../services/botusersService";

const TeamsManagerViewBot = () => {
  const { id } = useParams();
  const [teamData, setTeamData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await botuserService.getfteambyid(id);
      
        setTeamData(res?.data?.data);
      } catch (err) {
        errorHandler(err);
      }
    };

    fetchData();
  }, [id]);

  const captain = teamData?.players?.find((p) => p.is_captain);
  const viceCaptain = teamData?.players?.find((p) => p.is_vice_captain);

  const handleEditTeam = () => {
    navigate(`/teamsmanagerbot/edit/${id}`, {
      state: {
        teamData: teamData,
        matchId: teamData?.match_id,
        contestId: teamData?.contest_id,
      },
    });
  };

  

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
      }}
    >
      <Helmet>
        <title>View Fantasy Team</title>
      </Helmet>

      <CardLayout backLink={"/teamsmanagerbot"}>
        <Card
          sx={{
            borderRadius: 4,
            backgroundColor: "#bc5b08",
            boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
            mb: 3,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(10px)",
            }}
          />
          <CardContent sx={{ position: "relative", zIndex: 1, p: 4 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={2}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <SportsSoccerIcon sx={{ fontSize: 30, color: "white" }} />
                </Box>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      color: "white",
                      textShadow: "0 2px 4px rgba(0,0,0,0.3)",
                      mb: 0.5,
                    }}
                  >
                    Fantasy Team Details
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: "rgba(255,255,255,0.9)",
                      fontWeight: 500,
                    }}
                  >
                    {teamData?.fantasy_team_name || "Team Name"}
                  </Typography>
                </Box>
              </Stack>

              <Tooltip title="Edit Team">
                <IconButton
                  onClick={handleEditTeam}
                  sx={{
                    backgroundColor: "rgba(255,255,255,0.2)",
                    color: "white",
                    "&:hover": {
                      backgroundColor: "rgba(255,255,255,0.3)",
                      transform: "scale(1.05)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  <EditIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent sx={{ p: 3, textAlign: "center" }}>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <EmojiEventsIcon sx={{ fontSize: 24, color: "white" }} />
                </Box>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, color: "white", mb: 1 }}
                >
                  {Math.floor(teamData?.total_points ?? 0)}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "rgba(255,255,255,0.9)", fontWeight: 500 }}
                >
                  Total Points
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent sx={{ p: 3, textAlign: "center" }}>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <GroupIcon sx={{ fontSize: 24, color: "white" }} />
                </Box>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, color: "white", mb: 1 }}
                >
                  {teamData?.players?.length || 0}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "rgba(255,255,255,0.9)", fontWeight: 500 }}
                >
                  Players
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent sx={{ p: 3, textAlign: "center" }}>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <PersonIcon sx={{ fontSize: 24, color: "white" }} />
                </Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700, color: "white", mb: 1 }}
                >
                  {teamData?.user_name || "N/A"}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "rgba(255,255,255,0.9)", fontWeight: 500 }}
                >
                  Team Owner
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent sx={{ p: 3, textAlign: "center" }}>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <SportsSoccerIcon sx={{ fontSize: 24, color: "white" }} />
                </Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700, color: "white", mb: 1 }}
                >
                  {teamData?.team_status === 1 ? "Active" : "Inactive"}
                </Typography>
                <Chip
                  label={teamData?.team_status === 1 ? "Active" : "Inactive"}
                  color={teamData?.team_status === 1 ? "success" : "error"}
                  size="small"
                  sx={{
                    backgroundColor:
                      teamData?.team_status === 1
                        ? "rgba(76, 175, 80, 0.2)"
                        : "rgba(244, 67, 54, 0.2)",
                    color: "white",
                    fontWeight: 600,
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Team Details Section */}
        <Card
          sx={{
            borderRadius: 4,
            backgroundColor: "#ffffff",
            boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
            mb: 4,
            overflow: "hidden",
          }}
        >
          <CardHeader
            title="Team Information"
            titleTypographyProps={{
              sx: {
                fontWeight: 700,
                fontSize: "1.5rem",
                color: "#1a202c",
                mb: 1,
              },
            }}
            sx={{
              backgroundColor: "#f8fafc",
              borderBottom: "1px solid #e2e8f0",
              px: 4,
              py: 3,
            }}
          />
          <CardContent sx={{ p: 4 }}>
            <Grid container spacing={4}>
              <Grid item xs={12} md={6}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 600, color: "#2d3748", mb: 2 }}
                  >
                    Match Details
                  </Typography>
                  <Stack spacing={2}>
                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Teams
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, color: "#2d3748" }}
                      >
                        {teamData?.team1_short_name} vs{" "}
                        {teamData?.team2_short_name}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Match Start Time
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, color: "#2d3748" }}
                      >
                        {new Date(
                          teamData?.match_start_time
                        ).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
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
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 600, color: "#2d3748", mb: 2 }}
                  >
                    User Information
                  </Typography>
                  <Stack spacing={2}>
                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        User Name
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, color: "#2d3748" }}
                      >
                        {teamData?.user_name || "N/A"}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Email
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, color: "#2d3748" }}
                      >
                        {teamData?.user_email || "N/A"}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Players Section */}
        {captain ||
        viceCaptain ||
        teamData?.players?.filter((p) => !p.is_captain && !p.is_vice_captain)
          .length > 0 ? (
          <>
            {/* Captain & Vice-Captain Section */}
            {(captain || viceCaptain) && (
              <Card
                sx={{
                  borderRadius: 4,
                  backgroundColor: "#ffffff",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
                  mb: 4,
                  overflow: "hidden",
                }}
              >
                <CardHeader
                  title="Team Leadership"
                  titleTypographyProps={{
                    sx: {
                      fontWeight: 700,
                      fontSize: "1.5rem",
                      color: "#1a202c",
                      mb: 1,
                    },
                  }}
                  sx={{
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                    px: 4,
                    py: 3,
                  }}
                />
                <CardContent sx={{ p: 4 }}>
                  <Grid container spacing={4}>
                    {[
                      { label: "Captain", player: captain, color: "#ff6b6b" },
                      {
                        label: "Vice Captain",
                        player: viceCaptain,
                        color: "#4ecdc4",
                      },
                    ]
                      .filter(({ player }) => player)
                      .map(({ label, player, color }) => (
                        <Grid item xs={12} md={6} key={label}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 3,
                              borderRadius: 3,
                              border: `2px solid ${color}`,
                              backgroundColor: `${color}08`,
                              transition: "all 0.3s ease",
                              "&:hover": {
                                transform: "translateY(-2px)",
                                boxShadow: `0 8px 25px ${color}20`,
                              },
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={3}
                              alignItems="center"
                            >
                              <Avatar
                                src={player.image_path}
                                alt={player.player_name}
                                sx={{
                                  width: 80,
                                  height: 80,
                                  border: `3px solid ${color}`,
                                  boxShadow: `0 4px 20px ${color}40`,
                                }}
                              />
                              <Box sx={{ flex: 1 }}>
                                <Chip
                                  label={label}
                                  sx={{
                                    backgroundColor: color,
                                    color: "white",
                                    fontWeight: 600,
                                    mb: 1,
                                  }}
                                />
                                <Typography
                                  variant="h6"
                                  sx={{
                                    fontWeight: 700,
                                    color: "#2d3748",
                                    mb: 1,
                                  }}
                                >
                                  {player.player_name}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ mb: 0.5 }}
                                >
                                  {player.player_role}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  {player.player_team_name}
                                </Typography>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                      ))}
                  </Grid>
                </CardContent>
              </Card>
            )}

            {/* Other Players Section */}
            {teamData?.players?.filter(
              (p) => !p.is_captain && !p.is_vice_captain
            ).length > 0 && (
              <Card
                sx={{
                  borderRadius: 4,
                  backgroundColor: "#ffffff",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
                  overflow: "hidden",
                }}
              >
                <CardHeader
                  title="Team Players"
                  titleTypographyProps={{
                    sx: {
                      fontWeight: 700,
                      fontSize: "1.5rem",
                      color: "#1a202c",
                      mb: 1,
                    },
                  }}
                  sx={{
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                    px: 4,
                    py: 3,
                  }}
                />
                <CardContent sx={{ p: 4 }}>
                  <Grid container spacing={3}>
                    {teamData.players
                      .filter(
                        (player) =>
                          !player.is_captain && !player.is_vice_captain
                      )
                      .map((player, index) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={player.id}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 3,
                              borderRadius: 3,
                              backgroundColor: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              transition: "all 0.3s ease",
                              "&:hover": {
                                transform: "translateY(-3px)",
                                boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
                                borderColor: "#667eea",
                              },
                            }}
                          >
                            <Stack
                              spacing={2}
                              alignItems="center"
                              textAlign="center"
                            >
                              <Avatar
                                src={player.image_path || player.imagePath}
                                alt={player.player_name || "NA"}
                                sx={{
                                  width: 70,
                                  height: 70,
                                  border: "3px solid #e2e8f0",
                                  transition: "all 0.3s ease",
                                  "&:hover": {
                                    borderColor: "#667eea",
                                    transform: "scale(1.05)",
                                  },
                                }}
                              />
                              <Box>
                                <Typography
                                  variant="subtitle1"
                                  sx={{
                                    fontWeight: 600,
                                    color: "#2d3748",
                                    mb: 0.5,
                                  }}
                                >
                                  {player.player_name || "N/A"}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ mb: 0.5 }}
                                >
                                  {player.player_role || "N/A"}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  {player.player_team_name || "N/A"}
                                </Typography>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                      ))}
                  </Grid>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card
            sx={{
              borderRadius: 4,
              backgroundColor: "#ffffff",
              boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
              textAlign: "center",
              py: 8,
            }}
          >
            <CardContent>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  backgroundColor: "#f1f5f9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mx: "auto",
                  mb: 3,
                }}
              >
                <GroupIcon sx={{ fontSize: 40, color: "#94a3b8" }} />
              </Box>
              <Typography variant="h6" sx={{ color: "#64748b", mb: 1 }}>
                No Players Available
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Captain & Vice-Captain / Other Players are not listed in this
                team yet.
              </Typography>
            </CardContent>
          </Card>
        )}
      </CardLayout>
    </Box>
  );
};

export default TeamsManagerViewBot;
