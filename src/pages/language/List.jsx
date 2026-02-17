import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import languageService from "../../services/languageService";
import { toast } from "react-toastify";
import errorHandler from "../../utils/errorHandler";
import { getSrno } from "../../utils/helpers";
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
import { Helmet } from "react-helmet-async";

import DataTable from "react-data-table-component";
import CustomLoader from "../../components/CustomLoader";
import { EditOutlined } from "@mui/icons-material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";

import { debounce } from "lodash";

const LanguageList = () => {
  const navigate = useNavigate();

  const [currentStatus, setCurrentStatus] = useState(null);
  const [statusId, setStatusId] = useState("");
  const [show, setShow] = useState(false);
  const [warning, setWarning] = useState("");
  const [refresh, setRefresh] = useState(false);

  const [paginData, setPaginData] = useState({
    totalCount: 0,
    data: [],
  });
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchItem, setSearchItem] = useState("");
  const [totalPages, setTotalPages] = useState(0);

  const [payload, setPayload] = useState({
    page: 1,
    limit: 10,
    search: "",
  });

  const fetchlanguageList = async (query) => {
    const apiPayload = {
      page: payload.page,
      limit: payload.limit,
      search: query || payload.search,
    };

    try {
      setLoading(true);
      let res = await languageService.getAll(apiPayload);

  

      setPaginData({
        data: res?.data.data.data,
        totalCount: parseInt(res?.data?.data.total_records),
      });
      setTotalPages(res?.data?.data.total_pages);
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleChecked = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      const res = await languageService.changeStatus({
        id,
        status: newStatus,
      });

      if (res.status === 200) {
        toast.success(
          `Language ${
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

  const columns = [
    {
      name: "Sr. No.",
      cell: (row, index) => getSrno(payload.page, payload.limit, index),
      grow: 0.6,
    },
    {
      name: "Name",
      sortField: "name",
      sortable: true,
      selector: (row) => row?.name || "NA",
    },
    {
      name: "Language Type",
      sortField: "language_type",
      sortable: true,
      selector: (row) => row?.language_type || "NA",
    },

    // {
    //   name: "Status",
    //   sortField: "status",
    //   sortable: true,
    //   selector: (row) => (Number(row?.status) === 1 ? "Active" : "InActive"),
    // }
    {
      name: "Status",
      sortField: "status",
      center: true,
      sortable: true,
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
                      row.status === 0 ? "Activate" : "Deactivate"
                    } this language?`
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

    // {
    //   name: "Created date",
    //   sortField: "createdAt",
    //   sortable: true,
    //   selector: (row) => (row?.createdAt ? new Date(row.createdAt).toLocaleDateString("en-US") : "NA"),

    // },
    {
      name: "Action",
      right: true,
      cell: (row) => (
        <>
          <Tooltip title="Edit" placement="left">
            <IconButton
            sx={{ color: "#D78F03" }}
              color="primary"
              onClick={() => {
                navigate(`/language/edit/${row.id}`);
              }}
            >
              <EditOutlined />
            </IconButton>
          </Tooltip>

          <Tooltip title="View" placement="top" leaveDelay={50}>
            <IconButton
            sx={{ color: "#D78F03" }}
              color="primary"
              onClick={() => {
                navigate(`/language/view/${row.id}`);
              }}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];
  const handleSort = (column, sortDirection) => {
    const srt = {
      [column.sortField]: sortDirection === "asc" ? -1 : 1,
    };
    setPayload((prev) => ({
      ...prev,
      sortObject: srt,
    }));
  };
    const debouncedSearch = useCallback(
    debounce((query) => {
      setPayload(prev => ({
        ...prev,
        search: query,
        page: 1, 
      }));
    }, 400),
    []
  );



  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

const handlePageChange = (page) => {
    setPayload(prev => ({
      ...prev,
      page: page,
    }));
  };

  const handleRowsPerPageChange = (newLimit, page) => {
    setPayload(prev => ({
      ...prev,
      limit: newLimit,
      page: 1, 
    }));
  };

  const handleClearSearch = () => {
    setSearchItem("");
    setPayload(prev => ({
      ...prev,
      search: "",
      page: 1,
    }));
  };

 useEffect(() => {
    fetchlanguageList();
  }, [payload ,refresh]);

 
  return (
    <div>
      <Card>
        <Helmet>
          <title>All Languages</title>
        </Helmet>
        <CardHeader
          titleTypographyProps={{ variant: "h4" }}
          title="Languages List"
        />
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 2,
            px: 3,
            pt: 1,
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
                    onClick={handleClearSearch}
                  >
                    <CloseIcon />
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
            onClick={() => navigate("/language/add")}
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
            paginationTotalRows={paginData.totalCount}
            onChangePage={handlePageChange}
            paginationPerPage={payload.limit}
            paginationRowsPerPageOptions={[5, 10, 20, 50]}
            onChangeRowsPerPage={handleRowsPerPageChange}
            progressPending={loading}
            onSort={handleSort}
            progressComponent={<CustomLoader />}
          />
        </CardContent>
        <Dialog
          open={show}
          onClose={() => setShow(false)}
          className="popupbox-statis"
        >
          <DialogTitle>{warning}</DialogTitle>
          <DialogActions className="status-box-action">
            <Button
              variant="outlined"
              sx={{backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white", // darker shade for hover
            },}}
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
              sx={{backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white", // darker shade for hover
            },}}
              onClick={() => setShow(false)}
              color="primary"
            >
              No
            </Button>
          </DialogActions>
        </Dialog>
      </Card>
    </div>
  );
};

export default LanguageList;
