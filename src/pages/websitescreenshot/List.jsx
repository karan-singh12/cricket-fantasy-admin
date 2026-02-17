import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Grid,
  IconButton,
  Modal,
  Switch,
  Tooltip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

import errorHandler from "../../utils/errorHandler";
import { Loader } from "../../components/CustomLoader";
import ScreenshotServices from "../../services/scressnshotServices";
import { IMAGE_BASE } from "../../utils/constants";

const ScreenshotList = () => {
  const navigate = useNavigate();
  const [screenshots, setScreenshots] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  const fetchScreenshots = async () => {
    try {
      setIsLoading(true);
      const res = await ScreenshotServices.getall();
      if (res?.status === 200) {
        setScreenshots(res?.data?.data || []);
      } else {
        toast.error(res?.data?.message || "Failed to fetch screenshots");
      }
    } catch (err) {
      errorHandler(err);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteScreenshot = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This file will be permanently deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#D78F03",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await ScreenshotServices.delete(id);
        if (res?.status === 200) {
          toast.success(res?.data?.message || "Deleted successfully");
          setRefresh((prev) => !prev);
        } else {
          toast.error(res?.data?.message || "Failed to delete");
        }
      } catch (error) {
        errorHandler(error);
      }
    });
  };

  const toggleStatus = async (ss) => {
    try {
      const res = await ScreenshotServices.updateStatus({ id: ss.id });

      if (res?.status === 200) {
        toast.success(res?.data?.message || "Status updated");
        setScreenshots((prev) =>
          prev.map((item) =>
            item.id === ss.id
              ? { ...item, status: item.status === 1 ? 0 : 1 }
              : item
          )
        );
      } else {
        toast.error(res?.data?.message || "Failed to update status");
      }
    } catch (err) {
      errorHandler(err);
    }
  };

  useEffect(() => {
    fetchScreenshots();
  }, [refresh]);

  return (
    <Card>
      <CardHeader title="Website Media" />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          mb: 2,
        }}
      >
        <Button
          size="large"
          variant="contained"
          sx={{ ml: 3, mr: 3, backgroundColor: "#D78F03" }}
          onClick={() => navigate("/webmedia/add")}
        >
          Add Media
        </Button>
      </Box>

      <CardContent>
        {isLoading ? (
          <Loader />
        ) : (
          <Grid container spacing={2}>
            {screenshots.length > 0 ? (
              screenshots.map((ss) => {
                const fileUrl = `${IMAGE_BASE}${ss.file_url}`;
                const isVideo =
                  ss.file_type === "video" ||
                  /\.(mp4|mov|avi|mkv|webm)$/i.test(ss.file_url);

                return (
                  <Grid item xs={12} sm={6} md={4} lg={2.4} key={ss.id}>
                    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                      {isVideo ? (
                        <CardMedia
                          component="video"
                          src={fileUrl}
                          controls
                          crossOrigin="anonymous"
                          sx={{
                            height: 160,
                            objectFit: "cover",
                            cursor: "pointer",
                          }}
                          onClick={() => setPreviewFile({ type: "video", url: fileUrl })}
                        />
                      ) : (
                        <CardMedia
                          component="img"
                          image={fileUrl}
                          alt={ss.name || "screenshot"}
                          crossOrigin="anonymous"
                          sx={{
                            height: 160,
                            objectFit: "cover",
                            cursor: "pointer",
                          }}
                          onClick={() => setPreviewFile({ type: "image", url: fileUrl })}
                        />
                      )}

                      <CardContent
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "0px",
                          paddingBottom: "0px",
                        }}
                      >
                        <Tooltip title="Change Status" placement="top">
                          <Switch
                            checked={ss.status === 1}
                            onChange={() => toggleStatus(ss)}
                            sx={{ color: "#D78F03" }}
                          />
                        </Tooltip>

                        <Tooltip title="Delete" placement="top">
                          <IconButton
                            sx={{ color: "#D78F03" }}
                            onClick={() => deleteScreenshot(ss.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </CardContent>

                      <CardContent sx={{ textAlign: "center", pt: 0 }}>
                        <Box
                          sx={{
                            fontSize: "0.9rem",
                            fontWeight: 500,
                            color: "#333",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {ss.name
                            ? ss.name.replace(/\.(png|jpg|jpeg|webp|mp4|mov|avi|mkv|webm)$/i, "")
                            : "Untitled"}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })
            ) : (
              <Box sx={{ textAlign: "center", width: "100%", py: 4 }}>
                No screenshots found
              </Box>
            )}
          </Grid>
        )}
      </CardContent>

      {/* Preview Modal */}
      <Modal
        open={!!previewFile}
        onClose={() => setPreviewFile(null)}
        sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <div
          onClick={() => setPreviewFile(null)}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
            height: "100%",
          }}
        >
          {previewFile?.type === "video" ? (
            <video
              src={previewFile.url}
              controls
              crossOrigin="anonymous"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "90%",
                maxHeight: "90%",
                borderRadius: "8px",
              }}
            />
          ) : (
            <img
              src={previewFile?.url}
              alt="Preview"
              crossOrigin="anonymous"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "90%",
                maxHeight: "90%",
                objectFit: "contain",
                borderRadius: "8px",
              }}
            />
          )}
        </div>
      </Modal>
    </Card>
  );
};

export default ScreenshotList;
