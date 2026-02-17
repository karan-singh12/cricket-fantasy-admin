import React, { useEffect, useState, useCallback } from "react";
import { debounce } from "lodash";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Input,
  InputAdornment,
  Tooltip,
  Dialog,
  DialogActions,
  DialogTitle,
  FormGroup,
  FormControlLabel,
  Switch,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DataTable from "react-data-table-component";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { bannerServices } from "../../services/bannerService";
import errorHandler from "../../utils/errorHandler";

import ViewBanner from "./View";
import { useNavigate } from "react-router-dom";
import { EditOutlined } from "@mui/icons-material";
import { Loader } from "../../components/CustomLoader";

const BannerList = () => {
  const navigate = useNavigate();
  const [searchItem, setSearchItem] = useState("");
  const [data, setData] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [status, setStatus] = useState([]);
  const [show, setShow] = useState(false);
  const [warning, setWarning] = useState("");
  const [currentStatus, setCurrentStatus] = useState(null);
  const [statusId, setStatusId] = useState("");
  const [refresh, setRefresh] = useState(false);
  const [modalShow, setModalShow] = useState(false);
  const [viewId, setViewId] = useState("");
  const [isdelete, setIsDelete] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [loaderDelay, setLoaderDelay] = useState(false);

  const fetchUsers = async (query = "", page = 1, size = 10) => {
    const body = {
      searchItem: query,
      pageNumber: page,
      pageSize: size,
      status: status,
    };
    try {
      setIsLoading(true);
      setLoaderDelay(false);
      const res = await bannerServices.getBanner(body);

      setTimeout(() => {
        if (res.status === 200) {
          setData(res?.data?.data?.result);
          setTotalRows(res?.data?.data?.totalRecords || 0);
          setCurrentPage(res?.data?.data?.pageNumber || page);
          setPageSize(res?.data?.data?.pageSize || size);
        }
        setLoaderDelay(true);
      }, 500);
    } catch (err) {
      setData([]);
      errorHandler(err);
      setLoaderDelay(false);
    } finally {
      setIsLoading(false);
      setLoaderDelay(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((query) => {
      fetchUsers(query, 1, pageSize);
    }, 400),
    [pageSize, status]
  );

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchUsers(searchItem, page, pageSize);
  };

  const handlePerRowsChange = (newPageSize, page) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
    fetchUsers(searchItem, 1, newPageSize);
  };

  const deleteData = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to delete this banner!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "theme.palette.text.secondary",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setIsDelete(true);
          const res = await bannerServices.deleteBanner({ id });

          if (res?.status === 200) {
            toast.success(res?.data?.message, { toastId: "success" });
            // Reload current page after deletion
            fetchUsers(searchItem, currentPage, pageSize);
            setIsDelete(false);
          } else {
            toast.error(res?.data?.message, { toastId: "error" });
            setIsDelete(false);
          }
        } catch (error) {
          console.error("Error deleting...", error);
          errorHandler(error);
          setIsDelete(false);
        }
      }
    });
  };

  const toggleChecked = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      const res = await bannerServices.changeStatus({
        id,
        status: newStatus,
      });

      if (res.status === 200) {
        toast.success(
          `Banner ${
            currentStatus === 1 ? "deactivated" : "activated"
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

  // Initial load and refresh on status change or delete
  useEffect(() => {
    fetchUsers(searchItem, currentPage, pageSize);
  }, [refresh, isdelete]);

  const columns = [
    {
      name: "S.No.",
      width: "80px",
      center: true,
      cell: (row, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      name: "Name",
      selector: (row) => row.name,
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "150px",
    },
    {
      name: "Description",
      selector: (row) => row.description,
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "150px",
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
                onClick={() => {
                  setShow(true);
                  setCurrentStatus(row.status);
                  setStatusId(row.id);
                  setWarning(
                    `Are you sure you want to ${
                      row.status === 0 ? "Activate" : "Deactivate"
                    } this Banner?`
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
                inputProps={{ "aria-label": "controlled" }}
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
          <Tooltip title="View" placement="top">
            <IconButton
              sx={{ color: "#D78F03" }}
              color="primary"
              onClick={() => {
                navigate(`/banners/view/${row.id}`);
              }}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit" placement="top">
            <IconButton
              sx={{ color: "#D78F03" }}
              color="primary"
              onClick={() => {
                navigate(`/banners/edit/${row.id}`);
              }}
            >
              <EditOutlined />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete" placement="top">
            <IconButton
              sx={{ color: "#D78F03" }}
              color="primary"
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
      <CardHeader title="Banner Management" />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          mb: 2,
        }}
      >
        <Input
          value={searchItem}
          placeholder="Search"
          onChange={handleSearchChange}
          endAdornment={
            <InputAdornment position="end">
              <IconButton
                aria-label="clear-search"
                onClick={() => {
                  setSearchItem("");
                  fetchUsers("", 1, pageSize);
                }}
              >
                <CloseIcon sx={{ color: "black" }} />
              </IconButton>
            </InputAdornment>
          }
          sx={{ width: 200 }}
        />
        <Button
          size="large"
          variant="contained"
          sx={{ ml: 3, mr: 3 }}
          onClick={() => navigate("/banners/add")}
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
          data={data}
          pagination
          paginationServer
          paginationTotalRows={totalRows}
          onChangePage={handlePageChange}
          paginationPerPage={pageSize}
          paginationRowsPerPageOptions={[5, 10, 20, 50]}
          onChangeRowsPerPage={handlePerRowsChange}
          progressPending={isLoading || !loaderDelay}
          progressComponent={<Loader />}
          className="custom"
        />
      </CardContent>

      <Dialog open={show} onClose={() => setShow(false)} className="popupbox-statis">
        <DialogTitle>{warning}</DialogTitle>
        <DialogActions className="status-box-action">
          <Button
            sx={{
              backgroundColor: "#D78F03",
              color: "white",
              ":hover": {
                backgroundColor: "#D78F03",
                color: "white",
              },
            }}
            variant="outlined"
            onClick={() => {
              toggleChecked(statusId, currentStatus);
              setShow(false);
            }}
            color="primary"
          >
            Yes
          </Button>
          <Button
            variant="outlined"
            sx={{
              backgroundColor: "#D78F03",
              color: "white",
              ":hover": {
                backgroundColor: "#D78F03",
                color: "white",
              },
            }}
            onClick={() => setShow(false)}
            color="primary"
          >
            No
          </Button>
        </DialogActions>
      </Dialog>

      {modalShow && (
        <ViewBanner show={modalShow} onHide={() => setModalShow(false)} id={viewId} />
      )}
    </Card>
  );
};

export default BannerList;
