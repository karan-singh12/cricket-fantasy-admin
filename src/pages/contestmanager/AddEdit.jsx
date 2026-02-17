import {
  Box,
  Button,
  CardContent,
  CardHeader,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Paper,
  Divider,
  Chip,
  Alert,
  Stack,
  Autocomplete,
} from "@mui/material";
import React, { useState, useEffect, useMemo } from "react";
import { VariableSizeList } from "react-window";
import AddIcon from "@mui/icons-material/Add";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import { Form, FormikProvider, useFormik } from "formik";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import { useNavigate, useParams } from "react-router-dom";
import contestmanagerapi from "../../services/contestmanager";
import matchapi from "../../services/matchService";
import { toast } from "react-toastify";
import errorHandler from "../../utils/errorHandler";
import CustomLoader from "../../components/CustomLoader";
import { conestmanagerSchema } from "../../utils/Schema";
import { GridDeleteIcon } from "@mui/x-data-grid";
import tournamentsService from "../../services/tournaments";

const LISTBOX_PADDING = 8; // px

function renderRow(props) {
  const { data, index, style } = props;
  return React.cloneElement(data[index], {
    style: {
      ...style,
      top: style.top + LISTBOX_PADDING,
    },
  });
}

const OuterElementContext = React.createContext({});

const OuterElementType = React.forwardRef((props, ref) => {
  const outerProps = React.useContext(OuterElementContext);
  return <div ref={ref} {...props} {...outerProps} />;
});

function useResetCache(data) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (ref.current != null) {
      ref.current.resetAfterIndex(0, true);
    }
  }, [data]);
  return ref;
}

const ListboxComponent = React.forwardRef(function ListboxComponent(
  props,
  ref
) {
  const { children, ...other } = props;
  const itemData = React.Children.toArray(children);
  const itemCount = itemData.length;
  const itemSize = 48;

  const getChildSize = () => {
    return itemSize;
  };

  const getHeight = () => {
    if (itemCount > 8) {
      return 8 * itemSize;
    }
    return itemData.map(getChildSize).reduce((a, b) => a + b, 0);
  };

  const gridRef = useResetCache(itemCount);

  return (
    <div ref={ref}>
      <OuterElementContext.Provider value={other}>
        <VariableSizeList
          itemData={itemData}
          height={getHeight() + 2 * LISTBOX_PADDING}
          width="100%"
          ref={gridRef}
          outerElementType={OuterElementType}
          innerElementType="ul"
          itemSize={(index) => getChildSize(itemData[index])}
          overscanCount={5}
          itemCount={itemCount}
        >
          {renderRow}
        </VariableSizeList>
      </OuterElementContext.Provider>
    </div>
  );
});

