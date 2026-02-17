import React, { useCallback, useEffect, useState } from "react";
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
  Input,
  InputAdornment,
  Switch,
  Tooltip,
} from "@mui/material";
import Swal from "sweetalert2";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import { capitalize } from "../../../utils/helpers";
import { EditOutlined } from "@mui/icons-material";
import errorHandler from "../../../utils/errorHandler";
import { toast } from "react-toastify";
import apiCms from "../../../services/cmsService";
import CustomLoader from "../../../components/CustomLoader";
import { getSrno } from "../../../utils/helpers";
import { Helmet } from "react-helmet-async";
import { debounce } from "lodash";

export default function CMSList() {
  const navigate = useNavigate();
  const [showDialog, setShowDialog] = useState(false);
  const [statusId, setStatusId] = useState("");
  const [currentStatus, setCurrentStatus] = useState(null);
  const [dialogMessage, setDialogMessage] = useState("");
  const [searchItem, setSearchItem] = useState("");

  const [paginData, setPaginData] = useState({
    totalCount: 0,
    data: [],
  });

  const [payload, setPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    searchItem: "",
    status: [],
    sortObject: { createdAt: -1 },
  });

  const [loading, setLoading] = useState(false);

  const fetchCMSList = useCallback(async () => {
    try {
      setLoading(true);
      let res = await apiCms.getAll(payload);

      setPaginData({
        data: res?.data?.data?.result || [],
        totalCount: res?.data?.data?.totalRecords || 0,
      });
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  }, [payload]);

  useEffect(() => {
    fetchCMSList();
  }, [fetchCMSList]);

  const handleSort = (column, sortDirection) => {
    const srt = {
      [column.sortField]: sortDirection === "asc" ? -1 : 1,
    };
    setPayload((prev) => ({
      ...prev,
      sortObject: srt,
    }));
  };

  const deleteData = async (id, slug) => {
    if (slug === "irb-consent-form") {
      toast.error("IRB Consent Form cannot be deleted.", { toastId: "error" });
      return;
    }
    
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "theme.palette.text.secondary",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await apiCms.delete({ id });
          if (res?.status === 200) {
            toast.success(res?.data?.message, { toastId: "success" });
            fetchCMSList(); // Refresh the list
          } else {
            toast.error(res?.data?.message, { toastId: "error" });
          }
        } catch (error) {
          console.error("Error deleting...", error);
          errorHandler(error);
        }
      }
    });
  };

  const toggleChecked = async () => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      const res = await apiCms.changestatus({
        id: statusId,
        status: newStatus,
      });

      if (res.status === 200) {
        toast.success(
          `CMS ${currentStatus === 1 ? "deactivated" : "activated"} successfully`
        );
        fetchCMSList(); // Refresh the list
      } else {
        toast.error(res?.data?.message, { toastId: "error" });
      }
    } catch (err) {
      errorHandler(err);
    } finally {
      setShowDialog(false);
    }
  };

  const confirmStatusChange = (row) => {
    setStatusId(row.id);
    setCurrentStatus(row.status);
    setDialogMessage(
      `Are you sure you want to ${
        row.status === 1 ? "deactivate" : "activate"
      } this CMS?`
    );
    setShowDialog(true);
  };

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

  const debouncedSearch = useCallback(
    debounce((query) => {
      setPayload((prev) => ({
        ...prev,
        searchItem: query,
        pageNumber: 1, // Reset to first page on new search
      }));
    }, 400),
    []
  );

  const clearSearch = () => {
    setSearchItem("");
    setPayload((prev) => ({
      ...prev,
      searchItem: "",
      pageNumber: 1,
    }));
  };

  const columns = [
    {
      name: "Sr. No.",
      cell: (row, index) =>
        getSrno(payload.pageNumber, payload.pageSize, index),
      grow: 0.6,
    },
    {
      name: "Title",
      sortField: "title",
      sortable: true,
      selector: (row) => capitalize(row.title),
    },
    {
      name: "Content Type",
      sortable: true,
      sortField: "contentType",
      selector: (row) => row.contentType,
    },
    {
      name: "Slug",
      sortable: true,
      sortField: "slug",
      selector: (row) => row.slug,
    },
    {
      name: "Status",
      grow: 1,
      minWidth: "120px",
      center: true,
      cell: (row) => (
        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={row.status === 1}
                onChange={() => confirmStatusChange(row)}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": {
                    color: "#D78F03",
                  },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    backgroundColor: "#D78F03",
                  },
                }}
                inputProps={{ "aria-label": "controlled" }}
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
          <Tooltip title="Edit" placement="left">
            <IconButton
            sx={{ color: "#D78F03" }}
              color="primary"
              onClick={() => navigate(`/cms/edit/${row.id}`)}
            >
              <EditOutlined />
            </IconButton>
          </Tooltip>

          <Tooltip title="View" placement="top" leaveDelay={50}>
            <IconButton
            sx={{ color: "#D78F03" }}
              color="primary"
              onClick={() => navigate(`/cms/view/${row.id}`)}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  return (
    <Card>
      <Helmet>
        <title>CMS Management</title>
      </Helmet>

      <CardHeader
        titleTypographyProps={{ variant: "h4" }}
        title="CMS Management"
      />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          p: 2,
        }}
      >
        <Input
          value={searchItem}
          placeholder="Search"
          onChange={handleSearchChange}
          endAdornment={
            searchItem && (
              <InputAdornment position="end">
                <IconButton
                  aria-label="clear search"
                  onClick={clearSearch}
                >
                  <CloseIcon sx={{color:"black"}} />
                </IconButton>
              </InputAdornment>
            )
          }
          sx={{ minWidth: 250 }}
        />
        <Button
          size="large"
          type="submit"
          variant="contained"
          sx={{
            ml: 3,
            mr: 3,
            backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white", // darker shade for hover
            },
          }}
          onClick={() => navigate("/cms/add")}
        >
          Add
        </Button>
      </Box>
      <CardContent>
        <DataTable
          customStyles={{
            headCells: {
              style: {
                fontSize: "15px",
                fontWeight: "bold",
              },
            },
          }}
          columns={columns}
          data={paginData?.data}
          pagination
          paginationServer
          paginationTotalRows={paginData?.totalCount}
          onChangePage={(page) =>
            setPayload((prev) => ({ ...prev, pageNumber: page }))
          }
          paginationPerPage={payload.pageSize}
          paginationRowsPerPageOptions={[5, 10, 20, 50]}
          onChangeRowsPerPage={(newPageSize, newPage) => {
            setPayload((prev) => ({
              ...prev,
              pageSize: newPageSize,
              pageNumber: 1, // Reset to first page when changing page size
            }));
          }}
          progressPending={loading}
          onSort={handleSort}
          progressComponent={<CustomLoader />}
        />
      </CardContent>
      
      
      <Dialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
      >
        <DialogTitle>{dialogMessage}</DialogTitle>
        <DialogActions>
          <Button sx={{backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white", // darker shade for hover
            },}} onClick={toggleChecked} color="primary">
            Yes
          </Button>
          <Button sx={{backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white", // darker shade for hover
            },}} onClick={() => setShowDialog(false)} color="primary">
            No
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}