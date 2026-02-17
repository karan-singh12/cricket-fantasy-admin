import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import languageService from "../../services/languageService";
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
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import { capitalize } from "../../utils/helpers";

const View = () => {
  const { id } = useParams();
  const [languageview, setlanguageview] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await languageService.getOnebyid({ id });
        setlanguageview(response.data.data);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchData();
  }, [id]);

  

  const handleEdit = () => {
    navigate(`/language/edit/${id}`);
  };

  const handleBack = () => {
    navigate("/language");
  };

  return (
    <div>
      <Box sx={{ p: 3 }}>
        <Helmet>
          <title>View language</title>
        </Helmet>
        <CardLayout>
          <Card
            sx={{
              borderRadius: 3,
              backgroundColor: "#fdfcff",
              boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.04)",
              px: 3,
              py: 2,
            }}
          >
            <CardHeader
              title="View Language"
              titleTypographyProps={{
                sx: { fontWeight: 600, fontSize: "1.25rem", color: "#2f2f4f" },
              }}
              action={
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    sx={{
                      borderColor: "#bb86fc",
                      color: "#7c4dff",
                      boxShadow: "0 0 0 2px #f3e8ff",
                      "&:hover": {
                        backgroundColor: "#f3e8ff",
                      },
                    }}
                    onClick={() => navigate("/language")}
                  >
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    sx={{
                      background: "linear-gradient(90deg, #7c4dff, #a95eff)",
                      color: "#fff",
                      boxShadow: "0 4px 12px rgba(124, 77, 255, 0.3)",
                      "&:hover": {
                        background: "#7c4dff",
                      },
                    }}
                    onClick={handleEdit}
                  >
                    Edit
                  </Button>
                </Stack>
              }
            />
            <Divider sx={{ my: 2 }} />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item md={4}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Language Type
                  </Typography>
                  <Typography variant="subtitle1">
                    {capitalize(languageview?.language_type || "NA")}
                  </Typography>
                </Grid>

                <Grid item md={4}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Language Name
                  </Typography>
                  <Typography variant="subtitle1">
                    {languageview?.name || "NA"}
                  </Typography>
                </Grid>

                <Grid item md={4}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Status
                  </Typography>
                  <Chip
                    label={languageview?.status === 1 ? "Active" : "Inactive"}
                    sx={{
                      color:
                        languageview?.status === 1
                          ? "success.main"
                          : "error.main",
                      borderColor:
                        languageview?.status === 1
                          ? "success.main"
                          : "error.main",
                      backgroundColor: "transparent",
                      fontWeight: 500,
                      px: 2,
                      py: 0.5,
                      fontSize: "0.875rem",
                    }}
                    variant="outlined"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </CardLayout>
      </Box>
    </div>
  );
};

export default View;