const AddEditContestManager = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [selectedTournament, setSelectedTournament] = useState("");
  const [matchesFetched, setMatchesFetched] = useState(false);
  const [isLoadingMatches, setIsLoadingMatches] = useState(true);
  const [isLoadingTournaments, setIsLoadingTournaments] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const tournamentMenuItems = useMemo(() => {
    return tournaments.map((tournament) => (
      <MenuItem
        key={tournament.id}
        value={tournament.id}
        sx={{
          whiteSpace: "normal",
          py: 1.5,
          minHeight: "auto",
        }}
      >
        {tournament.name}
      </MenuItem>
    ));
  }, [tournaments]);

  const matchMenuItems = useMemo(() => {
    const filteredMatches = selectedTournament
      ? matches.filter(
          (match) =>
            match.tournament_id === selectedTournament && match.status === "NS"
        )
      : matches.filter((match) => match.status === "NS");

    return filteredMatches.map((match) => {
      const date = new Date(match?.start_time);
      const day = date.getDate().toString().padStart(2, "0");
      const month = date.toLocaleString("en-US", { month: "short" });
      const year = date.getFullYear();
      const time = date
        .toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .replace(/\s/g, "");

      const formattedDate = `${day} ${month} ${year} ${time}`;

      return (
        <MenuItem
          key={match.id}
          value={match.id}
          sx={{
            whiteSpace: "normal",
            py: 1.5,
            minHeight: "auto",
          }}
        >
          {match?.team1_name} vs {match?.team2_name} - {formattedDate} -{" "}
          {match?.status}
        </MenuItem>
      );
    });
  }, [matches, selectedTournament]);

  const formik = useFormik({
    initialValues: {
      match_id: "",
      tournament_id: "",
      name: "",
      entry_fee: 0,
      start_time: null,
      end_time: null,
      total_spots: "",
      per_user_entry: "",
      total_prize_pool: 0,
      commission_percentage: 0,
      contest_type: "",
      winnings: [{ from: "", to: "", price: "" }],
    },
    validationSchema: conestmanagerSchema,
    onSubmit: async (values, { setSubmitting, validateForm, setTouched }) => {
      try {
        setTouched({
          ...Object.keys(values).reduce((acc, field) => {
            acc[field] = true;
            return acc;
          }, {}),
          winnings: values.winnings.map(() => ({
            from: true,
            to: true,
            price: true,
          })),
        });

        const errors = await validateForm();
        if (Object.keys(errors).length > 0) {
          toast.error("Please fix all validation errors before submitting");
       
          return;
        }

        if (!values.start_time || !values.end_time) {
          toast.error("Please select both start and end dates");
          return;
        }

        const entryFee = Number(values.entry_fee);
        const totalSpots = Number(values.total_spots);
        const commissionPercentage = Number(values.commission_percentage);

        // Filter out empty winnings entries
        const filteredWinnings = values.winnings.filter(
          (item) => item.from && item.to && item.price !== ""
        );

        const payload = {
          ...values,
          tournament_id: Number(values.tournament_id),
          match_id: Number(values.match_id),
          entry_fee: entryFee,
          total_spots: totalSpots,
          per_user_entry: Number(values.per_user_entry),
          total_prize_pool: Number(values.total_prize_pool),
          commission_percentage: entryFee === 0 ? 0 : commissionPercentage,
          winnings: filteredWinnings.map((item) => ({
            from: Number(item.from),
            to: Number(item.to),
            price: Number(item.price),
          })),
          start_time: values.start_time.toISOString(),
          end_time: values.end_time.toISOString(),
        };

  
        const res = id
          ? await contestmanagerapi.edit(payload)
          : await contestmanagerapi.add(payload);

        toast.success(res?.data?.message);
        navigate("/contest");
      } catch (error) {
        console.error(
          "Submission Error:",
          error.response?.data || error.message
        );
        errorHandler(error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const {
    values,
    errors,
    touched,
    handleSubmit,
    getFieldProps,
    setFieldValue,
    resetForm,
    handleChange,
  } = formik;

  const handleWinningsChange = (e, index, field) => {
    const value = e.target.value;
  
    setFieldValue(`winnings[${index}].${field}`, value);
  };

  // Auto-calculate total prize pool and commission handling
  useEffect(() => {
    const entryFee = Number(values.entry_fee);
    const totalSpots = Number(values.total_spots);
    const commissionPercentage = Number(values.commission_percentage || 0);

    if (totalSpots > 0) {
      if (entryFee === 0) {
        // Free contest - commission is 0, prize pool can be set manually
        setFieldValue("commission_percentage", 0);
      } else if (entryFee > 0) {
        // Paid contest - calculate prize pool based on commission
        const totalRevenue = entryFee * totalSpots;
        const commissionAmount = totalRevenue * (commissionPercentage / 100);
        const calculatedPrizePool = Math.round(totalRevenue - commissionAmount);

        setFieldValue("total_prize_pool", calculatedPrizePool);
      }
    } else {
      // Clear prize pool if total_spots is not set
      setFieldValue("total_prize_pool", 0);
    }
  }, [
    values.entry_fee,
    values.total_spots,
    values.commission_percentage,
    setFieldValue,
  ]);

  const fetchTournaments = async () => {
    const payload = {
      pageSize: 1000,
    };
    try {
      setIsLoadingTournaments(true);
      const res = await tournamentsService.getAll(payload);
      const tournamentsData = res?.data?.data?.result || [];
      const activeTournaments = tournamentsData.filter(
        (tournament) => tournament.status === true
      );
      setTournaments(activeTournaments);
    } catch (error) {
      errorHandler(error);
    } finally {
      setIsLoadingTournaments(false);
    }
  };

  const fetchMatches = async () => {
    try {
      setIsLoadingMatches(true);
      const res = await matchapi.getAll();
      const matchesData = res?.data?.data?.result || [];
      setMatches(matchesData);
      setMatchesFetched(true);
    } catch (error) {
      errorHandler(error);
    } finally {
      setIsLoadingMatches(false);
    }
  };

  // Load tournaments and matches data
  useEffect(() => {
    const loadData = async () => {
      if (!matchesFetched) {
        await fetchMatches();
      }
      await fetchTournaments();
      setIsDataLoaded(true);
    };

    loadData();
  }, [matchesFetched]);

  // Load contest data for editing - only after tournaments and matches are loaded
  useEffect(() => {
    const fetchContestData = async () => {
      if (!isDataLoaded || !id) return;

      try {
        const response = await contestmanagerapi.getById({ id });
        const resData = response?.data?.data;

     

        const matchDetails = matches.find(
          (match) => match.id === resData?.match_id
        );

        const transformedWinnings = resData?.winnings?.map((item) => ({
          from:
            Number(item.from) <= Number(resData.total_spots) &&
            Number(item.from) >= 1
              ? item.from
              : "",
          to:
            Number(item.to) <= Number(resData.total_spots) &&
            Number(item.to) >= Number(item.from)
              ? item.to
              : "",
          price: item.price,
        })) || [{ from: "", to: "", price: "" }];

        const tournamentId =
          matchDetails?.tournament_id || resData?.tournament_id || "";

        resetForm({
          values: {
            id: resData?.id,
            match_id: resData?.match_id || "",
            tournament_id: tournamentId,
            name: resData?.name || "",
            entry_fee:
              resData?.entry_fee !== null ? Number(resData.entry_fee) : 0,
            start_time: resData?.start_time
              ? new Date(resData.start_time)
              : null,
            end_time: resData?.end_time ? new Date(resData.end_time) : null,
            total_spots: resData?.total_spots || "",
            per_user_entry: resData?.per_user_entry || "",
            total_prize_pool: resData?.prize_pool || 0,
            contest_type: resData?.contest_type || "",
            commission_percentage: resData?.commission_percentage || 0,
            winnings: transformedWinnings,
          },
        });

        // Set the selected tournament to ensure match dropdown filters correctly
        setSelectedTournament(tournamentId);
        setData(resData);
      } catch (error) {
        errorHandler(error);
      }
    };

    fetchContestData();
  }, [id, isDataLoaded, matches, tournaments, resetForm]);

  // Initialize form for new contest
  useEffect(() => {
    if (!id && isDataLoaded) {
      resetForm({
        values: {
          match_id: "",
          tournament_id: "",
          name: "",
          entry_fee: 0,
          start_time: null,
          end_time: null,
          total_spots: "",
          per_user_entry: "",
          total_prize_pool: 0,
          commission_percentage: 0,
          contest_type: "",
          winnings: [{ from: "", to: "", price: "" }],
        },
      });
      setData(null);
    }
  }, [id, isDataLoaded, resetForm]);

  useEffect(() => {
    if (touched.name && errors.name) {
      setFieldValue("name", "");
    }
  }, [touched.name, errors.name, setFieldValue]);

  useEffect(() => {
    if (values.total_spots) {
      const totalSpots = Number(values.total_spots);
      const newWinnings = values.winnings.map((item) => {
        const from =
          Number(item.from) > totalSpots || Number(item.from) < 1
            ? ""
            : item.from;
        const to =
          Number(item.to) > totalSpots ||
          Number(item.to) < Number(item.from) ||
          Number(item.to) < 1
            ? ""
            : item.to;
        return { from, to, price: item.price };
      });
      setFieldValue(
        "winnings",
        newWinnings.length ? newWinnings : [{ from: "", to: "", price: "" }]
      );
    }
  }, [values.total_spots, setFieldValue]);

  useEffect(() => {
    console.log("Formik Values:", values);
    console.log("Formik Errors:", errors);
    console.log("Form isValid:", formik.isValid);
  }, [values, errors, formik.isValid]);

  // Calculate total distributed prize
  const totalDistributedPrize = useMemo(() => {
    return values.winnings
      .filter((item) => item.from && item.to && item.price !== "")
      .reduce((total, item) => {
        const from = Number(item.from);
        const to = Number(item.to);
        const price = Number(item.price);
        const count = to - from + 1;
        return total + price * count;
      }, 0);
  }, [values.winnings]);

  // Calculate remaining prize
  const remainingPrize = useMemo(() => {
    const totalPrizePool = Number(values.total_prize_pool) || 0;
    return totalPrizePool - totalDistributedPrize;
  }, [values.total_prize_pool, totalDistributedPrize]);

  // Check if prize distribution is valid
  const isPrizeDistributionValid = useMemo(() => {
    if (!values.total_spots || !values.total_prize_pool) return true;

    const totalPrizePool = Number(values.total_prize_pool);
    const entryFee = Number(values.entry_fee);

    // For both free and paid contests, ensure distributed prize doesn't exceed total prize pool
    const isPrizeValid = totalDistributedPrize <= totalPrizePool;

    return isPrizeValid;
  }, [
    values.total_spots,
    values.total_prize_pool,
    values.entry_fee,
    values.winnings,
    totalDistributedPrize,
  ]);

  return (
    <div>
      <Box>
        <Helmet>
          <title>{id ? "Edit " : "Add "}Contest</title>
        </Helmet>
        <CardLayout backLink={"/contest"}>
          <CardHeader
            title={`${id ? "Edit" : "Add"} Contest`}
            titleTypographyProps={{
              variant: "h4",
              fontWeight: 600,
              color: "primary.main",
            }}
          />
          <CardContent sx={{ p: 3 }}>
            {isLoadingMatches || isLoadingTournaments || !isDataLoaded ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="300px"
                width="100%"
              >
                <CustomLoader />
              </Box>
            ) : (
              <FormikProvider value={formik}>
                <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
                  <Stack spacing={4}>
                    {/* Basic Information Section */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{ mb: 3, color: "primary.main", fontWeight: 600 }}
                      >
                        Basic Information
                      </Typography>
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                          <Autocomplete
                            fullWidth
                            options={tournaments}
                            getOptionLabel={(option) => option.name || ""}
                            value={
                              tournaments.find(
                                (t) => t.id === values.tournament_id
                              ) || null
                            }
                            onChange={(event, newValue) => {
                              const tournamentId = newValue ? newValue.id : "";
                              setSelectedTournament(tournamentId);
                              setFieldValue("tournament_id", tournamentId);

                              // Clear match_id if tournament changes
                              if (isDataLoaded && data) {
                                const currentMatchTournament = matches.find(
                                  (match) => match.id === values.match_id
                                )?.tournament_id;
                                if (currentMatchTournament !== tournamentId) {
                                  setFieldValue("match_id", "");
                                }
                              } else {
                                setFieldValue("match_id", "");
                              }
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Tournament"
                                required
                                error={Boolean(
                                  touched.tournament_id && errors.tournament_id
                                )}
                                helperText={
                                  touched.tournament_id && errors.tournament_id
                                }
                                sx={{
                                  "& .MuiInputLabel-root": {
                                    fontWeight: 500,
                                  },
                                  "& .MuiOutlinedInput-root": {
                                    "& fieldset": {
                                      borderColor: "divider",
                                    },
                                    "&:hover fieldset": {
                                      borderColor: "primary.main",
                                    },
                                  },
                                }}
                              />
                            )}
                            renderOption={(props, option) => (
                              <Box component="li" {...props}>
                                <Box>
                                  <Typography
                                    variant="body1"
                                    sx={{ fontWeight: 500 }}
                                  >
                                    {option.name}
                                  </Typography>
                                  {option.status !== undefined && (
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      Status:{" "}
                                      {option.status ? "Active" : "Inactive"}
                                    </Typography>
                                  )}
                                </Box>
                              </Box>
                            )}
                            isOptionEqualToValue={(option, value) =>
                              option.id === value.id
                            }
                            loading={isLoadingTournaments}
                            noOptionsText="No tournaments found"
                            sx={{ mb: 2 }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Autocomplete
                            fullWidth
                            options={
                              selectedTournament
                                ? matches.filter(
                                    (match) =>
                                      match.tournament_id ===
                                        selectedTournament &&
                                      match.status === "NS"
                                  )
                                : matches.filter(
                                    (match) => match.status === "NS"
                                  )
                            }
                            getOptionLabel={(option) => {
                              const date = new Date(option?.start_time);
                              const day = date
                                .getDate()
                                .toString()
                                .padStart(2, "0");
                              const month = date.toLocaleString("en-US", {
                                month: "short",
                              });
                              const year = date.getFullYear();
                              const time = date
                                .toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: true,
                                })
                                .replace(/\s/g, "");
                              const formattedDate = `${day} ${month} ${year} ${time}`;
                              return `${option?.team1_name} vs ${option?.team2_name} - ${formattedDate}`;
                            }}
                            value={
                              matches.find((m) => m.id === values.match_id) ||
                              null
                            }
                            onChange={(event, newValue) => {
                              setFieldValue(
                                "match_id",
                                newValue ? newValue.id : ""
                              );
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Match"
                                required
                                error={Boolean(
                                  touched.match_id && errors.match_id
                                )}
                                helperText={touched.match_id && errors.match_id}
                                sx={{
                                  "& .MuiInputLabel-root": {
                                    fontWeight: 500,
                                  },
                                  "& .MuiOutlinedInput-root": {
                                    "& fieldset": {
                                      borderColor: "divider",
                                    },
                                    "&:hover fieldset": {
                                      borderColor: "primary.main",
                                    },
                                  },
                                }}
                              />
                            )}
                            renderOption={(props, option) => {
                              const date = new Date(option?.start_time);
                              const day = date
                                .getDate()
                                .toString()
                                .padStart(2, "0");
                              const month = date.toLocaleString("en-US", {
                                month: "short",
                              });
                              const year = date.getFullYear();
                              const time = date
                                .toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: true,
                                })
                                .replace(/\s/g, "");
                              const formattedDate = `${day} ${month} ${year} ${time}`;

                              return (
                                <Box component="li" {...props}>
                                  <Box>
                                    <Typography
                                      variant="body1"
                                      sx={{ fontWeight: 500 }}
                                    >
                                      {option?.team1_name} vs{" "}
                                      {option?.team2_name}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {formattedDate} - {option?.status}
                                    </Typography>
                                  </Box>
                                </Box>
                              );
                            }}
                            isOptionEqualToValue={(option, value) =>
                              option.id === value.id
                            }
                            loading={isLoadingMatches}
                            noOptionsText="No matches found"
                            disabled={!selectedTournament}
                            sx={{ mb: 2 }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Contest Name"
                            required
                            value={values.name}
                            onChange={(e) => {
                              const filteredValue = e.target.value.replace(
                                /[^a-zA-Z\s]/g,
                                ""
                              );
                              setFieldValue("name", filteredValue);
                            }}
                            onBlur={(e) => {
                              const trimmedValue = e.target.value.trim();
                              if (trimmedValue !== e.target.value) {
                                setFieldValue("name", trimmedValue);
                              }
                              formik.setFieldTouched("name", true, true);
                            }}
                            error={Boolean(touched.name && errors.name)}
                            sx={{
                              "& .MuiInputLabel-root": {
                                fontWeight: 500,
                              },
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                  borderColor: "divider",
                                },
                                "&:hover fieldset": {
                                  borderColor: "primary.main",
                                },
                              },
                            }}
                          />
                          <FieldErrorMessage formik={formik} name="name" />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <FormControl
                            fullWidth
                            error={Boolean(
                              touched.contest_type && errors.contest_type
                            )}
                          >
                            <InputLabel
                              id="contesttype-label"
                              sx={{
                                fontWeight: 500,
                                backgroundColor: "white",
                                px: 1,
                              }}
                            >
                              Contest Type *
                            </InputLabel>
                            <Select
                              labelId="contesttype-label"
                              id="contest_type"
                              name="contest_type"
                              required
                              value={values.contest_type}
                              onChange={(e) =>
                                setFieldValue("contest_type", e.target.value)
                              }
                              displayEmpty
                              label="Contest Type"
                              InputLabelProps={{ shrink: true }}
                              sx={{
                                "& .MuiSelect-select": {
                                  py: 1.5,
                                },
                                "& .MuiOutlinedInput-root": {
                                  "& fieldset": {
                                    borderColor: "divider",
                                  },
                                  "&:hover fieldset": {
                                    borderColor: "primary.main",
                                  },
                                },
                              }}
                            >
                              <MenuItem value="single">Single</MenuItem>
                              <MenuItem value="multiple">Multiple</MenuItem>
                            </Select>
                            {touched.contest_type && errors.contest_type && (
                              <FormHelperText error>
                                {errors.contest_type}
                              </FormHelperText>
                            )}
                          </FormControl>
                        </Grid>
                      </Grid>
                    </Paper>

                    {/* Contest Details Section */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{ mb: 3, color: "primary.main", fontWeight: 600 }}
                      >
                        Contest Details
                      </Typography>

                      {/* Contest Type Indicators */}
                      {Number(values.entry_fee) === 0 && (
                        <Alert
                          severity="info"
                          sx={{
                            mb: 3,
                            border: "2px solid",
                            borderColor: "info.light",
                            backgroundColor: "info.50",
                            "& .MuiAlert-icon": { color: "info.main" },
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="body1"
                              sx={{ fontWeight: 600, color: "info.dark" }}
                            >
                              FREE CONTEST
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ color: "info.dark" }}
                            >
                              No entry fee will be charged to participants
                            </Typography>
                          </Box>
                        </Alert>
                      )}

                      {Number(values.entry_fee) > 0 && (
                        <Alert
                          severity="success"
                          sx={{
                            mb: 3,
                            border: "2px solid",
                            borderColor: "success.light",
                            backgroundColor: "success.50",
                            "& .MuiAlert-icon": { color: "success.main" },
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="body1"
                              sx={{ fontWeight: 600, color: "success.dark" }}
                            >
                              PAID CONTEST
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ color: "success.dark" }}
                            >
                              Entry fee: ৳.{values.entry_fee}
                            </Typography>
                          </Box>
                        </Alert>
                      )}

                      <Grid container spacing={3}>
                        {/* Entry Fee Field */}
                        <Grid item xs={12} md={4}>
                          <TextField
                            fullWidth
                            label="Entry Fee"
                            required
                            type="number"
                            value={values.entry_fee}
                            onChange={(e) => {
                              const value = e.target.value;

                              if (value === "") {
                                setFieldValue("entry_fee", "");
                                return;
                              }

                              if (!isNaN(value) && Number(value) >= 0) {
                                setFieldValue("entry_fee", Number(value));
                              }
                            }}
                            onBlur={(e) => {
                              if (e.target.value === "") {
                                setFieldValue("entry_fee", 0);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (["e", "E", "+", "-"].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            error={Boolean(
                              touched.entry_fee && errors.entry_fee
                            )}
                            helperText={touched.entry_fee && errors.entry_fee}
                            sx={{
                              "& .MuiInputLabel-root": { fontWeight: 500 },
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": { borderColor: "divider" },
                                "&:hover fieldset": {
                                  borderColor: "primary.main",
                                },
                              },
                            }}
                          />
                        </Grid>

                        <Grid item xs={12} md={4}>
                          <TextField
                            fullWidth
                            label="Total Spots"
                            required
                            type="number"
                            error={Boolean(
                              touched.total_spots && errors.total_spots
                            )}
                            {...getFieldProps("total_spots")}
                            onKeyDown={(e) => {
                              if (["e", "E", "+", "-"].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            sx={{
                              "& .MuiInputLabel-root": {
                                fontWeight: 500,
                              },
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                  borderColor: "divider",
                                },
                                "&:hover fieldset": {
                                  borderColor: "primary.main",
                                },
                              },
                            }}
                          />
                          <FieldErrorMessage
                            formik={formik}
                            name="total_spots"
                          />
                        </Grid>

                        <Grid item xs={12} md={4}>
                          <TextField
                            fullWidth
                            label="Per User Entry"
                            required
                            type="number"
                            error={Boolean(
                              touched.per_user_entry && errors.per_user_entry
                            )}
                            {...getFieldProps("per_user_entry")}
                            onKeyDown={(e) => {
                              if (["e", "E", "+", "-"].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            sx={{
                              "& .MuiInputLabel-root": {
                                fontWeight: 500,
                              },
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                  borderColor: "divider",
                                },
                                "&:hover fieldset": {
                                  borderColor: "primary.main",
                                },
                              },
                            }}
                          />
                          <FieldErrorMessage
                            formik={formik}
                            name="per_user_entry"
                          />
                        </Grid>

                        <Grid item xs={12} md={4}>
                          <TextField
                            fullWidth
                            label="Commission %"
                            required={Number(values.entry_fee) > 0}
                            type="number"
                            inputProps={{
                              min: 0,
                              max: 100,
                              step: 0.1,
                            }}
                            value={values.commission_percentage}
                            onChange={(e) => {
                              const entryFee = Number(values.entry_fee);

                              if (entryFee === 0) {
                                setFieldValue("commission_percentage", 0);
                                return;
                              }

                              const value = e.target.value;
                              if (value === "") {
                                setFieldValue("commission_percentage", "");
                                return;
                              }

                              const numValue = Number(value);
                              if (numValue >= 0 && numValue <= 100) {
                                setFieldValue(
                                  "commission_percentage",
                                  numValue
                                );
                              }
                            }}
                            onBlur={(e) => {
                              const entryFee = Number(values.entry_fee);
                              const value = e.target.value;

                              if (entryFee === 0) {
                                setFieldValue("commission_percentage", 0);
                              } else if (value === "") {
                                setFieldValue("commission_percentage", 1);
                              } else if (Number(value) > 100) {
                                setFieldValue("commission_percentage", 100);
                              } else if (Number(value) < 0) {
                                setFieldValue("commission_percentage", 0);
                              }
                            }}
                            error={Boolean(
                              touched.commission_percentage &&
                                errors.commission_percentage
                            )}
                            helperText={
                              (touched.commission_percentage &&
                                errors.commission_percentage) ||
                              (Number(values.entry_fee) === 0
                                ? "0% for free contests"
                                : "0-100%")
                            }
                            disabled={Number(values.entry_fee) === 0}
                            onKeyDown={(e) => {
                              if (["e", "E", "+", "-"].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            sx={{
                              "& .MuiInputLabel-root": { fontWeight: 500 },
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": { borderColor: "divider" },
                                "&:hover fieldset": {
                                  borderColor: "primary.main",
                                },
                              },
                            }}
                          />
                        </Grid>

                        <Grid item xs={12} md={8}>
                          <Box
                            sx={{
                              p: 3,
                              bgcolor: "grey.50",
                              borderRadius: 2,
                              border: "2px solid",
                              borderColor: "grey.200",
                              height: "100%",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "center",
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 600,
                                color: "text.primary",
                                mb: 1,
                              }}
                            >
                              Total Prize Pool
                            </Typography>
                            <Typography
                              variant="h4"
                              sx={{
                                fontWeight: 700,
                                color: "primary.main",
                                mb: 1,
                                textAlign: "center",
                              }}
                            >
                              ৳.{values.total_prize_pool || "0"}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{
                                display: "block",
                                textAlign: "center",
                                fontStyle: "italic",
                              }}
                            >
                              {Number(values.entry_fee) === 0
                                ? "Free contest - Prize pool can be set manually"
                                : "Automatically calculated for paid contests"}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </Paper>

                    {/* Date & Time Section */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{ mb: 3, color: "primary.main", fontWeight: 600 }}
                      >
                        Date & Time
                      </Typography>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <Grid container spacing={3}>
                          <Grid item xs={12} md={6}>
                            <DatePicker
                              inputFormat="MM/dd/yyyy"
                              label="Start Date *"
                              value={values.start_time}
                              className="customDatefield"
                              onChange={(newValue) => {
                                if (
                                  newValue &&
                                  newValue < new Date().setHours(0, 0, 0, 0)
                                ) {
                                  toast.error(
                                    "Start date cannot be in the past"
                                  );
                                  return;
                                }
                                if (
                                  values.end_time &&
                                  newValue > values.end_time
                                ) {
                                  setFieldValue("end_time", null);
                                }
                                setFieldValue("start_time", newValue);
                              }}
                              minDate={new Date()}
                              renderInput={(params) => (
                                <TextField
                                  fullWidth
                                  {...params}
                                  error={Boolean(
                                    touched.start_time && errors.start_time
                                  )}
                                  helperText={
                                    touched.start_time && errors.start_time
                                  }
                                  sx={{
                                    "& .MuiInputLabel-root": {
                                      fontWeight: 500,
                                    },
                                  }}
                                />
                              )}
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <DatePicker
                              inputFormat="MM/dd/yyyy"
                              label="End Date *"
                              value={values.end_time}
                              className="customDatefield"
                              onChange={(newValue) => {
                                if (
                                  newValue &&
                                  newValue < new Date().setHours(0, 0, 0, 0)
                                ) {
                                  toast.error("End date cannot be in the past");
                                  return;
                                }
                                if (
                                  values.start_time &&
                                  newValue < values.start_time
                                ) {
                                  toast.error(
                                    "End date must be after start date"
                                  );
                                  return;
                                }
                                setFieldValue("end_time", newValue);
                              }}
                              minDate={values.start_time || new Date()}
                              disabled={!values.start_time}
                              renderInput={(params) => (
                                <TextField
                                  fullWidth
                                  {...params}
                                  error={Boolean(
                                    touched.end_time && errors.end_time
                                  )}
                                  helperText={
                                    touched.end_time && errors.end_time
                                  }
                                  sx={{
                                    "& .MuiInputLabel-root": {
                                      fontWeight: 500,
                                    },
                                  }}
                                />
                              )}
                            />
                          </Grid>
                        </Grid>
                      </LocalizationProvider>
                    </Paper>

                    {/* Winnings Section */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mb: 3,
                        }}
                      >
                        <Typography
                          variant="h6"
                          sx={{ color: "primary.main", fontWeight: 600 }}
                        >
                          Prize Distribution
                        </Typography>
                        <Box
                          sx={{ display: "flex", gap: 2, alignItems: "center" }}
                        >
                          <Chip
                            label={`${
                              values?.winnings?.filter(
                                (item) =>
                                  item.from && item.to && item.price !== ""
                              ).length || 0
                            } Prize Tiers`}
                            color="primary"
                            variant="outlined"
                            size="small"
                          />
                        </Box>
                      </Box>

                      {/* Prize Distribution Summary */}
                      {values.total_spots && values.total_prize_pool && (
                        <Box
                          sx={{
                            p: 3,
                            bgcolor: "grey.50",
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: "grey.200",
                            mb: 3,
                          }}
                        >
                          <Grid container spacing={3}>
                            <Grid item xs={12} md={4}>
                              <Box sx={{ textAlign: "center" }}>
                                <Typography
                                  variant="subtitle2"
                                  color="text.secondary"
                                >
                                  Total Prize Pool
                                </Typography>
                                <Typography
                                  variant="h6"
                                  sx={{
                                    fontWeight: 700,
                                    color: "primary.main",
                                  }}
                                >
                                  ৳.{values.total_prize_pool || "0"}
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                              <Box sx={{ textAlign: "center" }}>
                                <Typography
                                  variant="subtitle2"
                                  color="text.secondary"
                                >
                                  Distributed Prize
                                </Typography>
                                <Typography
                                  variant="h6"
                                  sx={{
                                    fontWeight: 700,
                                    color:
                                      totalDistributedPrize > 0
                                        ? "success.main"
                                        : "text.secondary",
                                  }}
                                >
                                  ৳.{totalDistributedPrize || "0"}
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                              <Box sx={{ textAlign: "center" }}>
                                <Typography
                                  variant="subtitle2"
                                  color="text.secondary"
                                >
                                  Status
                                </Typography>
                                <Chip
                                  label={
                                    isPrizeDistributionValid
                                      ? "Valid"
                                      : "Invalid"
                                  }
                                  color={
                                    isPrizeDistributionValid
                                      ? "success"
                                      : "error"
                                  }
                                  size="small"
                                  sx={{ fontWeight: 600 }}
                                />
                              </Box>
                            </Grid>
                          </Grid>

                          {!isPrizeDistributionValid && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                              <Typography variant="body2">
                                {`Prize distribution exceeds total prize pool by ৳.${Math.abs(
                                  remainingPrize
                                )}. Please reduce prize amounts.`}
                              </Typography>
                            </Alert>
                          )}

                          {isPrizeDistributionValid && remainingPrize > 0 && (
                            <Alert severity="info" sx={{ mt: 2 }}>
                              <Typography variant="body2">
                                ৳.{remainingPrize} remaining in prize pool. You
                                can add more prize tiers.
                              </Typography>
                            </Alert>
                          )}
                        </Box>
                      )}

                      <Box sx={{ mb: 3 }}>
                        <Alert severity="info" sx={{ mb: 2 }}>
                          <Typography variant="body2">
                            Define prize tiers for selected ranks. Total
                            distributed prize cannot exceed total prize pool.
                          </Typography>
                        </Alert>

                        <Button
                          type="button"
                          variant="outlined"
                          color="info"
                          size="small"
                          onClick={() => {
                            if (
                              values.total_spots &&
                              values.total_prize_pool >= 0
                            ) {
                              const totalSpots = Number(values.total_spots);
                              const totalPrizePool = Number(
                                values.total_prize_pool
                              );

                              if (totalPrizePool > 0) {
                                const topRanks = Math.max(
                                  1,
                                  Math.floor(totalSpots * 0.2)
                                );
                                const firstPrize = Math.floor(
                                  totalPrizePool * 0.4
                                );
                                const secondPrize = Math.floor(
                                  totalPrizePool * 0.25
                                );
                                const thirdPrize = Math.floor(
                                  totalPrizePool * 0.15
                                );
                                const remainingPrize =
                                  totalPrizePool -
                                  firstPrize -
                                  secondPrize -
                                  thirdPrize;
                                const remainingPrizePerRank = Math.floor(
                                  remainingPrize / Math.max(1, topRanks - 3)
                                );

                                const exampleWinnings = [
                                  { from: 1, to: 1, price: firstPrize },
                                  { from: 2, to: 2, price: secondPrize },
                                  { from: 3, to: 3, price: thirdPrize },
                                ];

                                if (topRanks > 3) {
                                  exampleWinnings.push({
                                    from: 4,
                                    to: topRanks,
                                    price: remainingPrizePerRank,
                                  });
                                }

                                setFieldValue("winnings", exampleWinnings);
                                toast.success("Applied prize distribution");
                              }
                            } else {
                              toast.error(
                                "Please set Total Spots and Prize Pool first"
                              );
                            }
                          }}
                          sx={{
                            fontSize: "0.875rem",
                            "&:hover": {
                              backgroundColor: "info.50",
                            },
                          }}
                        >
                          Auto Fill
                        </Button>
                      </Box>

                      <Grid container spacing={2}>
                        {values?.winnings?.map((item, index) => (
                          <React.Fragment key={index}>
                            <Grid item xs={12} md={3}>
                              <TextField
                                fullWidth
                                required
                                label="From Rank"
                                name={`winnings[${index}].from`}
                                type="number"
                                value={item.from}
                                onChange={(e) =>
                                  handleWinningsChange(e, index, "from")
                                }
                                onKeyDown={(e) => {
                                  if (["e", "E", "+", "-"].includes(e.key))
                                    e.preventDefault();
                                }}
                                error={Boolean(
                                  touched.winnings?.[index]?.from &&
                                    errors.winnings?.[index]?.from
                                )}
                                helperText={
                                  touched.winnings?.[index]?.from &&
                                  errors.winnings?.[index]?.from
                                }
                                sx={{
                                  "& .MuiInputLabel-root": {
                                    fontWeight: 500,
                                  },
                                }}
                              />
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <TextField
                                fullWidth
                                required
                                label="To Rank"
                                name={`winnings[${index}].to`}
                                type="number"
                                value={item.to}
                                onChange={(e) =>
                                  handleWinningsChange(e, index, "to")
                                }
                                onKeyDown={(e) => {
                                  if (["e", "E", "+", "-"].includes(e.key))
                                    e.preventDefault();
                                }}
                                error={Boolean(
                                  touched.winnings?.[index]?.to &&
                                    errors.winnings?.[index]?.to
                                )}
                                helperText={
                                  touched.winnings?.[index]?.to &&
                                  errors.winnings?.[index]?.to
                                }
                                sx={{
                                  "& .MuiInputLabel-root": {
                                    fontWeight: 500,
                                  },
                                }}
                              />
                            </Grid>
                            <Grid item xs={12} md={3}>
                              <TextField
                                fullWidth
                                required
                                label="Prize Amount"
                                name={`winnings[${index}].price`}
                                type="number"
                                value={item.price}
                                onChange={(e) => {
                                  handleChange(e);
                                }}
                                onKeyDown={(e) => {
                                  if (["e", "E", "+", "-"].includes(e.key))
                                    e.preventDefault();
                                }}
                                error={Boolean(
                                  touched.winnings?.[index]?.price &&
                                    errors.winnings?.[index]?.price
                                )}
                                helperText={
                                  touched.winnings?.[index]?.price &&
                                  errors.winnings?.[index]?.price
                                }
                                sx={{
                                  "& .MuiInputLabel-root": {
                                    fontWeight: 500,
                                  },
                                }}
                              />
                            </Grid>
                            <Grid
                              item
                              xs={12}
                              md={3}
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                            >
                              <Box>
                                {!(
                                  values.winnings.length === 1 &&
                                  values.winnings[0].from === "" &&
                                  values.winnings[0].to === "" &&
                                  values.winnings[0].price === ""
                                ) && (
                                  <Button
                                    variant="outlined"
                                    color="error"
                                    onClick={() => {
                                      if (values.winnings.length <= 1) {
                                        toast.error(
                                          "One winning entry required"
                                        );
                                        return;
                                      }
                                      const newWinnings = [...values.winnings];
                                      newWinnings.splice(index, 1);
                                      setFieldValue("winnings", newWinnings);
                                    }}
                                    startIcon={<GridDeleteIcon />}
                                    sx={{
                                      minWidth: 120,
                                      "&:hover": {
                                        backgroundColor: "error.50",
                                      },
                                    }}
                                  >
                                    Remove
                                  </Button>
                                )}
                              </Box>
                            </Grid>
                          </React.Fragment>
                        ))}

                        <Grid item xs={12}>
                          <FieldErrorMessage formik={formik} name="winnings" />
                        </Grid>

                        <Grid item xs={12}>
                          <Button
                            type="button"
                            variant="outlined"
                            color="primary"
                            onClick={() => {
                              const newWinning = {
                                from: "",
                                to: "",
                                price: "",
                              };
                              setFieldValue("winnings", [
                                ...values.winnings,
                                newWinning,
                              ]);
                            }}
                            startIcon={<AddIcon />}
                            sx={{
                              py: 1.5,
                              px: 3,
                              fontWeight: 600,
                              "&:hover": {
                                backgroundColor: "primary.50",
                              },
                            }}
                          >
                            Add Prize Tier
                          </Button>
                        </Grid>
                      </Grid>
                    </Paper>

                    {/* Submit Section */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        bgcolor: "grey.50",
                      }}
                    >
                      <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <SaveButton
                          loading={formik.isSubmitting}
                          id={id}
                          disabled={
                            !formik.isValid ||
                            formik.isSubmitting ||
                            !isPrizeDistributionValid
                          }
                        />
                      </Box>
                    </Paper>
                  </Stack>
                </Form>
              </FormikProvider>
            )}
          </CardContent>
        </CardLayout>
      </Box>
    </div>
  );
};

export default AddEditContestManager;
