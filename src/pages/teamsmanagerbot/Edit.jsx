import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  Avatar,
  IconButton,
  Grid,
  Chip,
  Paper,
  Divider,
  Stack,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import SportsBaseballIcon from "@mui/icons-material/SportsBaseball";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import SportsIcon from "@mui/icons-material/Sports";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import contestmanagerapi from "../../services/contestmanager";
import botuserService from "../../services/botusersService";
import { toast } from "react-toastify";
import errorHandler from "../../utils/errorHandler";
import apiAuth from "../../services/authServiceLogin";

const TeamsManagerEditBot = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [players, setPlayers] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [creditsUsed, setCreditsUsed] = useState(0);
  const [teamData, setTeamData] = useState(null);
  const [matchPlayers, setMatchPlayers] = useState([]);
  const [data, setData] = useState([]);

  const settingData = async () => {
    try {
      setLoading(true);
      const response = await apiAuth.getSetting();
      setData(response.data.data);
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    settingData();
  }, []);

  const CREDIT_LIMIT = data?.credit_limit;

  const roleConfig = {
    Batsman: {
      icon: <SportsBaseballIcon />,
      color: "#4CAF50",
      bgColor: "#E8F5E8",
    },
    Bowler: {
      icon: <SportsCricketIcon />,
      color: "#2196F3",
      bgColor: "#E3F2FD",
    },
    Allrounder: { icon: <SportsIcon />, color: "#FF9800", bgColor: "#FFF3E0" },
    Wicketkeeper: {
      icon: <SportsIcon />,
      color: "#9C27B0",
      bgColor: "#F3E5F5",
    },
    "Middle Order Batter": {
      icon: <SportsIcon />,
      color: "#9C27B0",
      bgColor: "#F3E5F5",
    },
    "Batting Allrounder": {
      icon: <SportsIcon />,
      color: "#FF9800",
      bgColor: "#FFF3E0",
    },
  };

  // Fetch team data and match players
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch team data
        const teamRes = await botuserService.getfteambyid(id);
        const teamData = teamRes?.data?.data;
        setTeamData(teamData);

        // Fetch match players
        const playersRes = await contestmanagerapi.getMatchPlayers(
          teamData.match_id
        );
        if (playersRes.data.status && playersRes.data.data.teams) {
          setPlayers(playersRes.data.data.teams);

          // Flatten match players
          const allMatchPlayers = Object.values(
            playersRes.data.data.teams
          ).flat();
          setMatchPlayers(allMatchPlayers);

          // Preselect existing team players
          const preSelectedPlayers = teamData.players
            .map((teamPlayer) => {
              const matchPlayer = allMatchPlayers.find(
                (mp) => String(mp.id) === String(teamPlayer.player_id) // <-- use mp.id here
              );
              if (matchPlayer) {
                return {
                  ...matchPlayer,
                  is_captain: teamPlayer.is_captain || false,
                  is_vice_captain: teamPlayer.is_vice_captain || false,
                  substitute: teamPlayer.substitute || false,
                };
              }
              return null;
            })
            .filter(Boolean);

          setSelectedPlayers(preSelectedPlayers);

          const totalCredits = preSelectedPlayers.reduce(
            (sum, p) => sum + parseFloat(p.credits || 0),
            0
          );
          setCreditsUsed(totalCredits);
        }
      } catch (err) {
        errorHandler(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const isPlayerSelected = (player) =>
    selectedPlayers.some(
      (p) => String(p.player_id) === String(player.player_id)
    );

  const getSelectedPlayer = (player) =>
    selectedPlayers.find(
      (p) => String(p.player_id) === String(player.player_id)
    );

  const handleSelectPlayer = (player) => {
    const isSelected = isPlayerSelected(player);
    if (isSelected) {
      setSelectedPlayers(
        selectedPlayers.filter(
          (p) => String(p.player_id) !== String(player.player_id)
        )
      );
      setCreditsUsed((prev) => prev - parseFloat(player.credits || 0));
    } else {
      if (creditsUsed + parseFloat(player.credits || 0) <= CREDIT_LIMIT) {
        if (selectedPlayers.length < 11) {
          setSelectedPlayers([
            ...selectedPlayers,
            {
              ...player,
              is_captain: false,
              is_vice_captain: false,
              substitute: false,
            },
          ]);
          setCreditsUsed((prev) => prev + parseFloat(player.credits || 0));
        } else {
          toast.error("Maximum 11 players allowed!", {
            toastId: "max-players",
          });
        }
      } else {
        toast.error("Credit limit exceeded!", { toastId: "credit-limit" });
      }
    }
  };

  const handleSelectCaptain = (playerId) => {
    setSelectedPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        is_captain: String(p.player_id) === String(playerId),
        is_vice_captain:
          String(p.player_id) === String(playerId) ? false : p.is_vice_captain,
      }))
    );
  };

  const handleSelectViceCaptain = (playerId) => {
    setSelectedPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        is_vice_captain: String(p.player_id) === String(playerId),
        is_captain:
          String(p.player_id) === String(playerId) ? false : p.is_captain,
      }))
    );
  };

  const getPlayersByRole = () => {
    const playersByRole = {};
    Object.keys(players).forEach((teamName) => {
      players[teamName].forEach((player) => {
        if (!playersByRole[player.role]) playersByRole[player.role] = [];
        playersByRole[player.role].push({ ...player, teamName });
      });
    });
    Object.keys(playersByRole).forEach((role) => {
      playersByRole[role].sort(
        (a, b) => parseFloat(b.credits) - parseFloat(a.credits)
      );
    });
    return playersByRole;
  };

  const playersByRole = getPlayersByRole();
  const roles = Object.keys(playersByRole);
  const getSelectedCountByRole = (role) =>
    selectedPlayers.filter((player) => player.role === role).length;

  const handleUpdateTeam = async () => {
    try {
      if (selectedPlayers.length !== 11) {
        alert("Please select exactly 11 players.");
        return;
      }

      const captainCount = selectedPlayers.filter((p) => p.is_captain).length;
      const viceCaptainCount = selectedPlayers.filter(
        (p) => p.is_vice_captain
      ).length;

      if (captainCount !== 1 || viceCaptainCount !== 1) {
        alert("Please select exactly one Captain and one Vice-Captain.");
        return;
      }

      const playersPayload = selectedPlayers.map((p) => ({
        player_id: Number(p.player_id),
        role: p.role,
        is_captain: Boolean(p.is_captain),
        is_vice_captain: Boolean(p.is_vice_captain),
        substitute: Boolean(p.substitute),
      }));
      

      const updateResponse = await botuserService.editFantasyTeam({
        fantasy_team_id: parseInt(id),
        players: playersPayload,
        user_id: teamData.user_id,
      });

      if (!updateResponse.data.status) {
        alert(`Error updating team: ${updateResponse.data.message}`);
        return;
      }

      toast.success("Team updated successfully!");
      navigate(`/teamsmanagerbot/view/${id}`);
    } catch (error) {
      console.error("Error updating team:", error);
      alert("Error updating team. Check console.");
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: "100%", margin: "0 auto", p: 2 }}>
      {/* Header */}
      <Card
        sx={{
          mb: 3,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton
              onClick={() => navigate(`/teamsmanagerbot/view/${id}`)}
              sx={{ color: "white" }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Box>
              <Typography variant="h4" fontWeight="bold">
                Edit Fantasy Team
              </Typography>
              <Typography
                variant="h6"
                sx={{ color: "rgba(255,255,255,0.8)", mt: 1 }}
              >
                {teamData?.fantasy_team_name} - {teamData?.user_name}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Credits Summary */}
      <Card
        sx={{
          mb: 3,
          bgcolor: creditsUsed > CREDIT_LIMIT * 0.8 ? "#ffebee" : "#e8f5e8",
        }}
      >
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
              Credits Left: {(CREDIT_LIMIT - creditsUsed).toFixed(1)}/
              {CREDIT_LIMIT}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {roles.map((role) => (
                <Chip
                  key={role}
                  label={`${role}: ${getSelectedCountByRole(role)}`}
                  size="small"
                  sx={{
                    bgcolor: roleConfig[role]?.bgColor,
                    color: roleConfig[role]?.color,
                  }}
                />
              ))}
            </Box>
            <Typography variant="body1">
              Selected Players: {selectedPlayers.length}/11
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Players by Role */}
      {players && Object.keys(players).length > 0 && (
        <Box>
          <Grid container spacing={3}>
            {roles.map((role) => (
              <Grid item xs={12} md={6} lg={4} key={role}>
                <Paper
                  elevation={3}
                  sx={{
                    p: 2,
                    height: "600px",
                    overflowY: "auto",
                    border: `2px solid ${roleConfig[role]?.color || "#ddd"}`,
                    borderRadius: 2,
                  }}
                >
                  {/* Role Header */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 2,
                      p: 1,
                      bgcolor: roleConfig[role]?.bgColor || "#f5f5f5",
                      borderRadius: 1,
                    }}
                  >
                    <Box sx={{ color: roleConfig[role]?.color }}>
                      {roleConfig[role]?.icon}
                    </Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: "bold",
                        color: roleConfig[role]?.color,
                      }}
                    >
                      {role}s ({playersByRole[role].length})
                    </Typography>
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    {playersByRole[role].map((player) => (
                      <Card
                        key={player.player_id}
                        variant="outlined"
                        sx={{
                          border: isPlayerSelected(player)
                            ? `3px solid ${
                                roleConfig[player.role]?.color || "#666"
                              }`
                            : `2px solid ${
                                roleConfig[player.role]?.color || "#ccc"
                              }`,
                          borderRadius: 2,
                          cursor: "pointer",
                          "&:hover": {
                            boxShadow: 3,
                            transform: "translateY(-2px)",
                          },
                          bgcolor: isPlayerSelected(player)
                            ? roleConfig[player.role]?.bgColor
                            : "white",
                        }}
                      >
                        <CardContent sx={{ p: 2 }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <Avatar
                              src={player.imagePath || player.image_path}
                              alt={player.name || player.player_name}
                              sx={{
                                width: 50,
                                height: 50,
                                border: `2px solid ${roleConfig[role]?.color}`,
                              }}
                            />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="subtitle2"
                                sx={{ fontWeight: "bold", fontSize: "0.9rem" }}
                                noWrap
                              >
                                {player.name || player.player_name}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {player.teamName || player.player_team_name} •{" "}
                                {player.team_short_name ||
                                  player.player_team_short_name}
                              </Typography>
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  mt: 0.5,
                                }}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: "bold",
                                    color: roleConfig[role]?.color,
                                  }}
                                >
                                  {player.credits} CR
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  {player.points} pts
                                </Typography>
                              </Box>
                              {player.selectedByPercentage && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  Selected by {player.selectedByPercentage}%
                                </Typography>
                              )}

                              {/* Captain / Vice-Captain Buttons */}
                              {isPlayerSelected(player) && (
                                <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                                  <Button
                                    size="small"
                                    variant="contained"
                                    sx={{
                                      backgroundColor: getSelectedPlayer(player)
                                        ?.is_captain
                                        ? "#1976d2"
                                        : "#e0e0e0",
                                      color: getSelectedPlayer(player)
                                        ?.is_captain
                                        ? "white"
                                        : "black",
                                      "&:hover": {
                                        backgroundColor: getSelectedPlayer(
                                          player
                                        )?.is_captain
                                          ? "#115293"
                                          : "#d5d5d5",
                                      },
                                      minWidth: "40px",
                                    }}
                                    onClick={() =>
                                      handleSelectCaptain(player.player_id)
                                    }
                                  >
                                    C
                                  </Button>

                                  <Button
                                    size="small"
                                    variant="contained"
                                    sx={{
                                      backgroundColor: getSelectedPlayer(player)
                                        ?.is_vice_captain
                                        ? "#333333"
                                        : "#e0e0e0",
                                      color: getSelectedPlayer(player)
                                        ?.is_vice_captain
                                        ? "white"
                                        : "black",
                                      "&:hover": {
                                        backgroundColor: getSelectedPlayer(
                                          player
                                        )?.is_vice_captain
                                          ? "#111111"
                                          : "#d5d5d5",
                                      },
                                      minWidth: "40px",
                                    }}
                                    onClick={() =>
                                      handleSelectViceCaptain(player.player_id)
                                    }
                                  >
                                    VC
                                  </Button>
                                </Box>
                              )}
                            </Box>
                            <IconButton
                              color={
                                isPlayerSelected(player) ? "error" : "success"
                              }
                              sx={{
                                bgcolor: isPlayerSelected(player)
                                  ? "#ffebee"
                                  : "#e8f5e8",
                                "&:hover": {
                                  bgcolor: isPlayerSelected(player)
                                    ? "#ffcdd2"
                                    : "#c8e6c8",
                                },
                              }}
                              onClick={() => handleSelectPlayer(player)}
                            >
                              {isPlayerSelected(player) ? (
                                <RemoveIcon />
                              ) : (
                                <AddIcon />
                              )}
                            </IconButton>
                          </Box>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 4, textAlign: "center" }}>
            <Button
              variant="contained"
              size="large"
              sx={{
                background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
                px: 6,
                py: 1.5,
                fontSize: "1.1rem",
                fontWeight: "bold",
              }}
              onClick={handleUpdateTeam}
              disabled={selectedPlayers.length !== 11}
            >
              Update Team ({selectedPlayers.length}/11 Players)
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default TeamsManagerEditBot;
