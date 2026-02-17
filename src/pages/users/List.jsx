import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Dialog,
  DialogActions,
  DialogTitle,
  DialogContent,
  TextField,
  FormControlLabel,
  FormGroup,
  IconButton,
  Input,
  InputAdornment,
  Switch,
  Tooltip,
} from "@mui/material";
import Swal from "sweetalert2";
import DeleteIcon from "@mui/icons-material/Delete";
import React, { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import { Loader } from "../../components/CustomLoader";
import errorHandler from "../../utils/errorHandler";
import { getSrno } from "../../utils/helpers";
import { toast } from "react-toastify";
import { EditOutlined } from "@mui/icons-material";
import userService from "../../services/usersService";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Helmet } from "react-helmet-async";
import { debounce } from "lodash";
import CloseIcon from "@mui/icons-material/Close";

export default function UserList() {
  const navigate = useNavigate();

  const [currentStatus, setCurrentStatus] = useState(null);
  const [statusId, setStatusId] = useState("");
  const [show, setShow] = useState(false);
  const [warning, setWarning] = useState("");
  const [refresh, setRefresh] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchItem, setSearchItem] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const [paginData, setPaginData] = useState({
    data: [],
    totalCount: 0,
  });
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    search: "",
    status: [],
  });

  // 🔹 Referral Modal States
  const [openReferralModal, setOpenReferralModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [bonus, setBonus] = useState("");

  const fetchInstitutionList = async (query) => {
    const payload = {
      pageSize: pageSize,
      pageNumber: currentPage,
      searchItem: query || searchItem,
      sortObject: { createdAt: -1 },
    };
    try {
      setLoading(true);
      let res = await userService.getAll(payload);

      setPaginData({
        data: res?.data?.data.result,
        totalCount: res?.data?.data.result?.totalNumberOfTemplates,
      });
      setTotalPages(res?.data?.data?.totalRecords);
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((query) => fetchInstitutionList(query), 500),
    [currentPage, pageSize]
  );

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    setCurrentPage(1);
    debouncedSearch(query);
  };

  const handleClearSearch = () => {
    setSearchItem("");
    setCurrentPage(1);
    fetchInstitutionList("");
  };

  useEffect(() => {
    fetchInstitutionList();
  }, [currentPage, pageSize, refresh, searchItem]);

  const deleteData = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this record!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "theme.palette.text.secondary",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await userService.delete({ id });
          if (res?.status === 200) {
            toast.success(res?.data?.message, { toastId: "success" });
            setPaginData((prev) => {
              const updatedData = (prev.data || []).filter(
                (item) => item.id !== id
              );
              return {
                ...prev,
                data: updatedData,
                totalCount: prev.totalCount - 1,
              };
            });
          } else {
            toast.error(res?.data?.message, { toastId: "error" });
          }
        } catch (error) {
          errorHandler(error);
        }
      }
    });
  };

  const toggleChecked = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      const res = await userService.changeStatus({
        id,
        status: newStatus,
      });

      if (res.status === 200) {
        toast.success(
          `User ${
            currentStatus == 1 ? "deactivated" : "activated"
          } successfully`
        );
        setRefresh(!refresh);
      } else {
        toast.error(res?.data?.message, { toastId: "error" });
      }
    } catch (err) {
      errorHandler(err);
    }
  };


  const generateReferral = async (userId, bonus) => {
    try {
      const res = await userService.generatereferall({
        userId,
        bonus,
      });
      if (res?.data?.status) {
        toast.success(`Referral Code Generated Successfully!`);
        setRefresh(!refresh);
      } else {
        toast.error(res?.data?.message || "Failed to generate referral code");
      }
    } catch (error) {
      errorHandler(error);
      toast.error("Something went wrong");
    }
  };


  const columns = [
    {
      name: "Sr. No.",
      cell: (row, index) =>
        getSrno(payload.pageNumber, payload.pageSize, index),
      grow: 0.6,
    },
    { name: "Name", selector: (row) => row?.name || "NA", sortable: true },
    { name: "Email", selector: (row) => row?.email || "NA", sortable: true },
    { name: "phone", selector: (row) => row?.phone || "NA", sortable: true },
    {
      name: "Referral Code",
      selector: (row) => row?.referral_code || "NA",
      sortable: true,
    },
    {
      name: "Referral Bonus",
      center: true,
      cell: (row) =>
        row?.referral_code ? (
          row?.referral_bonus ?? 0
        ) : (
          <Button
            variant="outlined"
            size="small"
            sx={{
              borderColor: "#D78F03",
              color: "#D78F03",
              textTransform: "none",
              fontSize: "0.8rem",
              "&:hover": {
                backgroundColor: "#D78F03",
                color: "white",
              },
            }}
            onClick={() => {
              setSelectedUser(row.id);
              setOpenReferralModal(true);
            }}
          >
            Generate Referral
          </Button>
        ),
    },
    {
      name: "Status",
      center: true,
      cell: (row) => (
        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={row.status}
                onClick={() => {
                  setShow(true);
                  setCurrentStatus(row.status);
                  setStatusId(row.id);
                  setWarning(
                    `Are you sure you want to ${
                      row.status == 0 ? "Activate" : "Deactivate"
                    } this User?`
                  );
                }}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#D78F03" },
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
      right: true,
      cell: (row) => (
        <>
          <Tooltip title="Edit">
            <IconButton
              sx={{ color: "#D78F03" }}
              onClick={() => navigate(`/users/edit/${row.id}`)}
            >
              <EditOutlined />
            </IconButton>
          </Tooltip>
          <Tooltip title="View">
            <IconButton
              sx={{ color: "#D78F03" }}
              onClick={() => navigate(`/users/view/${row.id}`)}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              sx={{ color: "#D78F03" }}
              onClick={() => deleteData(row.id)}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  return (
    <Card>
      <Helmet>
        <title>All User</title>
      </Helmet>
      <CardHeader titleTypographyProps={{ variant: "h4" }} title="Users List" />
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
        <Input
          value={searchItem}
          placeholder="Search"
          onChange={handleSearchChange}
          endAdornment={
            searchItem && (
              <InputAdornment position="end">
                <IconButton onClick={handleClearSearch}>
                  <CloseIcon />
                </IconButton>
              </InputAdornment>
            )
          }
          sx={{ minWidth: 250 }}
        />
        <Button
          variant="contained"
          sx={{ ml: 3, backgroundColor: "#D78F03", color: "white" }}
          onClick={() => navigate("/users/add")}
        >
          Add
        </Button>
      </Box>
      <CardContent>
        <DataTable
          columns={columns}
          data={paginData?.data}
          pagination
          paginationServer
          paginationTotalRows={totalPages}
          onChangePage={(page) => setCurrentPage(page)}
          paginationPerPage={pageSize}
          onChangeRowsPerPage={(rows) => {
            setPageSize(rows);
            setCurrentPage(1);
          }}
          progressPending={loading}
          onSort={(col, dir) => {
            setPayload((prev) => ({
              ...prev,
              sortObject: { [col.sortField]: dir === "asc" ? -1 : 1 },
            }));
          }}
          progressComponent={<Loader />}
        />
      </CardContent>

      {/* 🔹 Referral Bonus Modal */}
      <Dialog
        open={openReferralModal}
        onClose={() => setOpenReferralModal(false)}
      >
        <DialogTitle>Generate Referral Code</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Bonus Amount"
            type="number"
            fullWidth
            value={bonus}
            onChange={(e) => setBonus(parseInt(e.target.value) || 0)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReferralModal(false)}>Cancel</Button>
          <Button
            sx={{
              backgroundColor: "#D78F03",
              color: "white",
              "&:hover": { backgroundColor: "#D78F03" },
            }}
            onClick={() => {
              generateReferral(selectedUser, bonus);
              setOpenReferralModal(false);
              setBonus(0);
            }}
          >
            Generate
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
