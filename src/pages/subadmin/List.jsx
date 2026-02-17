import { Box, Button, Card, CardContent, CardHeader, IconButton, Input, InputAdornment, Tooltip } from "@mui/material";
import Swal from "sweetalert2";
import DeleteIcon from "@mui/icons-material/Delete";
import React, { useCallback, useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import CustomLoader from "../../components/CustomLoader";
import errorHandler from "../../utils/errorHandler";
import { getSrno } from "../../utils/helpers";
import SearchInput from "../../components/SearchInput";
import { toast } from "react-toastify";
import { EditOutlined } from "@mui/icons-material";
import subadmiService from "../../services/subadminservice";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import { debounce } from "lodash";
import { Helmet } from "react-helmet-async";

export default function EmailTemplateLits() {
  const navigate = useNavigate();

  const [paginData, setPaginData] = useState({
    totalCount: 0,
    data: [],
  });
  const [searchItem, setSearchItem] = useState("");
  const [payload, setPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    searchItem: "",
    sortObject: { createdAt: -1 },
  });
  const [loading, setLoading] = useState(false);

  const fetchSubAdminList = async (queryPayload) => {
    try {
      setLoading(true);
      const res = await subadmiService.getAll(queryPayload);
      const result = res?.data?.data;

      setPaginData({
        data: result?.result || [],
        totalCount: result?.totalRecords || 0,
      });
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubAdminList(payload);
  }, [payload]);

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
          const res = await subadmiService.delete({ id });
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
          console.error("Error deleting...", error);
          errorHandler(error);
        }
      }
    });
  };

  const columns = [
    {
      name: "Sr. No.",
      cell: (row, index) =>
        getSrno(payload.pageNumber, payload.pageSize, index),
      grow: 0.6,
    },
    {
      name: "Name",
      sortField: "name",
      sortable: true,
      selector: (row) => row?.name || "NA",
    },
    {
      name: "Email",
      sortField: "email",
      sortable: true,
      selector: (row) => row?.email || "NA",
    },
    {
      name: "Status",
      sortField: "status",
      sortable: true,
      selector: (row) => (String(row?.status) === "1" ? "Active" : "InActive"),
    },
    {
      name: "Created date",
      sortField: "createdAt",
      sortable: true,
      selector: (row) =>
        row?.created_at
          ? new Date(row.created_at).toLocaleDateString("en-US")
          : "NA",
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
              onClick={() => {
                navigate(`/sub-admin/edit/${row.id}`);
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
                navigate(`/sub-admin/view/${row.id}`);
              }}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete" placement="right">
            <IconButton
              sx={{ color: "#D78F03" }}
              color="primary"
              onClick={() => deleteData(row?.id)}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  const handleSort = (column, sortDirection) => {
    const sortOrder = sortDirection === "asc" ? 1 : -1;
    setPayload((prev) => ({
      ...prev,
      sortObject: { [column.sortField]: sortOrder },
    }));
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
        pageNumber: 1,
      }));
    }, 400),
    []
  );

  const handlePageChange = (page) => {
    setPayload((prev) => ({
      ...prev,
      pageNumber: page,
    }));
  };

  const handleRowsPerPageChange = (currentRowsPerPage, currentPage) => {
    setPayload((prev) => ({
      ...prev,
      pageSize: currentRowsPerPage,
      pageNumber: currentPage,
    }));
  };

  return (
    <Card>
      <Helmet>
        <title>All Sub Admin</title>
      </Helmet>
      <CardHeader titleTypographyProps={{ variant: "h4" }} title="Sub Admin List" />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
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
                  sx={{ color: "black" }}
                  aria-label="clear search"
                  onClick={() => {
                    setSearchItem("");
                    setPayload((prev) => ({
                      ...prev,
                      searchItem: "",
                      pageNumber: 1,
                    }));
                  }}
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
          sx={{
            ml: 3,
            mr: 3,
            backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white",
            },
          }}
          onClick={() => navigate("/sub-admin/add")}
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
          paginationPerPage={payload.pageSize}
          paginationRowsPerPageOptions={[5, 10, 20, 50]}
          onChangePage={handlePageChange}
          onChangeRowsPerPage={handleRowsPerPageChange}
          onSort={handleSort}
          progressPending={loading}
          progressComponent={<CustomLoader />}
        />
      </CardContent>
    </Card>
  );
}