import {
  Box,
  CardContent,
  CardHeader,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Typography,
  Paper,
  Divider,
  Chip,
  Stack,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Form, FormikProvider, useFormik } from "formik";
import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useParams } from "react-router-dom";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import CardLayout from "../../layouts/CardLayout";
import errorHandler from "../../utils/errorHandler";
import { toast } from "react-toastify";
import FantasyPoints from "../../services/fantasyPoints";
import { fantasyPointEditSchema,fantasyPointAddSchema } from "../../utils/Schema";
import AddIcon from "@mui/icons-material/Add";
import { GridDeleteIcon } from "@mui/x-data-grid";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import StarIcon from "@mui/icons-material/Star";
import DescriptionIcon from "@mui/icons-material/Description";
import SettingsIcon from "@mui/icons-material/Settings";

function AddEditFantasyPoints() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const isEdit = !!id;

  const formik = useFormik({
    initialValues: {
      action: "",
      points: "",
      description: "",
      conditions: [{ key: "", value: "" }],
      points_t20: "",
      points_odi: "",
      points_test: "",
      points_t10: "",
      status: 1,
    },
    validationSchema: isEdit ? fantasyPointEditSchema : fantasyPointAddSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const conditionsObj = values.conditions.reduce((acc, curr) => {
          if (curr.key && curr.value) {
            acc[curr.key] = curr.value;
          }
          return acc;
        }, {});

        const payload = id
          ? {
              id,
              points_t20: Number(values.points_t20),
              points_odi: Number(values.points_odi),
              points_test: Number(values.points_test),
              points_t10: Number(values.points_t10),
              status: Number(values.status),
            }
          : {
              action: values.action,
              points: Number(values.points),
              description: values.description,
              conditions: conditionsObj,
            };

        const res = id
          ? await FantasyPoints.edit(payload)
          : await FantasyPoints.add(payload);

        toast.success(res?.data?.message);
        navigate("/fantasypoints");
      } catch (error) {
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
  } = formik;

  useEffect(() => {
    if (id) {
      const getFantasyPoint = async () => {
        try {
          setLoading(true);
          const response = await FantasyPoints.getById({ id });
          const resData = response?.data?.data;

          const conditionsArray = resData?.conditions
            ? Object.entries(resData.conditions).map(([key, value]) => ({
                key,
                value: String(value),
              }))
            : [{ key: "", value: "" }];

          resetForm({
            values: {
              action: resData?.action || "",
              points: resData?.points || "",
              description: resData?.description || "",
              conditions: conditionsArray,
              points_t20: resData?.points_t20 ?? "",
              points_odi: resData?.points_odi ?? "",
              points_test: resData?.points_test ?? "",
              points_t10: resData?.points_t10 ?? "",
              status: resData?.status ?? 1,
            },
          });
          setData(resData);
        } catch (error) {
          errorHandler(error);
        } finally {
          setLoading(false);
        }
      };
      getFantasyPoint();
    } else {
      resetForm({
        values: {
          action: "",
          points: "",
          description: "",
          conditions: [{ key: "", value: "" }],
          points_t20: "",
          points_odi: "",
          points_test: "",
          points_t10: "",
          status: 1,
        },
      });
      setData(null);
    }
  }, [id, resetForm]);

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
        flexDirection="column"
        gap={2}
      >
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" color="text.secondary">
          Loading fantasy point details...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 2 }}>
      <Helmet>
        <title>{id ? "Edit " : "Add "}Fantasy Point</title>
      </Helmet>

      <CardLayout>
        <CardHeader
          title={
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  backgroundColor: "primary.main",
                  borderRadius: "50%",
                  p: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SportsEsportsIcon sx={{ color: "white", fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="h4" fontWeight="bold" color="primary.main">
                  {id ? "Edit" : "Add"} Fantasy Point
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {id
                    ? "Update fantasy point type scores and status"
                    : "Create a new fantasy point rule"}
                </Typography>
              </Box>
            </Box>
          }
        />

        <CardContent sx={{ p: 4 }}>
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Grid container spacing={4}>
                {/* Action / Points / Description / Conditions (disabled in edit mode) */}
                {!id && (
                  <>
                    {/* Action */}
                    <Grid item xs={12}>
                      <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                        <TextField
                          fullWidth
                          label="Action Name"
                          name="action"
                          required
                          {...getFieldProps("action")}
                          error={Boolean(touched.action && errors.action)}
                        />
                        <FieldErrorMessage formik={formik} name="action" />
                      </Paper>
                    </Grid>

                    {/* Points */}
                    <Grid item xs={12} md={6}>
                      <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                        <TextField
                          fullWidth
                          label="Points"
                          name="points"
                          type="number"
                          required
                          {...getFieldProps("points")}
                          error={Boolean(touched.points && errors.points)}
                        />
                        <FieldErrorMessage formik={formik} name="points" />
                      </Paper>
                    </Grid>

                    {/* Description */}
                    <Grid item xs={12} md={6}>
                      <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                        <TextField
                          fullWidth
                          label="Description"
                          name="description"
                          multiline
                          rows={3}
                          required
                          {...getFieldProps("description")}
                          error={Boolean(
                            touched.description && errors.description
                          )}
                        />
                        <FieldErrorMessage
                          formik={formik}
                          name="description"
                        />
                      </Paper>
                    </Grid>

                    {/* Conditions */}
                    <Grid item xs={12}>
                      <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                        <Typography variant="h6" mb={2}>
                          Conditions
                        </Typography>
                        <Divider sx={{ mb: 3 }} />
                        <Stack spacing={3}>
                          {values.conditions.map((condition, index) => (
                            <Paper key={index} sx={{ p: 2 }}>
                              <Grid container spacing={2}>
                                <Grid item xs={6}>
                                  <TextField
                                    fullWidth
                                    label="Key"
                                    {...getFieldProps(
                                      `conditions[${index}].key`
                                    )}
                                  />
                                </Grid>
                                <Grid item xs={6}>
                                  <TextField
                                    fullWidth
                                    label="Value"
                                    {...getFieldProps(
                                      `conditions[${index}].value`
                                    )}
                                  />
                                </Grid>
                              </Grid>
                            </Paper>
                          ))}
                          <Button
                            type="button"
                            variant="outlined"
                            onClick={() =>
                              setFieldValue("conditions", [
                                ...values.conditions,
                                { key: "", value: "" },
                              ])
                            }
                            startIcon={<AddIcon />}
                          >
                            Add Condition
                          </Button>
                        </Stack>
                      </Paper>
                    </Grid>
                  </>
                )}

                {/* Edit Mode Only: points_t20, points_odi, points_test, points_t10, status */}
                {id && (
                  <Grid item xs={12}>
                    <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                      <Typography variant="h6" fontWeight="600" mb={2}>
                        Update Game Type Points
                      </Typography>

                      <Grid container spacing={2}>
                        <Grid item xs={6} md={3}>
                          <TextField
                            fullWidth
                            type="number"
                            label="Points T20"
                            {...getFieldProps("points_t20")}
                          />
                        </Grid>
                        <Grid item xs={6} md={3}>
                          <TextField
                            fullWidth
                            type="number"
                            label="Points ODI"
                            {...getFieldProps("points_odi")}
                          />
                        </Grid>
                        <Grid item xs={6} md={3}>
                          <TextField
                            fullWidth
                            type="number"
                            label="Points Test"
                            {...getFieldProps("points_test")}
                          />
                        </Grid>
                        <Grid item xs={6} md={3}>
                          <TextField
                            fullWidth
                            type="number"
                            label="Points T10"
                            {...getFieldProps("points_t10")}
                          />
                        </Grid>
                      </Grid>

                      <Box mt={3}>
                        <TextField
                          select
                          fullWidth
                          label="Status"
                          {...getFieldProps("status")}
                          SelectProps={{ native: true }}
                        >
                          <option value={1}>Active</option>
                          <option value={0}>Disabled</option>
                          <option value={2}>Deleted</option>
                        </TextField>
                      </Box>
                    </Paper>
                  </Grid>
                )}
              </Grid>

              <Box
                sx={{ mt: 4, display: "flex", justifyContent: "flex-end" }}
              >
                <SaveButton loading={formik.isSubmitting} id={id} />
              </Box>
            </Form>
          </FormikProvider>
        </CardContent>
      </CardLayout>
    </Box>
  );
}

export default AddEditFantasyPoints;
