import { useState, useEffect } from "react";
import {
  Card,
  Typography,
  Button,
  LinearProgress,
  Grid,
  Chip,
  IconButton,
  Box,
  TextField,
} from "@mui/material";
import { toast } from "react-toastify";
import DeleteIcon from "@mui/icons-material/Delete";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import Appuploadservice from "../services/appuploadservice";

export const ApkUploadCard = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [apks, setApks] = useState([]);
  const [version, setVersion] = useState("");
  const [minVersion, setMinVersion] = useState("");

  const fetchApks = async () => {
    try {
      const res = await Appuploadservice.getall();
      if (res?.status === 200 && res?.data?.data) {
        const apksData = res.data.data;
        setApks(apksData);

        if (apksData.length > 0) {
          const latestApk = apksData[0];
          setMinVersion(latestApk.current_version);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch APKs");
    }
  };

  useEffect(() => {
    fetchApks();
  }, []);

  const handleFileChange = (e) => setSelectedFile(e.target.files[0]);

  const handleUpload = async () => {
    if (!selectedFile) return toast.error("Please select an APK file");
    if (!version || !minVersion)
      return toast.error("Please enter version and min supported version");

    const formData = new FormData();
    formData.append("apk", selectedFile);
    formData.append("current_version", version);
    formData.append("previous_version", minVersion);

    try {
      setUploading(true);
      const res = await Appuploadservice.upload(formData);
      if (res?.status === 200 && res?.data?.data) {
        toast.success("APK uploaded successfully");
        setSelectedFile(null);
        setVersion("");
        setMinVersion("");
        fetchApks(); // Refresh list after upload
      } else {
        toast.error(res?.data?.message || "Failed to upload APK");
      }
    } catch (err) {
      console.error(err);
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id) => {
    toast.promise(
      Appuploadservice.delete(id).then((response) => {
        if (response?.status === 200) {
          fetchApks(); // Refresh list after deletion
          return "APK deleted successfully";
        } else {
          throw new Error(response?.data?.message || "Failed to delete APK");
        }
      }),
      {
        pending: "Deleting APK...",
        success: (msg) => msg,
        error: (err) => err.message || "Failed to delete APK",
      }
    );
  };

  const handleDownload = (apk) => {
    toast.promise(
      Appuploadservice.download(apk.id).then((response) => {
        const blob = new Blob([response.data], {
          type: "application/vnd.android.package-archive",
        });
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", apk.file_name || "app.apk");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        window.URL.revokeObjectURL(url);
        return "APK downloaded successfully!";
      }),
      {
        pending: "Downloading APK...",
        success: (msg) => msg,
        error: (err) => err.message || "Failed to download APK",
      }
    );
  };

  return (
    <Card sx={{ p: 3, borderRadius: 2, boxShadow: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Upload App APK
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Button variant="outlined" component="label" sx={{ mr: 2 }}>
          Upload
          <input type="file" accept=".apk" onChange={handleFileChange} hidden />
        </Button>

        {selectedFile && (
          <Typography variant="body2">Selected: {selectedFile.name}</Typography>
        )}
      </Box>
      {selectedFile && (
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexDirection: { xs: "column", sm: "row" },
            mb: 2,
          }}
        >
          <TextField
            label="Version (e.g. 1.0.0)"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            fullWidth
          />
          <TextField
            label="Last Version"
            value={minVersion}
            onChange={(e) => setMinVersion(e.target.value)}
            fullWidth
          />
        </Box>
      )}

      {selectedFile && (
        <Button
          variant="contained"
          color="primary"
          onClick={handleUpload}
          disabled={uploading}
          sx={{ mb: 2 }}
        >
          {uploading ? "Uploading..." : "Upload APK"}
        </Button>
      )}

      {uploading && <LinearProgress sx={{ mb: 2 }} />}

      {apks.length > 0 && (
        <Typography variant="subtitle1" sx={{ mb: 2 }}>
          Uploaded APKs:
        </Typography>
      )}

      <Grid container spacing={2}>
        {apks.map((apk, index) => (
          <Grid item xs={12} sm={6} md={4} key={apk.id}>
            <Card
              sx={{
                p: 2,
                display: "flex",
                flexDirection: "column",
                height: "100%",
                position: "relative",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                {/* <FileDownloadIcon color="primary" sx={{ mr: 1 }} /> */}
                <img
                  width={50}
                  height={50}
                  src="/assets/mybest11.png"
                  alt="logo"
                />
                <Typography
                  variant="body2"
                  sx={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {apk.file_name}
                </Typography>
                <Chip
                  label={`v${apk.current_version}`}
                  color="info"
                  size="small"
                  sx={{ position: "absolute", top: 8, right: 8 }}
                />
              </Box>

              {index === 0 && (
                <Chip
                  label="Latest"
                  color="success"
                  size="small"
                  sx={{ position: "absolute", top: 8, right: 65 }}
                />
              )}

              <Box
                sx={{ mt: "auto", display: "flex", justifyContent: "flex-end" }}
              >
                <IconButton
                  color="primary"
                  onClick={() => handleDownload(apk)}
                  size="small"
                  sx={{ mr: 1 }}
                >
                  <FileDownloadIcon />
                </IconButton>
                <IconButton
                  color="error"
                  onClick={() => handleDelete(apk.id)}
                  size="small"
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Card>
  );
};
