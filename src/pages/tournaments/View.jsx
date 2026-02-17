import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import tournamentsTeamsService from "../../services/tournamentsTeams";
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
  Container,
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import { capitalize } from "../../utils/helpers";
import { ImageCell } from "../../components/FetchImage";
import { IMAGE_BASE } from "../../utils/constants";
import { 
  SportsSoccer, 
  Flag, 
  Edit as EditIcon, 
  ArrowBack as ArrowBackIcon 
} from "@mui/icons-material";

const TournamentView = () => {
  const { id } = useParams();
  const [singleTeam, setsingleTeam] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await tournamentsTeamsService.getOneTeam({ id });
        setsingleTeam(response.data.data);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }, [id]);

  return (
    <div>
      <Box sx={{ p: 3, backgroundColor: "white" , borderRadius: 2 }}>
        <Helmet>
          <title>View Team Details</title>
        </Helmet>
        
        <Container maxWidth="lg">
          {/* Header Section */}
          <Box sx={{ mb: 4 }}>
            <Typography 
              variant="h4" 
              sx={{ 
                fontWeight: 700, 
                color: "#1e293b", 
                mb: 1,
                display: "flex",
                alignItems: "center",
                gap: 2
              }}
            >
              <SportsSoccer sx={{ color: "#d97706", fontSize: "2rem" }} />
              Team Details
            </Typography>
          </Box>

          {/* Main Content Card */}
          <Card
            sx={{
              borderRadius: 4,
              // backgroundColor: "#ffffff",
              boxShadow: "0px 10px 40px rgba(0, 0, 0, 0.08)",
              overflow: "hidden",
              border: "1px solid #e2e8f0",
            }}
          >
            {/* Card Header with Actions */}
            <Box
              sx={{
                background: "linear-gradient(135deg, #d97706 0%, #b45309 100%)",
                color: "white",
                p: 3,
              }}
            >
              <Stack 
                direction="row" 
                justifyContent="space-between" 
                alignItems="center"
                flexWrap="wrap"
                gap={2}
              >
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {singleTeam?.name ? capitalize(singleTeam.name) : "Team Information"}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Tournament Team Management
                  </Typography>
                </Box>
                
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="outlined"
                    startIcon={<ArrowBackIcon />}
                    sx={{
                      borderColor: "rgba(255,255,255,0.3)",
                      color: "white",
                      "&:hover": {
                        backgroundColor: "rgba(255,255,255,0.1)",
                        borderColor: "rgba(255,255,255,0.5)",
                      },
                    }}
                    onClick={() => navigate(-1)}
                  >
                    Back
                  </Button>
                  {/* <Button
                    variant="contained"
                    startIcon={<EditIcon />}
                    sx={{
                      background: "rgba(255,255,255,0.2)",
                      color: "white",
                      backdropFilter: "blur(10px)",
                      "&:hover": {
                        background: "rgba(255,255,255,0.3)",
                      },
                    }}
                    onClick={() => navigate(`/tournaments/edit/${id}`)}
                  >
                    Edit Team
                  </Button> */}
                </Stack>
              </Stack>
            </Box>

            <CardContent sx={{ p: 4 }}>
              <Grid container spacing={4}>
                {/* Team Image Section */}
                <Grid item xs={12} md={4}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      textAlign: "center",
                      backgroundColor: "#fefefe",
                      borderRadius: 3,
                      border: "2px dashed #d1d5db",
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 2, color: "#475569" }}>
                      Team Logo
                    </Typography>
                    {singleTeam?.logo_url ? (
                      <Avatar
                        src={`${singleTeam.logo_url}`}
                        alt={`${singleTeam.name} Logo`}
                        sx={{
                          width: 120,
                          height: 120,
                          mx: "auto",
                          mb: 2,
                          border: "4px solid #ffffff",
                          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
                        }}
                      />
                    ) : (
                      <Avatar
                        sx={{
                          width: 120,
                          height: 120,
                          mx: "auto",
                          mb: 2,
                          backgroundColor: "#e2e8f0",
                          fontSize: "3rem",
                        }}
                      >
                        <SportsSoccer />
                      </Avatar>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {singleTeam?.logo_url ? "Team logo displayed" : "No team logo available"}
                    </Typography>
                  </Paper>
                </Grid>

                {/* Team Information Section */}
                <Grid item xs={12} md={8}>
                  <Grid container spacing={3}>
                    {/* Team Name */}
                    <Grid item xs={12} md={6}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3,
                          backgroundColor: "#fefefe",
                          borderRadius: 2,
                          border: "1px solid #f1f5f9",
                        }}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                          sx={{ 
                            fontWeight: 500, 
                            fontSize: "0.875rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}
                        >
                          Team Name
                        </Typography>
                        <Typography 
                          variant="h6" 
                          sx={{ 
                            fontWeight: 600, 
                            color: "#1e293b",
                            display: "flex",
                            alignItems: "center",
                            gap: 1
                          }}
                        >
                          {singleTeam?.name ? capitalize(singleTeam.name) : "-"}
                        </Typography>
                      </Paper>
                    </Grid>

                    {/* Short Name */}
                    <Grid item xs={12} md={6}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3,
                          backgroundColor: "#fefefe",
                          borderRadius: 2,
                          border: "1px solid #f1f5f9",
                        }}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                          sx={{ 
                            fontWeight: 500, 
                            fontSize: "0.875rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}
                        >
                          Short Name
                        </Typography>
                                                 <Chip
                           label={singleTeam?.short_name || "NA"}
                           sx={{
                             backgroundColor: "#d97706",
                             color: "white",
                             fontWeight: 600,
                             fontSize: "1rem",
                             height: "32px",
                           }}
                         />
                      </Paper>
                    </Grid>

                    {/* Country Information */}
                    <Grid item xs={12}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3,
                          backgroundColor: "#fefefe",
                          borderRadius: 2,
                          border: "1px solid #f1f5f9",
                        }}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                          sx={{ 
                            fontWeight: 500, 
                            fontSize: "0.875rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                            mb: 2
                          }}
                        >
                          Country
                        </Typography>
                        <Stack direction="row" spacing={2} alignItems="center">
                          {singleTeam?.country_image ? (
                            <Avatar
                              src={`${IMAGE_BASE}public/${singleTeam.country_image}`}
                              alt={`${singleTeam.country_name} Flag`}
                              sx={{
                                width: 40,
                                height: 30,
                                borderRadius: "4px",
                                border: "1px solid #e2e8f0",
                              }}
                            />
                          ) : (
                            <Avatar
                              sx={{
                                width: 40,
                                height: 30,
                                backgroundColor: "#e2e8f0",
                                borderRadius: "4px",
                              }}
                            >
                              <Flag sx={{ fontSize: "1.2rem", color: "#64748b" }} />
                            </Avatar>
                          )}
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: "#1e293b" }}>
                              {singleTeam?.country_name || "NA"}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Team's country of origin
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>
                    </Grid>

                     {/* <Grid item xs={12}>
                       <Paper
                         elevation={0}
                         sx={{
                           p: 3,
                           backgroundColor: "#fefefe",
                           borderRadius: 2,
                           border: "1px solid #e5e7eb",
                           textAlign: "center",
                         }}
                       >
                        <Typography variant="body2" color="text.secondary">
                          More team details can be added here as they become available
                        </Typography>
                      </Paper>
                    </Grid> */}
                  </Grid>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </div>
  );
};

export default TournamentView;
