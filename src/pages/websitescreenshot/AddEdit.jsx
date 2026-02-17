import { useState } from "react";

import ScreenshotServices from "../../services/scressnshotServices";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import errorHandler from "../../utils/errorHandler";
import { alpha, useTheme } from "@mui/material";
import {
  Box,
  Button,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import CardLayout from "../../layouts/CardLayout";
import Iconify from "../../components/iconify";

const AddEdit = () => {
  const theme = useTheme();
  const [files, setFiles] = useState([]); // can hold both images & videos
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "video/mp4",
    "video/quicktime", // .mov
    "video/x-matroska", // .mkv
    "video/x-msvideo", // .avi
  ];

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    processFiles(selectedFiles);
  };

  const processFiles = (selectedFiles) => {
    const validFiles = selectedFiles.filter((file) =>
      allowedTypes.includes(file.type)
    );

    if (validFiles.length + files.length > 4) {
      toast.error("You can only upload up to 4 files");
      return;
    }

    const newPreviews = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
      type: file.type.startsWith("image") ? "image" : "video",
    }));

    setFiles((prev) => [...prev, ...newPreviews]);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    try {
      setIsUploading(true);
      if (files.length === 0) {
        toast.error("No files selected");
        return;
      }

      const formData = new FormData();
      formData.append("imagePath", "screenshots");

      files.forEach((f) => {
        formData.append("file", f.file); // backend handles array of files
      });

      // console.log("FormData contents:");
      // for (let pair of formData.entries()) {
      //   console.log(pair[0], pair[1]);
      // }

      const res = await ScreenshotServices.upload(formData);

      if (res?.status === 200 && res?.data?.status) {
        toast.success(res?.data?.message || "Uploaded successfully!");
        navigate("/screenshot");
      } else {
        toast.error(res?.data?.message || "Upload failed, try again");
      }
    } catch (err) {
      errorHandler(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Box>
      <CardLayout backLink="/webmedia">
        <CardHeader
          title={
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: theme.palette.primary.main,
                }}
              >
                <Iconify icon="mdi:upload" width={24} height={24} />
              </Box>
              <Box>
                <Typography variant="h4" fontWeight={700} color="text.primary">
                  Upload Media
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  Select up to 4 images or videos (JPEG, PNG, MP4, MOV, MKV, AVI)
                </Typography>
              </Box>
            </Stack>
          }
          sx={{
            backgroundColor: theme.palette.background.default,
            borderBottom: `1px solid ${theme.palette.divider}`,
            pb: 3,
            pt: 3,
          }}
        />

        <CardContent sx={{ p: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              backgroundColor: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
            }}
          >
            <Stack spacing={3}>
              <Box
                sx={{
                  border: `2px dashed ${theme.palette.divider}`,
                  borderRadius: 2,
                  p: 4,
                  textAlign: "center",
                  cursor: "pointer",
                  backgroundColor: alpha(theme.palette.primary.main, 0.02),
                  transition: "all 0.3s",
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                    borderColor: theme.palette.primary.main,
                  },
                }}
                onClick={() => document.getElementById("fileInput").click()}
              >
                <input
                  id="fileInput"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, video/mp4, video/quicktime, video/x-matroska, video/x-msvideo"
                  multiple
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />

                <Iconify
                  icon="mdi:cloud-upload-outline"
                  width={48}
                  height={48}
                  color={theme.palette.primary.main}
                />

                <Typography variant="h6" color="text.primary" sx={{ mt: 1 }}>
                  Drag & Drop or Click to Upload
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Supports JPG, PNG, MP4, MOV, MKV, AVI — up to 4 files
                </Typography>
              </Box>

              <Divider />

              <Grid container spacing={2}>
                {files.map((f, index) => (
                  <Grid item xs={12} sm={6} md={3} key={index}>
                    <Paper
                      sx={{
                        p: 1,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 2,
                        position: "relative",
                      }}
                    >
                      {f.type === "image" ? (
                        <img
                          src={f.preview}
                          alt="preview"
                          style={{
                            width: "100%",
                            height: 150,
                            objectFit: "contain",
                            borderRadius: "8px",
                          }}
                        />
                      ) : (
                        <video
                          src={f.preview}
                          controls
                          style={{
                            width: "100%",
                            height: 150,
                            borderRadius: "8px",
                            objectFit: "cover",
                          }}
                        />
                      )}
                      <IconButton
                        size="small"
                        onClick={() => removeFile(index)}
                        sx={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          backgroundColor: "rgba(0,0,0,0.6)",
                          color: "#fff",
                          "&:hover": { backgroundColor: "rgba(0,0,0,0.8)" },
                        }}
                      >
                        ✕
                      </IconButton>
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              {files.length > 0 && (
                <Box sx={{ textAlign: "right", mt: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleUpload}
                    disabled={isUploading}
                  >
                    {isUploading ? "Uploading..." : "Upload"}
                  </Button>
                </Box>
              )}
            </Stack>
          </Paper>
        </CardContent>
      </CardLayout>
    </Box>
  );
};

export default AddEdit;
