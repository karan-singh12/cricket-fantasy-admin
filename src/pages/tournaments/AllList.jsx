import {
  Box,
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
  Button
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { toast } from "react-toastify";
import CloseIcon from "@mui/icons-material/Close";
import { debounce } from "lodash";
import tournamentsService from "../../services/tournaments";
import errorHandler from "../../utils/errorHandler";
import { Loader } from "../../components/CustomLoader";

const TournamentList = () => {
  const navigate = useNavigate();

  // State for data and loading
  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loaderDelay, setLoaderDelay] = useState(false);

  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // State for search
  const [searchItem, setSearchItem] = useState("");

  // State for status dialog
  const [statusId, setStatusId] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");

  // Payload that will be sent to API
  const [apiPayload, setApiPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    searchItem: ""
  });

  // Fetch tournaments data
  const fetchTournaments = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoaderDelay(false);
      
    
      
      const res = await tournamentsService.getAll(apiPayload);

      if (res.status === 200) {
        setData(res?.data?.data?.result || []);
        setTotalCount(res?.data?.data?.totalRecords || 0);
      }
    } catch (error) {
      errorHandler(error);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
        setLoaderDelay(true);
      }, 500);
    }
  }, [apiPayload]);

  useEffect(() => {
    fetchTournaments();
  }, [fetchTournaments]);

  // Handle status change confirmation
  const confirmStatusChange = (row) => {
    setStatusId(row.id);
    setDialogMessage(
      `Are you sure you want to ${row.status ? "deactivate" : "activate"} this tournament?`
    );
    setShowDialog(true);
  };

  // Execute status change
  const handleStatusChange = async () => {
    try {
      const res = await tournamentsService.changeStatus({ id: statusId });
      if (res.status === 200) {
        toast.success(res.data.message);
        fetchTournaments(); // Refresh the data
      }
    } catch (error) {
      errorHandler(error);
    } finally {
      setShowDialog(false);
    }
  };

  // Search handlers
  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

  const debouncedSearch = useCallback(
    debounce((query) => {
      setApiPayload(prev => ({
        ...prev,
        searchItem: query,
        pageNumber: 1 // Reset to first page when searching
      }));
      setCurrentPage(1); // Update current page state
    }, 500),
    []
  );

  const clearSearch = () => {
    setSearchItem("");
    setApiPayload(prev => ({
      ...prev,
      searchItem: "",
      pageNumber: 1
    }));
    setCurrentPage(1);
  };

  // Pagination handlers
  const handlePageChange = (page) => {
    setCurrentPage(page);
    setApiPayload(prev => ({
      ...prev,
      pageNumber: page
    }));
  };

  const handlePerRowsChange = (newPerPage, page) => {
    setPageSize(newPerPage);
    setCurrentPage(1);
    setApiPayload(prev => ({
      ...prev,
      pageSize: newPerPage,
      pageNumber: 1
    }));
  };

  // Table columns
  const columns = [
    {
      name: "S.No.",
      width: "80px",
      center: true,
      cell: (row, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      name: "Name",
      selector: row => row.name,
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Status",
      sortField: "status",
      center: true,
      sortable: true,
      cell: row => (
        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={row.status}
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
      center: true,
      grow: 1,
      minWidth: "160px",
      cell: row => (
        <Tooltip title="View" placement="top">
          <IconButton
           sx={{ color: "#D78F03" }}
            color="primary"
            onClick={() => navigate(`viewteam/${row.id}`)}
          >
            <VisibilityIcon />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  return (
    <>
      <Helmet>
        <title>All Tournaments Teams</title>
      </Helmet>
      
      <Card>
        <CardHeader
          titleTypographyProps={{ variant: "h4" }}
          title="All Tournaments Teams"
        />
        
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            p: 2
          }}
        >
          <Input
            value={searchItem}
            placeholder="Search tournaments..."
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
        </Box>
        
        <CardContent>
          <DataTable
            columns={columns}
            data={data}
            pagination
            paginationServer
            paginationTotalRows={totalCount}
            paginationDefaultPage={currentPage}
            onChangePage={handlePageChange}
            paginationPerPage={pageSize}
            paginationRowsPerPageOptions={[5,10, 20, 50]}
            onChangeRowsPerPage={handlePerRowsChange}
            progressPending={isLoading || !loaderDelay}
            progressComponent={<Loader />}
            noDataComponent="No tournaments found"
            customStyles={{
              headCells: {
                style: {
                  fontSize: "15px",
                  fontWeight: "bold",
                },
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Status change confirmation dialog */}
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
            },}} onClick={handleStatusChange} color="primary">
            Confirm
          </Button>
          <Button sx={{backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white", // darker shade for hover
            },}} onClick={() => setShowDialog(false)} color="primary">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TournamentList;