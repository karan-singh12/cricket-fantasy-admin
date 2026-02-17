import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Input,
  InputAdornment,
  Tooltip,
} from "@mui/material";
import { Helmet } from "react-helmet-async";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import SmartToyIcon from "@mui/icons-material/SmartToy";

import DataTable from "react-data-table-component";
import { Loader } from "../../components/CustomLoader";
import { useNavigate } from "react-router-dom";
import { debounce } from "lodash";
import teamsManagerService from "../../services/teamsManagerService";
import errorHandler from "../../utils/errorHandler";
import botuserService from "../../services/botusersService";

const TeamsManagerListbot = () => {
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loaderDelay, setLoaderDelay] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchItem, setSearchItem] = useState("");

  const [apiPayload, setApiPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    searchItem: "",
  });

  const fetchTeams = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoaderDelay(false);
      const res = await botuserService.myteams(apiPayload);

      if (res.status === 200) {
        setData(res?.data?.data?.data || []);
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
    fetchTeams();
  }, [fetchTeams]);

  const debouncedSearch = useCallback(
    debounce((query) => {
      setApiPayload((prev) => ({
        ...prev,
        searchItem: query,
        pageNumber: 1,
      }));
      setCurrentPage(1);
    }, 500),
    []
  );

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

  const clearSearch = () => {
    setSearchItem("");
    setApiPayload((prev) => ({
      ...prev,
      searchItem: "",
      pageNumber: 1,
    }));
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setApiPayload((prev) => ({
      ...prev,
      pageNumber: page,
    }));
  };

  const handlePerRowsChange = (newPerPage, page) => {
    setPageSize(newPerPage);
    setCurrentPage(1);
    setApiPayload((prev) => ({
      ...prev,
      pageSize: newPerPage,
      pageNumber: 1,
    }));
  };



  const columns = [
    {
      name: "S.No.",
      width: "80px",
      center: true,
      cell: (row, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      name: "User Name",
      selector: (row) => row.user_name || "NA",
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "User Email",
      selector: (row) => row.user_email || "NA",
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Team Name",
      selector: (row) => row.fantasy_team_name || "NA",
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Total Points",
      selector: (row) => Math.floor(row.total_points ?? 0),
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Match",
      selector: (row) => `${row.team1_short_name} vs ${row.team2_short_name}`,
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Status",
      selector: (row) => (row.team_status === 0 ? "inactive" : "active"),
      sortable: true,
      grow: 2,
      wrap: true,
      minWidth: "120px",
    },

    {
      name: "Action",
      center: true,
      minWidth: "160px",
      cell: (row) => (
        <Tooltip title="View" placement="top">
          <IconButton
            sx={{ color: "#D78F03" }}
            color="primary"
            onClick={() =>
              navigate(`/teamsmanagerbot/view/${row?.fantasy_team_id}`)
            }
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
        <title>All Bot Teams</title>
      </Helmet>

      <Card>
        <CardHeader
          title="All Bot Teams"
          titleTypographyProps={{ variant: "h4" }}
        />

        <Box sx={{ display: "flex", justifyContent: "flex-end", p: 2 }}>
          <Input
            value={searchItem}
            placeholder="Search Fantasy Teams..."
            onChange={handleSearchChange}
            endAdornment={
              searchItem && (
                <InputAdornment position="end">
                  <IconButton onClick={clearSearch}>
                    <CloseIcon sx={{ color: "black" }} />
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
            paginationRowsPerPageOptions={[5, 10, 20, 50]}
            onChangeRowsPerPage={handlePerRowsChange}
            progressPending={isLoading || !loaderDelay}
            progressComponent={<Loader />}
            noDataComponent="No Teams found"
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
    </>
  );
};

export default TeamsManagerListbot;
