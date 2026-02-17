import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  OutlinedInput,
  CircularProgress,
  Typography,
  Avatar,
  IconButton,
  Grid,
  Chip,
  Paper,
  Divider,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import SportsBaseballIcon from "@mui/icons-material/SportsBaseball";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import SportsIcon from "@mui/icons-material/Sports";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import contestmanagerapi from "../../services/contestmanager";
import botuserService from "../../services/botusersService";
import { toast } from "react-toastify";
import apiAuth from "../../services/authServiceLogin";
import errorHandler from "../../utils/errorHandler";

const BotList = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams(); // contest ID
  const [bots, setBots] = useState([]);
  const { matchId, contestId } = location.state || {};
  const [selectedBot, setSelectedBot] = useState("");
  const [players, setPlayers] = useState({});
  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [creditsUsed, setCreditsUsed] = useState(0);
  const [data,setData] = useState([])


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

  // Role configuration with icons and colors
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
  };

  // Fetch bots and contest
  useEffect(() => {
    const fetchContest = async () => {
      try {
        const response = await contestmanagerapi.getAll({
          pageNumber: 1,
          pageSize: 100,
        });
        if (response.data.status) {
          const foundContest = response.data.data.result.find(
            (c) => c.id === parseInt(id)
          );
          setContest(foundContest || null);
        }
      } catch (error) {
        console.error("Error fetching contest:", error);
      }
    };

    const fetchBots = async () => {
      try {
        const res = await botuserService.getAll({
          pageNumber: 1,
          pageSize: 100,
        });

        if (res.data.status && res.data.data?.result) {
          const activeBots = res.data.data.result.filter(
            (bot) => bot.status === 1
          );
          setBots(activeBots);
        } else {
          setBots([]);
        }
      } catch (error) {
        console.error("Error fetching bot users:", error);
        setBots([]);
      }
    };

    fetchBots();
    fetchContest();
  }, [id]);

  const handleChange = (event) => setSelectedBot(event.target.value);

  const handleCreateTeam = async () => {
    if (!selectedBot || !contest) return;
    try {
      setLoading(true);
      const response = await contestmanagerapi.getMatchPlayers(
        contest.match_id
      );
      if (response.data.status && response.data.data.teams) {
        setPlayers(response.data.data.teams);
      } else setPlayers({});
    } catch (error) {
      console.error("Error fetching players:", error);
      setPlayers({});
    } finally {
      setLoading(false);
    }
  };

  const isPlayerSelected = (player) =>
    selectedPlayers.findIndex((p) => p.player_id === player.player_id) !== -1;

  const handleSelectPlayer = (player) => {
  const isSelected = isPlayerSelected(player);

  if (isSelected) {
    // Deselect player
    setSelectedPlayers(
      selectedPlayers.filter((p) => p.player_id !== player.player_id)
    );
    setCreditsUsed((prev) => prev - parseFloat(player.credits));
  } else {
    // Check if maximum players reached
    if (selectedPlayers.length >= 11) {
      toast.error("Maximum 11 players allowed!", { toastId: "max-players" });
      return;
    }

    // Check credit limit
    if (creditsUsed + parseFloat(player.credits) <= CREDIT_LIMIT) {
      setSelectedPlayers([
        ...selectedPlayers,
        {
          ...player,
          is_captain: false,
          is_vice_captain: false,
          is_substitute: false,
        },
      ]);
      setCreditsUsed((prev) => prev + parseFloat(player.credits));
    } else {
      toast.error("Credit limit exceeded!", { toastId: "credit-limit" });
    }
  }
};

  const handleSelectCaptain = (playerId) => {
    setSelectedPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        is_captain: p.player_id === playerId,
        is_vice_captain: p.player_id === playerId ? false : p.is_vice_captain, // Reset VC if same player
      }))
    );
  };

  const handleSelectViceCaptain = (playerId) => {
    setSelectedPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        is_vice_captain: p.player_id === playerId,
        is_captain: p.player_id === playerId ? false : p.is_captain, // Reset Captain if same player
      }))
    );
  };

  // Group players by role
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

  const handleFinalizeTeam = async () => {
    try {
      if (!selectedBot || selectedPlayers.length === 0) {
        alert("Select bot and players first!");
        return;
      }

      // Ensure exactly 1 captain and 1 vice-captain
      const captainCount = selectedPlayers.filter((p) => p.is_captain).length;
      const viceCaptainCount = selectedPlayers.filter(
        (p) => p.is_vice_captain
      ).length;

      if (captainCount !== 1 || viceCaptainCount !== 1) {
        alert("Please select exactly one Captain and one Vice-Captain.");
        return;
      }

      // 1️⃣ Create Fantasy Team
      const createResponse = await botuserService.createFantasyTeam({
        name: `Team-${selectedBot}`,
        userId: selectedBot,
        match_id: matchId,
        contest_id: contestId,
      });

      const teamId = createResponse.data.data.id;
      if (!teamId) {
        alert("Failed to create fantasy team.");
        return;
      }

      const playersPayload = selectedPlayers.map((p) => ({
        player_id: Number(p.player_id), // ✅ cast to number (backend expects integer)
        role: p.role,
        is_captain: Boolean(p.is_captain),
        is_vice_captain: Boolean(p.is_vice_captain),
        substitute: Boolean(p.substitute),
      }));

    

      // 3️⃣ Add players to fantasy team
      const addPlayersResponse = await botuserService.addPlayersToFantasyTeam({
        fantasy_team_id: teamId,
        players: playersPayload,
        userId: selectedBot,
      });
      if (!addPlayersResponse.data.status) {
        alert(`Error adding players: ${addPlayersResponse.data.message}`);
        return;
      }

      const joinResponse = await botuserService.joincontest({
        contest_id: contestId,
        fantasy_team_id: teamId,
        userId: selectedBot,
        isBot: true,
      });

      if (!joinResponse.data.status) {
        alert(`Error joining contest: ${joinResponse.data.message}`);
        return;
      }
      navigate("/contest");
    } catch (error) {
      console.error(error);
      alert("Error finalizing team. Check console.");
    }
  };
  const getSelectedPlayer = (player) => {
    return selectedPlayers.find((p) => p.player_id === player.player_id);
  };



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
        <CardHeader
          titleTypographyProps={{ variant: "h4", fontWeight: "bold" }}
          title="Fantasy Team Builder"
          subheader={
            <Typography
              variant="h6"
              sx={{ color: "rgba(255,255,255,0.8)", mt: 1 }}
            >
              Contest ID: {id} {contest && `- ${contest.name || "Match"}`}
            </Typography>
          }
        />
      </Card>

      {/* Bot Selection */}
      <Card sx={{ mb: 3, boxShadow: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <FormControl sx={{ minWidth: 300, flex: 1 }}>
              <InputLabel id="bot-select-label" shrink>
                Select Bot
              </InputLabel>
              <Select
                labelId="bot-select-label"
                value={selectedBot}
                onChange={handleChange}
                input={<OutlinedInput label="Select Bot" notched />}
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Choose a bot
                </MenuItem>
                {bots.map((bot) => (
                  <MenuItem key={bot.id} value={bot.id}>
                    {bot.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              size="large"
              variant="contained"
              sx={{
                background: "linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)",
                px: 4,
                py: 1.5,
                fontWeight: "bold",
              }}
              onClick={handleCreateTeam}
              disabled={!selectedBot || !contest || loading}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Load Players"
              )}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Credits Summary */}
      {players && Object.keys(players).length > 0 && (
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
                Credits Left: {Math.floor(CREDIT_LIMIT - creditsUsed)}/{Math.floor(CREDIT_LIMIT)}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {roles.map((role) => (
                  <Chip
                    key={role}
                    label={`${role}: ${getSelectedCountByRole(role)}`}
                    size="small"
                    sx={{
                      bgcolor: roleConfig[role]?.bgColor || "#f5f5f5",
                      color: roleConfig[role]?.color || "#666",
                    }}
                  />
                ))}
              </Box>
              <Typography variant="body1">
                Selected Players: {selectedPlayers.length}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}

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

                  {/* Players List */}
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
                              src={player.imagePath}
                              alt={player.name}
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
                                {player.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {player.teamName} • {player.team_short_name}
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
                              {/* Captain / Vice-Captain Buttons */}
                              {/* Captain / Vice-Captain Buttons */}
                              {isPlayerSelected(player) && (
                                <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                                  {/* Captain Button - Always visible */}
                                  <Button
                                    size="small"
                                    variant="contained"
                                    sx={{
                                      backgroundColor: getSelectedPlayer(player)
                                        ?.is_captain
                                        ? "#1976d2" // Blue when selected as captain
                                        : "#e0e0e0", // Gray when not selected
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

                                  {/* Vice-Captain Button - Always visible */}
                                  <Button
                                    size="small"
                                    variant="contained"
                                    sx={{
                                      backgroundColor: getSelectedPlayer(player)
                                        ?.is_vice_captain
                                        ? "#333333" // Black when selected as vice-captain
                                        : "#e0e0e0", // Gray when not selected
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

          {/* Finalize Team */}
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
              onClick={handleFinalizeTeam}
              disabled={selectedPlayers.length === 0}
            >
              Finalize Team ({selectedPlayers.length} Players)
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default BotList;
