import React, { useEffect, useState } from "react";
import faqService from "../../services/faqService";
import errorHandler from "../../utils/errorHandler";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Dialog,
  DialogActions,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  IconButton,
  Switch,
  Tooltip,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNavigate } from "react-router-dom";
import { EditOutlined } from "@mui/icons-material";
import { Helmet } from "react-helmet-async";
import DataTable from "react-data-table-component";
import { Loader } from "../../components/CustomLoader";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import DeleteIcon from "@mui/icons-material/Delete";

const ListAllFaq = () => {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [show, setShow] = useState(false);
  const [warning, setWarning] = useState("");
  const [currentStatus, setCurrentStatus] = useState(null);
  const [statusId, setStatusId] = useState("");

  const [paginData, setPaginData] = useState({
    totalCount: 0,
    data: [],
  });

  // Payload matches your API's expected format
  const [payload, setPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    searchItem: "",
    status: [],
  });

  // Fetch FAQs
  const fetchAllFaqs = async () => {
    try {
      setIsLoading(true);
      const res = await faqService.getAll(payload);
      if (res.status === 200 && res.data?.data) {
        setPaginData({
          data: res.data.data.result || [],
          totalCount: res.data.data.totalRecords || 0,
        });
      }
    } catch (err) {
      errorHandler(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllFaqs();
  }, [payload, refresh]);

  // Toggle status
  const toggleChecked = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      const res = await faqService.changeStatus({
        id,
        status: newStatus,
      });

      if (res.status === 200) {
        toast.success(
          `FAQ ${currentStatus === 1 ? "deactivated" : "activated"} successfully`
        );
        setRefresh((prev) => !prev);
      } else {
        toast.error(res?.data?.message, { toastId: "error" });
      }
    } catch (err) {
      errorHandler(err);
    }
  };

  // Delete FAQ
  const deleteData = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to delete this FAQ!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#D78F03",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await faqService.delete({ id });
          if (res?.status === 200) {
            toast.success(res?.data?.message, { toastId: "success" });
            setPaginData((prev) => ({
              ...prev,
              data: prev.data.filter((item) => item.id !== id),
              totalCount: prev.totalCount - 1,
            }));
          } else {
            toast.error(res?.data?.message, { toastId: "error" });
          }
        } catch (error) {
          errorHandler(error);
        }
      }
    });
  };

  // Table columns
  const columns = [
    {
      name: "S.No.",
      width: "80px",
      center: true,
      cell: (row, index) =>
        (payload.pageNumber - 1) * payload.pageSize + index + 1,
    },
    {
      name: "Title",
      selector: (row) => row?.title,
      sortable: true,
     
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Description",
      selector: (row) => row?.description,
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Created date",
      sortField: "createdAt",
      sortable: true,
      selector: (row) =>
        row?.createdAt
          ? new Date(row.createdAt).toLocaleDateString("en-US")
          : "NA",
    },
    {
      name: "Status",
      center: true,
      cell: (row) => (
        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={row.status === 1}
                onClick={() => {
                  setShow(true);
                  setCurrentStatus(row.status);
                  setStatusId(row.id);
                  setWarning(
                    `Are you sure you want to ${
                      row.status === 0 ? "Activate" : "Deactivate"
                    } this FAQ?`
                  );
                }}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": {
                    color: "#D78F03",
                  },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    backgroundColor: "#D78F03",
                  },
                }}
              />
            }
          />
        </FormGroup>
      ),
    },
    {
      name: "Action",
      center: true,
      grow: 1,
      minWidth: "160px",
      cell: (row) => (
        <>
          <Tooltip title="View">
            <IconButton
              sx={{ color: "#D78F03" }}
              onClick={() => navigate(`/faqs/view/${row.id}`)}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton
              sx={{ color: "#D78F03" }}
              onClick={() => navigate(`/faqs/edit/${row.id}`)}
            >
              <EditOutlined />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              sx={{ color: "#D78F03" }}
              onClick={() => deleteData(row?.id)}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  return (
    <div>
      <Helmet>
        <title>All FAQ's</title>
      </Helmet>
      <Card>
        <CardHeader titleTypographyProps={{ variant: "h4" }} title="All FAQ's" />
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <Button
            size="large"
            variant="contained"
            sx={{ ml: 3, mr: 3 }}
            onClick={() => navigate("/faqs/add")}
          >
            Add
          </Button>
        </Box>
        <CardContent>
          <DataTable
            customStyles={{
              headCells: {
                style: { fontSize: "15px", fontWeight: "bold" },
              },
            }}
            columns={columns}
            data={paginData.data}
            pagination
            paginationServer
            paginationTotalRows={paginData.totalCount}
            paginationPerPage={payload.pageSize}
            paginationRowsPerPageOptions={[5,10, 20, 50]}
            onChangeRowsPerPage={(newPageSize) =>
              setPayload((prev) => ({
                ...prev,
                pageSize: newPageSize,
                pageNumber: 1,
              }))
            }
            onChangePage={(newPage) =>
              setPayload((prev) => ({
                ...prev,
                pageNumber: newPage,
              }))
            }
            progressPending={isLoading}
            progressComponent={<Loader />}
            className="custom"
          />
        </CardContent>

        {/* Status change confirmation */}
        <Dialog open={show} onClose={() => setShow(false)}>
          <DialogTitle>{warning}</DialogTitle>
          <DialogActions>
            <Button
              variant="outlined"
              sx={{ backgroundColor: "#D78F03", color: "white" }}
              onClick={() => {
                toggleChecked(statusId, currentStatus);
                setShow(false);
              }}
            >
              Yes
            </Button>
            <Button
              variant="outlined"
              sx={{ backgroundColor: "#D78F03", color: "white" }}
              onClick={() => setShow(false)}
            >
              No
            </Button>
          </DialogActions>
        </Dialog>
      </Card>
    </div>
  );
};

export default ListAllFaq;
