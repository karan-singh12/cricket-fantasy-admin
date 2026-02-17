import { LoadingButton } from "@mui/lab";
import { 
  IconButton, 
  InputAdornment, 
  Stack, 
  TextField, 
  Typography,
  Box,
  Paper,
  Alert,
  Chip,
  Divider
} from "@mui/material";
import { Form, FormikProvider, useFormik } from "formik";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as Yup from "yup";
import Iconify from "../../components/iconify";
import { PASSWORDS_REGEX } from "../../utils/constants";
import errorHandler from "../../utils/errorHandler";
import { MESSAGE } from "../../utils/validationMessage";
import { useState } from "react";
import { apiAuth } from "../../services/authService";

// ----------------------------------------------------------------------

const validationSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .required(MESSAGE.REQUIRED),
  password: Yup.string()
    .required(MESSAGE.REQUIRED)
    .notOneOf([Yup.ref("oldPassword"), null], MESSAGE.SAME_PASSWORD)
    .matches(PASSWORDS_REGEX, MESSAGE.PASSWORD),
  cpassword: Yup.string()
    .oneOf([Yup.ref("password"), null], MESSAGE.PASSWORDS_MATCH)
    .required(MESSAGE.REQUIRED),
});

export default function ResetPassword() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const formik = useFormik({
    initialValues: { oldPassword: "", cpassword: "", password: "" },
    validationSchema,
    onSubmit: (values, { setSubmitting }) => {
      apiAuth
        .changePassword({
          currentPassword: values.oldPassword,
          newPassword: values?.password,
          // confirmPassword: values.cpassword,
        })
        .then((res) => {
          toast.success(res?.data?.message);
          navigate("/dashboard");
        })
        .catch((err) => {
          errorHandler(err);
          setSubmitting(false);
        });
    },
  });

  const { errors, touched, isSubmitting, handleSubmit, getFieldProps } = formik;

  // Password strength indicator
  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, color: 'default', label: '' };
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[#$@!%^&~"^+-/=,.?(){}[|\]<>:'_;*?]/.test(password)) strength++;
    
    if (strength <= 2) return { strength, color: 'error', label: 'Weak' };
    if (strength <= 3) return { strength, color: 'warning', label: 'Fair' };
    if (strength <= 4) return { strength, color: 'info', label: 'Good' };
    return { strength, color: 'success', label: 'Strong' };
  };

  const passwordStrength = getPasswordStrength(formik.values.password);

  return (
    <FormikProvider value={formik}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: 4, 
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          background: 'white'
        }}
      >
        {/* Header Section */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Box sx={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            mb: 2
          }}>
            <Iconify 
              icon="mdi:lock-reset" 
              sx={{ 
                fontSize: 40, 
                color: 'white' 
              }} 
            />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
            Change Password
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Enter your current password and choose a new secure password
          </Typography>
        </Box>

        {/* Password Requirements Alert */}
        <Alert 
          severity="info" 
          sx={{ mb: 3 }}
          action={
            <Chip 
              label="Security" 
              color="primary" 
              size="small" 
              variant="outlined"
            />
          }
        >
          Your new password must be at least 8 characters long and contain uppercase, lowercase, numbers, and special characters.
        </Alert>

        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {/* Current Password Field */}
            <TextField
              name="oldPassword"
              label="Current Password"
              {...getFieldProps("oldPassword")}
              error={Boolean(touched.oldPassword && errors.oldPassword)}
              helperText={touched.oldPassword && errors.oldPassword}
              type={showOldPassword ? "text" : "password"}
              autoComplete="new-password"
              inputProps={{
                autoComplete: "new-password",
                autoCorrect: "off",
                autoCapitalize: "off",
                spellCheck: "false",
                "data-form-type": "other"
              }}
              InputProps={{
                startAdornment: (
                  <Iconify 
                    icon="mdi:lock" 
                    sx={{ mr: 1, color: 'text.secondary' }} 
                  />
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton 
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      edge="end"
                      sx={{
                        color: 'text.secondary',
                        '&:hover': {
                          color: 'primary.main',
                        }
                      }}
                    >
                      <Iconify
                        icon={showOldPassword ? "eva:eye-fill" : "eva:eye-off-fill"}
                      />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                  },
                },
              }}
            />

            {/* New Password Field */}
            <TextField
              name="password"
              label="New Password"
              {...getFieldProps("password")}
              error={Boolean(touched.password && errors.password)}
              helperText={touched.password && errors.password}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              inputProps={{
                autoComplete: "new-password",
                autoCorrect: "off",
                autoCapitalize: "off",
                spellCheck: "false",
                "data-form-type": "other"
              }}
              InputProps={{
                startAdornment: (
                  <Iconify 
                    icon="mdi:lock-plus" 
                    sx={{ mr: 1, color: 'text.secondary' }} 
                  />
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{
                        color: 'text.secondary',
                        '&:hover': {
                          color: 'primary.main',
                        }
                      }}
                    >
                      <Iconify
                        icon={showPassword ? "eva:eye-fill" : "eva:eye-off-fill"}
                      />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                  },
                },
              }}
            />

            {/* Password Strength Indicator */}
            {formik.values.password && (
              <Box sx={{ mt: -1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Password Strength:
                  </Typography>
                  <Chip 
                    label={passwordStrength.label} 
                    color={passwordStrength.color} 
                    size="small" 
                    variant="outlined"
                  />
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <Box
                      key={level}
                      sx={{
                        flex: 1,
                        height: 4,
                        borderRadius: 1,
                        bgcolor: level <= passwordStrength.strength 
                          ? `${passwordStrength.color}.main` 
                          : 'grey.200',
                        transition: 'all 0.3s ease'
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Confirm Password Field */}
            <TextField
              name="cpassword"
              label="Confirm New Password"
              {...getFieldProps("cpassword")}
              error={Boolean(touched.cpassword && errors.cpassword)}
              helperText={touched.cpassword && errors.cpassword}
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              inputProps={{
                autoComplete: "new-password",
                autoCorrect: "off",
                autoCapitalize: "off",
                spellCheck: "false",
                "data-form-type": "other"
              }}
              InputProps={{
                startAdornment: (
                  <Iconify 
                    icon="mdi:lock-check" 
                    sx={{ mr: 1, color: 'text.secondary' }} 
                  />
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                      sx={{
                        color: 'text.secondary',
                        '&:hover': {
                          color: 'primary.main',
                        }
                      }}
                    >
                      <Iconify
                        icon={showConfirmPassword ? "eva:eye-fill" : "eva:eye-off-fill"}
                      />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                  },
                },
              }}
            />
          </Stack>

          {/* Submit Button */}
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <LoadingButton
              size="large"
              type="submit"
              variant="contained"
              loading={isSubmitting}
              startIcon={<Iconify icon="mdi:lock-reset" />}
              sx={{ 
                px: 6, 
                py: 1.5, 
                borderRadius: 2,
                fontWeight: 600,
                textTransform: 'none',
                fontSize: '1rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
                }
              }}
            >
              {isSubmitting ? 'Updating Password...' : 'Update Password'}
            </LoadingButton>
          </Box>
        </Form>

        {/* Security Tips */}
        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
            💡 <strong>Security Tip:</strong> Use a unique password that you don't use anywhere else
          </Typography>
        </Box>
      </Paper>
    </FormikProvider>
  );
}
