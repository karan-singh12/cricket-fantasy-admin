import React, { useCallback, useRef } from "react";
import {
  Grid,
  CardHeader,
  CardContent,
  Box,
  TextField,
  CircularProgress,
  Avatar,
  Button,
  Select,
  MenuItem,
  FormHelperText,
  Typography,
  Modal,
  IconButton,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Loader } from "../../components/CustomLoader";
import { bannerServices } from "../../services/bannerService";
import errorHandler from "../../utils/errorHandler";
import { capitalize } from "../../utils/helpers";
import { IMAGE_BASE } from "../../utils/constants";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import moment from "moment";
import tournamentsService from "../../services/tournaments";

const ViewBanner = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [tournaments, setTournaments] = useState([]);
  const [tournamentname, setTournamanename] = useState("");
  const [ImagePreview, setImagePreview] = useState("");
  const [openModal, setOpenModal] = useState(false);

  const [loading, setLoading] = useState(true);

  const userData = async () => {
    const payload = {
      pageSize: 1000,
    };
    try {
      setLoading(true);
      const [bannerRes, tournamentsRes] = await Promise.all([
        bannerServices.getById({ id }),
        tournamentsService.getAll(payload),
      ]);
      setData(bannerRes.data.data);
      setTournaments(tournamentsRes.data.data.result);
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    userData();
  }, []);
  useEffect(() => {
    if (data?.tournament_id && tournaments.length > 0) {
      const tournament = tournaments.find((t) => t.id === data.tournament_id);
      setTournamanename(tournament?.name || "");
    }
  }, [data, tournaments]);

  useEffect(() => {
    const loadImage = async () => {
      try {
        if (!data?.image_url) return; // no image path in data

        const response = await fetch(`${IMAGE_BASE}${data.image_url}`);
        if (!response.ok) return; // image doesn't exist on server

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setImagePreview(url);
      } catch (err) {
        console.error("Failed to load image", err);
      }
    };

    loadImage();
  }, [data]);


  return (
    <div>
      <>
        <Box>
          <Helmet>
            <title>Banner Details</title>
          </Helmet>
          <CardLayout>
            <CardHeader title="Banner Details" />
            {loading ? (
              <>
                <CircularProgress
                  style={{
                    display: "block",
                    margin: "auto auto",
                    cursor: "pointer",
                    // backgroundColor: "red",
                  }}
                  size={24}
                />
              </>
            ) : (
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    {ImagePreview && (
                      <>
                        <Typography align="center" variant="subtitle2" mb={2}>
                          Banner Image
                        </Typography>

                        <Box display="flex" justifyContent="center">
                          <Box
                            sx={{
                              width: '100%',
                              maxWidth: 500,
                              minHeight: 400,
                              maxHeight: 400,
                              border: '2px solid #e0e0e0',
                              borderRadius: 2,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              backgroundColor: '#fafafa',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                borderColor: '#1976d2',
                                backgroundColor: '#f5f5f5',
                                transform: 'scale(1.01)',
                              },
                              overflow: 'hidden',
                              position: 'relative',
                              padding: 2
                            }}
                            onClick={() => setOpenModal(true)}
                          >
                            <Box
                              component="img"
                              src={ImagePreview}
                              alt="Banner Image"
                              sx={{
                                maxWidth: '100%',
                                maxHeight: '100%',
                                width: 'auto',
                                height: 'auto',
                                objectFit: 'contain',
                                borderRadius: 1,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                transition: 'transform 0.2s ease',
                                '&:hover': {
                                  transform: 'scale(1.02)',
                                }
                              }}
                            />
                          </Box>
                        </Box>
                      </>
                    )}
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Name"
                      required
                      name="name"
                      value={data?.name}
                      InputProps={{
                        disabled: true,
                      }}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Tournament"
                      value={tournamentname}
                      InputProps={{
                        disabled: true,
                      }}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      // type="date"
                      label="Start Date"
                      name="start date"
                      value={moment(data?.start_date).format("YYYY-MM-DD")}
                      InputProps={{
                        disabled: true,
                      }}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      // type="date"
                      label="End Date"
                      name="end date"
                      value={moment(data?.end_date).format("YYYY-MM-DD")}
                      InputProps={{
                        disabled: true,
                      }}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Description"
                      name="description"
                      InputProps={{
                        disabled: true,
                      }}
                      InputLabelProps={{ shrink: true }}
                      value={data?.description}
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      InputProps={{
                        disabled: true,
                      }}
                      InputLabelProps={{ shrink: true }}
                      label="Status"
                      name="status"
                      value={data?.status === 1 ? "Active" : "Inactive"}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            )}
          </CardLayout>
        </Box>

        {/* Full Size Image Modal */}
        <Modal
          open={openModal}
          onClose={() => setOpenModal(false)}
          aria-labelledby="full-image-modal"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2
          }}
        >
          <Box
            sx={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              bgcolor: 'background.paper',
              borderRadius: 2,
              boxShadow: 24,
              overflow: 'hidden'
            }}
          >
            <IconButton
              onClick={() => setOpenModal(false)}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                bgcolor: 'rgba(0,0,0,0.5)',
                color: 'white',
                '&:hover': {
                  bgcolor: 'rgba(0,0,0,0.7)',
                },
                zIndex: 1
              }}
            >
              ✕
            </IconButton>
            <Box
              component="img"
              src={ImagePreview}
              alt="Banner Full Size"
              sx={{
                width: '100%',
                height: 'auto',
                maxHeight: '85vh',
                objectFit: 'contain',
                display: 'block'
              }}
            />
          </Box>
        </Modal>
      </>
    </div>
  );
};

export default ViewBanner;
