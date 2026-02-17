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
import { useCallback, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";

import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import errorHandler from "../../utils/errorHandler";
import FantasyPoints from "../../services/fantasyPoints";
import { debounce } from "lodash";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { getSrno } from "../../utils/helpers";
import { EditOutlined } from "@mui/icons-material";
import { Loader } from "../../components/CustomLoader";

const FantasypointsList = () => {
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchItem, setSearchItem] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);

  const [paginData, setPaginData] = useState({
    data: [],
    totalCount: 0,
  });
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState({
    pageSize: 10,
    pageNumber: 1,
    searchItem: "",
    status: [],
  });

  const fetchFantasyPointsList = async (query) => {
    const payload = {
      pageSize: pageSize,
      pageNumber: currentPage,
      searchItem: query || searchItem,
    };
    try {
      setLoading(true);
      let res = await FantasyPoints.getAll(payload);
      

      setPaginData({
        data: res?.data?.data.result,
      });
      setTotalRecords(res?.data?.data?.totalRecords || 0);
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((query) => fetchFantasyPointsList(query), 400),
    [currentPage, pageSize]
  );

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    setCurrentPage(1);
    debouncedSearch(query);
  };

  useEffect(() => {
    fetchFantasyPointsList();
  }, [currentPage, pageSize, searchItem]);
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
          const res = await FantasyPoints.delete({ id });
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
    cell: (row, index) => getSrno(payload.pageNumber, payload.pageSize, index),
    width: "80px",
    grow: 0,
  },
  {
    name: "Action",
    sortField: "action",
    sortable: true,
    selector: (row) => row?.action || "NA",
    minWidth: "150px",
    grow: 1,
  },
  {
    name: "Description",
    sortField: "description",
    sortable: true,
    selector: (row) => row?.description || "NA",
    minWidth: "80px",
    grow: 2,
  },
  
  {
    name: "Points T20",
    sortField: "points_t20",
    sortable: true,
    center:true,
    selector: (row) => row?.points_t20 ?? "NA",
    width: "220px",
    grow: 0,
  },
  {
    name: "Points ODI",
    sortField: "points_odi",
    sortable: true,
        center:true,
    selector: (row) => row?.points_odi ?? "NA",
    width: "220px",
    grow: 0,
  },
  {
    name: "Points Test",
    sortField: "points_test",
    sortable: true,
    selector: (row) => row?.points_test ?? "NA",
    width: "140px",
    grow: 0,
  },
  {
    name: "Points T10",
    sortField: "points_t10",
    sortable: true,
    selector: (row) => row?.points_t10 ?? "NA",
    width: "140px",
    grow: 0,
  },
  {
    name: "Status",
    sortField: "status",
    selector: (row) => {
      switch (row?.status) {
        case 1:
          return "Active";
        case 0:
          return "Deactive";
        case 2:
          return "Deleted";
        default:
          return "NA";
      }
    },
    width: "100px",
    grow: 0,
  },
  {
    name: "Created date",
    sortField: "created_at",
    sortable: true,
    selector: (row) =>
      row?.created_at
        ? new Date(row.created_at).toLocaleDateString("en-US")
        : "NA",
    width: "120px",
    grow: 0,
  },
  {
    name: "Actions",
    right: true,
    width: "120px",
    grow: 0,
    cell: (row) => (
      <>
        <Tooltip title="Edit" placement="left">
          <IconButton
            sx={{ color: "#D78F03" }}
            onClick={() => navigate(`/fantasypoints/edit/${row.id}`)}
          >
            <EditOutlined />
          </IconButton>
        </Tooltip>

        <Tooltip title="Delete" placement="top">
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

  const handleSort = (column, sortDirection) => {
    const srt = {
      [column.sortField]: sortDirection === "asc" ? -1 : 1,
    };
    setPayload((prev) => ({
      ...prev,
      sortObject: srt,
    }));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleRowsPerPageChange = (newPageSize, page) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };
  return (
    <div>
      <Card>
        <Helmet>
          <title>All Fantasy Points</title>
        </Helmet>
        <CardHeader
          titleTypographyProps={{ variant: "h4" }}
          title="All Fantasy Points"
        />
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
                    aria-label="clear search"
                    onClick={() => {
                      setSearchItem("");
                      setCurrentPage(1);
                    }}
                  >
                    <CloseIcon sx={{ color: "black" }} />
                  </IconButton>
                </InputAdornment>
              )
            }
            sx={{ minWidth: 250 }}
          />
          {/* <Button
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
            onClick={() => navigate("/fantasypoints/add")}
          >
            Add
          </Button> */}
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
            paginationTotalRows={totalRecords}
            paginationDefaultPage={currentPage}
            onChangePage={handlePageChange}
            paginationPerPage={pageSize}
            paginationRowsPerPageOptions={[5, 10, 20, 50]}
            onChangeRowsPerPage={handleRowsPerPageChange}
            progressPending={loading}
            onSort={handleSort}
            progressComponent={<Loader />}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default FantasypointsList;
