import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  CardContent,
  Stack,
  TextField,
  Typography,
  CircularProgress,
  Box,
  Paper,
  Divider,
  Alert,
  InputAdornment,
  MenuItem,
} from "@mui/material";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import BusinessIcon from "@mui/icons-material/Business";
import {
  Telegram as TelegramIcon,
  WhatsApp as WhatsAppIcon,
  Facebook as FacebookIcon,
  Instagram as InstagramIcon,
  Twitter as TwitterIcon,
  Settings as SettingsIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Info as InfoIcon,
} from "@mui/icons-material";
import { useFormik, Form, FormikProvider } from "formik";
import * as Yup from "yup";
import apiAuth from "../../services/authServiceLogin";
import errorHandler from "../../utils/errorHandler";
import { toast } from "react-toastify";

const URL_REGEX = /^(https?:\/\/)([\w.-]+)+(:\d+)?(\/([\w/_.]*)?)?$/i;
const WHATSAPP_REGEX = /^[0-9]{10}$/;

function GlobalSetting() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const initialValues = {
    telegram: data?.telegram || "",
    email: data?.email || "",
    address: data?.address || "",
    whatsapp: data?.whatsapp ? data?.whatsapp.toString() : "",
    facebook: data?.facebook || "",
    instagram: data?.instagram || "",
    x: data?.x || "",
    credit: data?.credit_limit || 0,
    mode: data?.mode || "AUTO", // ✅ default AUTO
  };

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .email("Must be a valid email")
      .required("Email is required")
      .trim(),
    address: Yup.string().required("Address is required").trim(),
    telegram: Yup.string()
      .matches(
        URL_REGEX,
        "Telegram must be a valid URL starting with http or https"
      )
      .required("Telegram link is required")
      .trim(),
    whatsapp: Yup.string()
      .matches(WHATSAPP_REGEX, "WhatsApp must be exactly 10 digits")
      .required("WhatsApp number is required")
      .trim(),
    facebook: Yup.string()
      .matches(
        URL_REGEX,
        "Facebook must be a valid URL starting with http or https"
      )
      .required("Facebook link is required")
      .trim(),
    instagram: Yup.string()
      .matches(
        URL_REGEX,
        "Instagram must be a valid URL starting with http or https"
      )
      .required("Instagram link is required")
      .trim(),
    x: Yup.string()
      .matches(URL_REGEX, "X must be a valid URL starting with http or https")
      .required("X link is required")
      .trim(),
    mode: Yup.string()
      .oneOf(["AUTO", "MANUAL"], "Invalid mode")
      .required("Mode is required"),
    credit: Yup.number()
      .integer("Credit must be an integer")
      .min(0, "Credit cannot be negative")

      .required("Credit is required"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: (values, { setSubmitting }) => {
      const cleanValues = {
        ...values,
        whatsapp: parseInt(values.whatsapp, 10),
      };

      apiAuth
        .updateSetting(cleanValues)
        .then((res) => {
          if (res.status === 200) {
            toast.success(res?.data?.message || "Updated successfully");
          }
          setSubmitting(false);
          settingData();
          navigate("/dashboard");
        })
        .catch((err) => {
          errorHandler(err);
          setSubmitting(false);
        });
    },
  });

  const { errors, touched, isSubmitting, handleSubmit, handleChange, values } =
    formik;

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", p: 2 }}>
      <Paper elevation={3} sx={{ borderRadius: 3, overflow: "hidden" }}>
        {/* Header Section */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            p: 3,
            textAlign: "center",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="center"
            spacing={2}
          >
            <SettingsIcon sx={{ fontSize: 40 }} />
            <Typography variant="h4" fontWeight="bold">
              Global Settings
            </Typography>
          </Stack>
          <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
            Manage your social media links and platform settings
          </Typography>
        </Box>

        <CardContent sx={{ p: 4 }}>
          <FormikProvider value={formik}>
            <Form onSubmit={handleSubmit}>
              <Stack spacing={4}>
                {/* Info Alert */}
                <Alert
                  severity="info"
                  icon={<InfoIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  Please ensure all social media links are complete URLs
                  starting with http:// or https://
                </Alert>

                {/* Social Media Fields */}
                <Box>
                  <Typography
                    variant="h6"
                    sx={{ mb: 3, color: "text.secondary", fontWeight: 600 }}
                  >
                    Social Media Configuration
                  </Typography>

                  <Stack spacing={3}>
                    {/* Email */}
                    <TextField
                      name="email"
                      label="Email"
                      value={values.email}
                      onChange={handleChange}
                      fullWidth
                      error={Boolean(touched.email && errors.email)}
                      helperText={touched.email && errors.email}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AlternateEmailIcon color="primary" />
                          </InputAdornment>
                        ),
                        placeholder: "Enter Email",
                      }}
                    />

                    {/* Address */}
                    <TextField
                      name="address"
                      label="Address"
                      value={values.address}
                      onChange={handleChange}
                      fullWidth
                      error={Boolean(touched.address && errors.address)}
                      helperText={touched.address && errors.address}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <BusinessIcon color="primary" />
                          </InputAdornment>
                        ),
                        placeholder: "Enter Address",
                      }}
                    />

                    {/* Telegram */}
                    <TextField
                      name="telegram"
                      label="Telegram Link"
                      value={values.telegram}
                      onChange={handleChange}
                      fullWidth
                      error={Boolean(touched.telegram && errors.telegram)}
                      helperText={touched.telegram && errors.telegram}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <TelegramIcon color="primary" />
                          </InputAdornment>
                        ),
                        placeholder: "https://t.me/yourchannel",
                      }}
                    />

                    {/* WhatsApp */}
                    <TextField
                      name="whatsapp"
                      label="WhatsApp Number"
                      value={values.whatsapp}
                      type="tel"
                      onChange={(e) => {
                        let cleaned = e.target.value.replace(/\D/g, "");
                        if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);
                        formik.setFieldValue("whatsapp", cleaned);
                      }}
                      fullWidth
                      error={Boolean(touched.whatsapp && errors.whatsapp)}
                      helperText={touched.whatsapp && errors.whatsapp}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <WhatsAppIcon color="success" />
                          </InputAdornment>
                        ),
                        placeholder: "1234567890",
                      }}
                    />

                    {/* Facebook */}
                    <TextField
                      name="facebook"
                      label="Facebook Link"
                      value={values.facebook}
                      onChange={handleChange}
                      fullWidth
                      error={Boolean(touched.facebook && errors.facebook)}
                      helperText={touched.facebook && errors.facebook}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <FacebookIcon sx={{ color: "#1877F2" }} />
                          </InputAdornment>
                        ),
                        placeholder: "https://facebook.com/yourpage",
                      }}
                    />

                    {/* Instagram */}
                    <TextField
                      name="instagram"
                      label="Instagram Link"
                      value={values.instagram}
                      onChange={handleChange}
                      fullWidth
                      error={Boolean(touched.instagram && errors.instagram)}
                      helperText={touched.instagram && errors.instagram}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <InstagramIcon sx={{ color: "#E4405F" }} />
                          </InputAdornment>
                        ),
                        placeholder: "https://instagram.com/yourprofile",
                      }}
                    />

                    {/* X (Twitter) */}
                    <TextField
                      name="x"
                      label="X (Twitter) Link"
                      value={values.x}
                      onChange={handleChange}
                      fullWidth
                      error={Boolean(touched.x && errors.x)}
                      helperText={touched.x && errors.x}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <TwitterIcon sx={{ color: "#1DA1F2" }} />
                          </InputAdornment>
                        ),
                        placeholder: "https://x.com/yourhandle",
                      }}
                    />

                    {/* ✅ Payment Mode Dropdown */}
                    <TextField
                      select
                      name="mode"
                      label="Payment Mode"
                      value={values.mode}
                      onChange={handleChange}
                      fullWidth
                      error={Boolean(touched.mode && errors.mode)}
                      helperText={touched.mode && errors.mode}
                    >
                      <MenuItem value="AUTO">AUTO</MenuItem>
                      <MenuItem value="MANUAL">MANUAL</MenuItem>
                    </TextField>
                    <TextField
                      name="credit"
                      label="Credit Limit"
                      value={values.credit}
                      onChange={handleChange}
                      type="number"
                      fullWidth
                      error={Boolean(touched.credit && errors.credit)}
                      helperText={touched.credit && errors.credit}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <BusinessIcon color="primary" />
                          </InputAdornment>
                        ),
                        placeholder: "Enter Credit Limit",
                      }}
                    />
                  </Stack>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Action Buttons */}
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    justifyContent: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <Button
                    size="large"
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                    startIcon={
                      isSubmitting ? (
                        <CircularProgress size={20} />
                      ) : (
                        <SaveIcon />
                      )
                    }
                  >
                    {isSubmitting ? "Updating..." : "Update Settings"}
                  </Button>

                  <Button
                    size="large"
                    variant="outlined"
                    onClick={() => {
                      if (!isSubmitting) navigate("/dashboard");
                    }}
                    startIcon={<CancelIcon />}
                  >
                    Cancel
                  </Button>
                </Box>
              </Stack>
            </Form>
          </FormikProvider>
        </CardContent>
      </Paper>
    </Box>
  );
}

export default GlobalSetting;
