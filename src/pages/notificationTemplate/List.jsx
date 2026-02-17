import React, { useCallback, useEffect, useState } from "react";
import errorHandler from "../../utils/errorHandler";
import { useNavigate } from "react-router-dom";
import NotificationTemplatesapi from "../../services/notificationTemplatesService";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { debounce } from "lodash";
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
import { EditOutlined } from "@mui/icons-material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import CustomLoader from "../../components/CustomLoader";
import DataTable from "react-data-table-component";
import SearchInput from "../../components/SearchInput";
import CloseIcon from "@mui/icons-material/Close";
import ViewBanner from "../banner/View";
import striptags from "striptags";
import { Helmet } from "react-helmet-async";

const NotificationTemplatesList = () => {
  const navigate = useNavigate();

  const [paginData, setPaginData] = useState({
    totalCount: 0,
    data: [],
  });
  const [show, setShow] = useState(false);
  const [warning, setWarning] = useState("");
  const [currentStatus, setCurrentStatus] = useState(null);
  const [statusId, setStatusId] = useState("");
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [modalShow, setModalShow] = useState(false);
  const [viewId, setViewId] = useState("");

  const [pageSize, setPageSize] = useState(10);
  const [status, setStatus] = useState([]);
  const [searchItem, setSearchItem] = useState("");
  const [refresh, setRefresh] = useState(false);
  const [isdelete, setisdelete] = useState(false);

  const fetchNotificationTemplatesList = async (query) => {
    const body = {
      searchItem: query || "",
      pageNumber: currentPage,
      pageSize: pageSize,
      status: status,
    };
    try {
      setLoading(true);
      let res = await NotificationTemplatesapi.getAll(body);

      setData(res?.data?.data.result);
      setTotalPages(res?.data?.data?.totalRecords);
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotificationTemplatesList();
  }, [currentPage, pageSize, status, refresh, isdelete]);

  const deleteData = async (id) => {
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
          setisdelete(true);
          const res = await NotificationTemplatesapi.delete({ id });
          if (res?.status === 200) {
            toast.success(res?.data?.message, { toastId: "success" });
            setPaginData((prev) => {
              const updatedData = (prev.data || []).filter(
                (item) => item._id !== id
              );
              return {
                ...prev,
                data: updatedData,
                totalCount: prev.totalCount - 1,
              };
            });
            setisdelete(false);
          } else {
            toast.error(res?.data?.message, { toastId: "error" });
            setisdelete(false);
          }
        } catch (error) {
          console.error("Error deleting...", error);
          setisdelete(false);
          errorHandler(error);
        }
      }
    });
  };

  const toggleChecked = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      const res = await NotificationTemplatesapi.changestatus({
        id,
        status: newStatus,
      });

      if (res.status === 200) {
        toast.success(
          `Notification ${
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
      name: "S.No.",
      width: "80px",
      center: true,
      cell: (row, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      name: "Title",
      sortField: "title",
      sortable: true,
      width: "200px",
      
      selector: (row) => row?.title,
    },
    {
      name: "Content",
      sortField: "content",
      sortable: true,
      width: "750px",
      selector: (row) => striptags(row?.content),
    },
    {
      name: "Created date",
      sortField: "created_at",
      sortable: true,
      selector: (row) =>
        row?.created_at
          ? new Date(row.created_at).toLocaleDateString("en-US")
          : "NA",
    },
    // {
    //   name: "Status",
    //   grow: 1,
    //   minWidth: "120px",
    //   center: true,
    //   cell: (row) => (
    //     <FormGroup>
    //       <FormControlLabel
    //         control={
    //           <Switch
    //             checked={row.status}
    //             onClick={() => {
    //               setShow(true);
    //               setCurrentStatus(row.status);
    //               setStatusId(row.id);
    //               setWarning(
    //                 `Are you sure you want to ${
    //                   row.status === 0 ? "Activate" : "Deactivate"
    //                 } this Notification Template?`
    //               );
    //             }}
    //             sx={{
    //               "& .MuiSwitch-switchBase.Mui-checked": {
    //                 color: "#D78F03",
    //               },
    //               "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
    //                 backgroundColor: "#D78F03",
    //               },
    //             }}
    //             inputProps={{ "aria-label": "controlled" }}
    //           />
    //         }
    //       />
    //     </FormGroup>
    //   ),
    // },
    {
      name: "Action",
      right: true,
      cell: (row) => (
        <>
          <Tooltip title="Edit" placement="left">
            <IconButton
              color="primary"
              sx={{ color: "#D78F03" }}
              onClick={() => {
                navigate(`/notificationTemplates/edit/${row.id}`);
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
                navigate(`/notificationTemplates/view/${row.id}`);
              }}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>

          {/* <Tooltip title="Delete" placement="right">
            <IconButton sx={{ color: "#D78F03" }} color="primary" onClick={() => deleteData(row?.id)}>
              <DeleteIcon />
            </IconButton>
          </Tooltip> */}
        </>
      ),
    },
  ];

  const debouncedSearch = useCallback(
    debounce((query) => fetchNotificationTemplatesList(query), 400),
    [currentPage, pageSize, status]
  );

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchItem(query);
    debouncedSearch(query);
  };

  const handlePageChange = (page) => setCurrentPage(page);

  return (
    <div>
      <Helmet>
          <title>Notification Templates</title>
        </Helmet>
      <Card>
        <CardHeader
          titleTypographyProps={{ variant: "h4" }}
          title="Notification Templates"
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
              <InputAdornment position="end">
                <IconButton
                  aria-label="clear-search"
                  onClick={() => {
                    setSearchItem("");
                    fetchNotificationTemplatesList("");
                  }}
                >
                  <CloseIcon sx={{color:"black"}} />
                </IconButton>
              </InputAdornment>
            }
          />
          <Button
            size="large"
            type="submit"
            variant="contained"
            sx={{ ml: 3, mr: 3,backgroundColor: "#D78F03",
            color: "white",
            ":hover": {
              backgroundColor: "#D78F03",
              color: "white", // darker shade for hover
            }, }}
            onClick={() => navigate("/notificationTemplates/add")}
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
        {modalShow ? (
          <ViewBanner
            show={modalShow}
            onHide={() => setModalShow(false)}
            id={viewId}
          />
        ) : (
          ""
        )}
      </Card>
    </div>
  );
};

export default NotificationTemplatesList;
