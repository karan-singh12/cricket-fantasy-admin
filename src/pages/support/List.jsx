import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SupportServices from "../../services/supportqueryService";
import errorHandler from "../../utils/errorHandler";
import { debounce } from "lodash";
import { Helmet } from "react-helmet-async";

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
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";

import DataTable from "react-data-table-component";
import CustomLoader from "../../components/CustomLoader";
import userService from "../../services/usersService";

const SupportList = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pageSize, setPageSize] = useState(10);
  const [status, setStatus] = useState([]);
  const [searchItem, setSearchItem] = useState("");
  const [userNames, setUserNames] = useState({});

  const fetchSupportServicesList = async (query = "") => {
    const body = {
      searchItem: query,
      pageNumber: currentPage,
      pageSize,
      status,
    };

    try {
      setLoading(true);
      const res = await SupportServices.getAll(body);
      const results = res?.data?.data?.result || [];

      const userNameMap = { ...userNames };
      const uniqueUserIds = [...new Set(results.map((item) => item.user_id))];

      await Promise.all(
        uniqueUserIds.map(async (id) => {
          if (id && !userNameMap[id]) {
            try {
              const userRes = await userService.getById({ id });
              userNameMap[id] = userRes?.data?.data?.name || "NA";
            } catch {
              userNameMap[id] = "NA";
            }
          }
        })
      );

      setUserNames(userNameMap);
      setData(results);
      setTotalPages(res?.data?.data?.totalRecords || 0);
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupportServicesList(searchItem);
  }, [currentPage, pageSize, status]);

  const truncateText = (text, length = 20) => {
  if (!text) return "NA";
  return text.length > length ? text.substring(0, length) + "..." : text;
};

const columns = [
  {
    name: "S.No.",
    width: "100px",
    center: true,
    cell: (row, index) => (currentPage - 1) * pageSize + index + 1,
  },
  {
    name: "Type",
    sortField: "type",
    sortable: true,
    width: "150px",
    selector: (row) => row?.type || "NA",
  },
  {
    name: "User",
    sortField: "user_id",
    sortable: true,
    width: "140px",
    selector: (row) => userNames[row?.user_id] || "NA",
  },
  {
    name: "User Phone",
    sortField: "user_phone",
    sortable: true,
    width: "140px",
    selector: (row) => row?.user_phone || "NA",
  },
  {
    name: "Message",
    sortField: "message",
    sortable: true,
    width: "180px",
    selector: (row) => truncateText(row?.message, 25),
  },
  {
    name: "Response",
    sortField: "response",
    sortable: true,
    width: "290px",
    selector: (row) => truncateText(row?.response || "Not Resolved Yet!", 25),
  },
  {
    name: "Created Date",
    sortField: "created_at",
    sortable: true,
    width: "180px",
    selector: (row) =>
      row?.created_at
        ? new Date(row.created_at).toLocaleDateString("en-US")
        : "NA",
  },
  {
    name: "Status",
    center: true,
    width: "120px",
    selector: (row) =>
      row?.status === 1
        ? "Active"
        : row?.status === 2
        ? "Resolved"
        : "Inactive",
  },
  {
    name: "Action",
    right: true,
    width: "150px",
    cell: (row) => (
      <Tooltip title="View">
        <IconButton
          sx={{ color: "#D78F03" }}
          onClick={() => navigate(`/support/view/${row.id}`)}
        >
          <VisibilityIcon />
        </IconButton>
      </Tooltip>
    ),
  },
];


  const debouncedSearch = useCallback(
    debounce((query) => fetchSupportServicesList(query), 400),
    [currentPage, pageSize, status]
  );

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

  const handlePageChange = (page) => setCurrentPage(page);

  return (
    <Box>
      <Helmet>
        <title>Support Queries</title>
      </Helmet>

      <Card>
        <CardHeader
          titleTypographyProps={{ variant: "h4" }}
          title="Support Queries"
        />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            pr: 2,
            pb: 1,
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
                    aria-label="clear-search"
                    onClick={() => {
                      setSearchItem("");
                      fetchSupportServicesList("");
                    }}
                  >
                    <CloseIcon />
                  </IconButton>
                </InputAdornment>
              )
            }
          />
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
            paginationTotalRows={totalPages}
            onChangePage={handlePageChange}
            paginationPerPage={pageSize}
            paginationRowsPerPageOptions={[5, 10, 20, 50]}
            onChangeRowsPerPage={(currentRowsPerPage) =>
              setPageSize(currentRowsPerPage)
            }
            progressPending={loading}
            progressComponent={<CustomLoader />}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default SupportList;
