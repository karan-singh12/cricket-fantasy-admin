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
  TextField,
  Tooltip,
} from "@mui/material";
import { EditOutlined } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";

import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import howToPlayService from "../../services/howToPlayService";
import { toast } from "react-toastify";
import DataTable from "react-data-table-component";
import CustomLoader from "../../components/CustomLoader";
import errorHandler from "../../utils/errorHandler";
import SearchInput from "../../components/SearchInput";
import { debounce } from "lodash";

const HowToPlayList = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [statusId, setStatusId] = useState(null);
  const [currentStatus, setCurrentStatus] = useState(null);
  const [warning, setWarning] = useState("");
  const [refresh, setRefresh] = useState(false);
  const [payload, setPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    search: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchItem, setSearchItem] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [paginData, setPaginData] = useState({ data: [], totalCount: 0 });

  const fetchData = async (query) => {
    const payload = {
      pageSize: pageSize,
      pageNumber: currentPage,
      search: query || searchItem,
    };
    try {
      setLoading(true);
      const res = await howToPlayService.getAll(payload);
    
      setPaginData({
        data: res?.data?.data?.result || [],
        totalCount: res?.data?.data?.totalRecords || 0,
      });
      setTotalPages(res?.data?.data?.totalRecords);
    } catch (err) {
      errorHandler(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [payload, refresh, pageSize, currentPage]);

  const debouncedSearch = useCallback(
    debounce((query) => fetchData(query), 400),
    [currentPage, pageSize]
  );

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const toggleChecked = async (id, status) => {
    try {
      const res = await howToPlayService.changeStatus({ id, status: !status });

      if (res.status === 200) {
        toast.success("Status updated successfully");
        setRefresh(!refresh);
      }
    } catch (err) {
      errorHandler(err);
    }
  };

  const columns = [
    {
      name: "Sr. No.",
      cell: (row, index) =>
        (payload.pageNumber - 1) * payload.pageSize + index + 1,
      grow: 0.4,
    },
    {
      name: "Tab Name",
      selector: (row) => row.tab || "NA",
      sortable: true,
    },
    {
      name: "Status",
      center: true,
      cell: (row) => (
        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={!!row.status}
                onClick={() => {
                  setStatusId(row.id);
                  setCurrentStatus(row.status);
                  setWarning(
                    `Are you sure you want to ${
                      row.status ? "Deactivate" : "Activate"
                    } this tab?`
                  );

                  setShow(true);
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
      cell: (row) => (
        <>
          <Tooltip title="Edit">
            <IconButton
              onClick={() => navigate(`/howtoplay/edit/${row.id}`)}
              sx={{ color: "#D78F03" }}
            >
              <EditOutlined />
            </IconButton>
          </Tooltip>

          <Tooltip title="View">
            <IconButton
              onClick={() => navigate(`/howtoplay/view/${row.id}`)}
              sx={{ color: "#D78F03" }}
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



  return (
    <Card>
      <Helmet>
        <title>How to Play</title>
      </Helmet>
      <CardHeader
        title="How to Play List"
        titleTypographyProps={{ variant: "h4" }}
      />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
        }}
      >
        <TextField
          value={searchItem}
          placeholder="Search"
          onChange={handleSearchChange}
          variant="standard" // no outline
          size="small"
          sx={{ minWidth: 250 }}
          InputProps={{
            endAdornment: searchItem && (
              <InputAdornment position="end">
                <IconButton
                  aria-label="clear search"
                  onClick={() => {
                    setSearchItem("");
                    setCurrentPage(1);
                    setPayload({
                      pageSize: 10,
                      pageNumber: 1,
                      search: "",
                    });
                    fetchData("");
                  }}
                >
                  <CloseIcon sx={{ color: "black" }} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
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
          onClick={() => navigate("/howtoplay/add")}
        >
          Add
        </Button>
      </Box>
      <CardContent>
        <DataTable
          columns={columns}
          data={paginData.data}
          pagination
          paginationServer
          paginationTotalRows={totalPages}
          onChangePage={handlePageChange}
          paginationRowsPerPageOptions={[5, 10, 20, 50]}
          paginationPerPage={payload.pageSize}
          onChangeRowsPerPage={(currentRowsPerPage, currentPage) => {
            setPageSize(currentRowsPerPage);
            setCurrentPage(1);
          }}
          onSort={handleSort}
          progressPending={loading}
          progressComponent={<CustomLoader />}
        />
      </CardContent>

      <Dialog open={show} onClose={() => setShow(false)}>
        <DialogTitle>{warning}</DialogTitle>
        <DialogActions>
          <Button
            variant="outlined"
            sx={{
              backgroundColor: "#D78F03",
              color: "white",
              ":hover": {
                backgroundColor: "#D78F03",
                color: "white", // darker shade for hover
              },
            }}
            onClick={() => {
              toggleChecked(statusId, currentStatus);
              setShow(false);
            }}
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
                color: "white", // darker shade for hover
              },
            }}
            onClick={() => setShow(false)}
          >
            No
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

export default HowToPlayList;
