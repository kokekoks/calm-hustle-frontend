import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { updatePassword, updateProfile } from "../api/profileApi";
import { useAuth } from "../context/useAuth";

const toFieldErrors = (err) => {
  const errors = err.response?.data?.errors ?? {};
  return Object.fromEntries(
    Object.entries(errors).map(([key, messages]) => [key, messages[0]])
  );
};

const emptyPasswordForm = {
  current_password: "",
  password: "",
  password_confirmation: "",
};

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileAlert, setProfileAlert] = useState({ text: "", severity: "success" });
  const [profileSaving, setProfileSaving] = useState(false);

  const [passwords, setPasswords] = useState(emptyPasswordForm);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordAlert, setPasswordAlert] = useState({ text: "", severity: "success" });
  const [passwordSaving, setPasswordSaving] = useState(false);

  const handleProfileChange = (field) => (event) => {
    setProfile((current) => ({ ...current, [field]: event.target.value }));
    setProfileErrors((current) => ({ ...current, [field]: "" }));
    setProfileAlert({ text: "", severity: "success" });
  };

  const handlePasswordChange = (field) => (event) => {
    setPasswords((current) => ({ ...current, [field]: event.target.value }));
    setPasswordErrors((current) => ({ ...current, [field]: "" }));
    setPasswordAlert({ text: "", severity: "success" });
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    const errors = {};
    if (!profile.first_name.trim()) errors.first_name = "First name is required.";
    if (!profile.last_name.trim()) errors.last_name = "Last name is required.";
    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }

    setProfileSaving(true);
    setProfileAlert({ text: "", severity: "success" });
    try {
      const updated = await updateProfile({
        first_name: profile.first_name.trim(),
        last_name: profile.last_name.trim(),
      });
      updateUser(updated);
      setProfile({ first_name: updated.first_name, last_name: updated.last_name });
      setProfileAlert({ text: "Profile updated successfully.", severity: "success" });
    } catch (err) {
      setProfileErrors(toFieldErrors(err));
      setProfileAlert({
        text: err.response?.data?.message || "Unable to update profile. Please try again.",
        severity: "error",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    const errors = {};
    if (!passwords.current_password) errors.current_password = "Current password is required.";
    if (passwords.password.length < 8) errors.password = "New password must be at least 8 characters.";
    if (passwords.password !== passwords.password_confirmation) {
      errors.password_confirmation = "Passwords do not match.";
    }
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    setPasswordSaving(true);
    setPasswordAlert({ text: "", severity: "success" });
    try {
      await updatePassword(passwords);
      setPasswords(emptyPasswordForm);
      setPasswordErrors({});
      setPasswordAlert({ text: "Password updated successfully.", severity: "success" });
    } catch (err) {
      setPasswordErrors(toFieldErrors(err));
      setPasswordAlert({
        text: err.response?.data?.message || "Unable to update password. Please try again.",
        severity: "error",
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          My Profile
        </Typography>
        <Chip label={user?.role} size="small" color="secondary" />
      </Box>

      <Paper
        component="form"
        onSubmit={handleProfileSubmit}
        noValidate
        sx={{ p: 3, mb: 3, display: "flex", flexDirection: "column", gap: 2 }}
      >
        <Typography variant="h6" fontWeight="bold">
          Personal information
        </Typography>
        {profileAlert.text && (
          <Alert severity={profileAlert.severity}>{profileAlert.text}</Alert>
        )}
        <TextField
          label="First name"
          value={profile.first_name}
          onChange={handleProfileChange("first_name")}
          error={Boolean(profileErrors.first_name)}
          helperText={profileErrors.first_name}
          fullWidth
        />
        <TextField
          label="Last name"
          value={profile.last_name}
          onChange={handleProfileChange("last_name")}
          error={Boolean(profileErrors.last_name)}
          helperText={profileErrors.last_name}
          fullWidth
        />
        <TextField
          label="Email"
          value={user?.email ?? ""}
          helperText="Email cannot be changed."
          disabled
          fullWidth
        />
        <Box>
          <Button type="submit" variant="contained" disabled={profileSaving}>
            {profileSaving ? "Saving..." : "Save changes"}
          </Button>
        </Box>
      </Paper>

      <Paper
        component="form"
        onSubmit={handlePasswordSubmit}
        noValidate
        sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}
      >
        <Typography variant="h6" fontWeight="bold">
          Change password
        </Typography>
        {passwordAlert.text && (
          <Alert severity={passwordAlert.severity}>{passwordAlert.text}</Alert>
        )}
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={passwords.current_password}
          onChange={handlePasswordChange("current_password")}
          error={Boolean(passwordErrors.current_password)}
          helperText={passwordErrors.current_password}
          fullWidth
        />
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={passwords.password}
          onChange={handlePasswordChange("password")}
          error={Boolean(passwordErrors.password)}
          helperText={passwordErrors.password}
          fullWidth
        />
        <TextField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={passwords.password_confirmation}
          onChange={handlePasswordChange("password_confirmation")}
          error={Boolean(passwordErrors.password_confirmation)}
          helperText={passwordErrors.password_confirmation}
          fullWidth
        />
        <Box>
          <Button type="submit" variant="contained" disabled={passwordSaving}>
            {passwordSaving ? "Updating..." : "Update password"}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}