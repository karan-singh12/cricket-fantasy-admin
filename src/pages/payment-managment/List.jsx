import {
  Box,
  Card,
  CardContent,
  CardHeader,
  FormControl,
  IconButton,
  Input,
  InputLabel,
  MenuItem,
  Select,
  Tooltip,
  Typography,
  Chip,
  Grid,
  Paper,
  Divider,
  Button,
  TextField,
  InputAdornment,
  Stack,
  Alert,
  Badge,
} from "@mui/material";
import PaymentManagementService from "../../services/paymentmanagmentservices";
import DataTable from "react-data-table-component";
import { Helmet } from "react-helmet-async";
import CustomLoader from "../../components/CustomLoader";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState } from "react";
import errorHandler from "../../utils/errorHandler";
import { useNavigate } from "react-router-dom";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import ClearIcon from "@mui/icons-material/Clear";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import RefreshIcon from "@mui/icons-material/Refresh";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import ScheduleIcon from "@mui/icons-material/Schedule";

const List = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pageSize, setPageSize] = useState(10);
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [sortField, setSortField] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mode, setMode] = useState("");
  const [summery, setsummery] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const statusOptions = [
    { value: "", label: "All Statuses", color: "default" },
    { value: "PENDING", label: "Pending", color: "warning" },
    { value: "APPROVED", label: "Approved", color: "success" },
    { value: "REJECTED", label: "Rejected", color: "error" },
    { value: "SUCCESS", label: "Success", color: "success" },
  ];

  const typeOptions = [
    { value: "", label: "All Types", color: "default" },
    { value: "WITHDRAWAL", label: "Withdrawal", color: "info" },
    { value: "DEPOSIT", label: "Deposit", color: "primary" },
  ];
  const modeOptions = [
    { value: "", label: "All Modes" },
    { value: "AUTO", label: "Auto" },
    { value: "MANUAL", label: "Manual" },
  ];

  const fetchPayments = async () => {
    const body = {
      status: status || "",
      type: type || "",
      mode: mode || "",
      page: currentPage,
      pageSize,
      sortField,
      sortOrder,
      search: searchTerm || "",
    };

    try {
      setLoading(true);
      const res = await PaymentManagementService.getAll(body);

      let results = res?.data?.data?.paymentRequests || [];

      console.log("result", results);

      setTotalRecords(res?.data?.data?.pagination?.totalRecords || 0);
      setsummery(res?.data?.data?.summary || []);
      setData(results);

      // Calculate stats from the data
      const total = results.length;
      const pending = results.filter(
        (item) => item.approval_status === "PENDING"
      ).length;
      const approved = results.filter(
        (item) => item.approval_status === "APPROVED"
      ).length;
      const rejected = results.filter(
        (item) => item.approval_status === "REJECTED"
      ).length;

      setStats({ total, pending, approved, rejected });
    } catch (error) {
      errorHandler(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [currentPage, pageSize, status, type, sortField, sortOrder, mode]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleRowsPerPageChange = (newPageSize, page) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const handleSort = (column, sortDirection) => {
    setSortField(column.sortField);
    setSortOrder(sortDirection);
    setCurrentPage(1);
  };

  const handleProcessRequest = async (rowData, action) => {
    if (!rowData.iswebhookreceived && rowData.type === "DEPOSIT") {
      Swal.fire({
        title: "Webhook Not Received",
        text: "Cannot process this deposit request yet. The payment confirmation webhook has not been received.",
        icon: "warning",
        confirmButtonColor: "#3085d6",
        confirmButtonText: "OK",
      });
      return;
    }
    const result = await Swal.fire({
      title: `Are you sure you want to ${action.toLowerCase()} this request?`,
      text: `${rowData.user_name} wants to ${rowData.type} - ${
        rowData.currency
      } ${parseFloat(rowData.amount).toFixed(2)}`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: action === "APPROVED" ? "#3085d6" : "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: `Yes, ${action} it!`,
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        setIsProcessing(true);
        const response = await PaymentManagementService.processpayment({
          approval_id: rowData.approval_id,
          action,
        });

        if (response?.status === 200) {
          toast.success(
            response.data.message || "Request processed successfully"
          );
          fetchPayments();
        } else {
          toast.error(response?.data?.message || "Failed to process request");
        }
      } catch (error) {
        errorHandler(error);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchPayments();
  };

  const handleReset = () => {
    setStatus("");
    setType("");
    setMode("");
    setSearchTerm("");
    setCurrentPage(1);
    setSortField("created_at");
    setSortOrder("desc");
  };

  const getStatusChip = (status) => {
    const statusConfig = {
      PENDING: {
        color: "warning",
        icon: <ScheduleIcon sx={{ fontSize: 16 }} />,
      },
      APPROVED: {
        color: "success",
        icon: <DoneAllIcon sx={{ fontSize: 16 }} />,
      },
      REJECTED: { color: "error", icon: <ClearIcon sx={{ fontSize: 16 }} /> },
    };

    const config = statusConfig[status] || { color: "default", icon: null };

    return (
      <Chip
        label={status.toLowerCase()}
        color={config.color}
        size="small"
        icon={config.icon}
        sx={{
          fontWeight: 600,
          textTransform: "capitalize",
          "& .MuiChip-icon": { color: "inherit" },
        }}
      />
    );
  };

  const getTypeChip = (type) => {
    const typeConfig = {
      WITHDRAWAL: {
        color: "info",
        icon: <TrendingDownIcon sx={{ fontSize: 16 }} />,
      },
      DEPOSIT: {
        color: "primary",
        icon: <TrendingUpIcon sx={{ fontSize: 16 }} />,
      },
    };

    const config = typeConfig[type] || { color: "default", icon: null };

    return (
      <Chip
        label={type.toLowerCase()}
        color={config.color}
        size="small"
        icon={config.icon}
        sx={{
          fontWeight: 600,
          textTransform: "capitalize",
          "& .MuiChip-icon": { color: "inherit" },
        }}
      />
    );
  };

  const columns = [
    {
      name: "S.No.",
      width: "80px",
      center: true,
      cell: (row, index) => (
        <Typography
          variant="body2"
          sx={{ fontWeight: 600, color: "text.secondary" }}
        >
          {(currentPage - 1) * pageSize + index + 1}
        </Typography>
      ),
    },
    {
      name: "Transaction ID",
      sortField: "transaction_id",
      sortable: true,
      center: true,
      selector: (row) => row?.transaction_id || "NA",
      cell: (row) => (
        <Typography
          variant="body2"
          sx={{ fontFamily: "monospace", fontWeight: 600 }}
        >
          {row?.transaction_id || "NA"}
        </Typography>
      ),
    },
    {
      name: "Name",
      sortField: "user_name",
      sortable: true,
      center: true,
      selector: (row) => row?.user_name || "NA",
      cell: (row) => (
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {row?.user_name || "NA"}
        </Typography>
      ),
    },
    {
      name: "Email",
      sortField: "user_email",
      sortable: true,
      center: true,
      selector: (row) => row?.user_email || "NA",
      cell: (row) => (
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {row?.user_email || "NA"}
        </Typography>
      ),
    },
    // {
    //   name: "Account No.",
    //   sortField: "user_phone",
    //   sortable: true,
    //   center: true,
    //   selector: (row) => row?.user_phone || "NA",
    //   cell: (row) => (
    //     <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
    //       {row?.user_phone || "NA"}
    //     </Typography>
    //   ),
    // },
    {
      name: "Amount",
      sortField: "amount",
      sortable: true,
      width: "120px",
      center: true,
      selector: (row) => row?.amount || "NA",
      cell: (row) => (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 700,
            color: row?.type === "WITHDRAWAL" ? "error.main" : "success.main",
            fontSize: "1rem",
          }}
        >
          {row?.currency} {parseFloat(row?.amount || 0).toFixed(2)}
        </Typography>
      ),
    },
    {
      name: "Type",
      sortField: "type",
      sortable: true,
      center: true,
      selector: (row) => row?.type || "NA",
      cell: (row) => getTypeChip(row?.type),
    },
    {
      name: "Mode",
      sortField: "mode",
      sortable: true,
      center: true,
      selector: (row) => row?.mode || "NA",
      cell: (row) => getTypeChip(row?.mode),
    },
    {
      name: "Invoice No.",
      sortField: "merchant_invoice_number",
      sortable: true,
      center: true,
      selector: (row) => row?.merchant_invoice_number || "NA",
      cell: (row) => (
        <Typography
          variant="body2"
          sx={{ fontFamily: "monospace", color: "text.secondary" }}
        >
          {row?.merchant_invoice_number || "NA"}
        </Typography>
      ),
    },
    {
      name: "Date",
      sortField: "created_at",
      sortable: true,
      center: true,
      selector: (row) =>
        row?.created_at
          ? new Date(row.created_at).toLocaleDateString("en-US")
          : "NA",
      cell: (row) => (
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {row?.created_at
            ? new Date(row.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "NA"}
        </Typography>
      ),
    },
    //     {
    //   name: "Account Number",
    //   sortField: "account_number",
    //   sortable: true,
    //   center: true,
    //   selector: (row) => row?.account_number || "NA",
    //   cell: (row) => (
    //     <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
    //       {row?.account_number || "NA"}
    //     </Typography>
    //   ),
    // },
    // {
    //   name: "Status",
    //   sortField: "approval_status",
    //   sortable: true,
    //   center: true,
    //   selector: (row) => row?.approval_status.toLowerCase() || "NA",
    //   cell: (row) => getStatusChip(row?.approval_status),
    // },
    {
      name: "Transaction Status",
      sortField: "transaction_status",
      sortable: true,
      center: true,
      selector: (row) => row?.transaction_status.toLowerCase() || "NA",
      cell: (row) => (
        <Chip
          label={row?.transaction_status?.toLowerCase() || "NA"}
          color={row?.transaction_status === "SUCCESS" ? "success" : "default"}
          size="small"
          sx={{ fontWeight: 600, textTransform: "capitalize" }}
        />
      ),
    },
    {
      name: "Notes",
      sortField: "admin_notes",
      sortable: true,
      center: true,
      selector: (row) => row?.admin_notes || "NA",
      cell: (row) => (
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", maxWidth: 150 }}
        >
          {row?.admin_notes || "NA"}
        </Typography>
      ),
    },
    {
      name: "Webhook",
      sortField: "iswebhookreceived",
      sortable: true,
      center: true,
      selector: (row) => (row?.iswebhookreceived ? "Yes" : "No"),
      cell: (row) => (
        <Chip
          label={row?.iswebhookreceived ? "Yes" : "No"}
          color={row?.iswebhookreceived ? "success" : "default"}
          size="small"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      name: "Action",
      center: true,
      width: "120px",
      cell: (row) => {
        const isDepositWithoutWebhook =
          row.type === "DEPOSIT" && !row.iswebhookreceived;
        const isActionDisabled = isProcessing || isDepositWithoutWebhook;

        return (
          <Stack direction="row" spacing={1} justifyContent="center">
            {row.approval_status === "PENDING" && (
              <>
                <Tooltip
                  title={
                    isDepositWithoutWebhook
                      ? "Wait for webhook confirmation"
                      : "Approve"
                  }
                >
                  <span>
                    {" "}
                    {/* Wrap with span for disabled tooltip */}
                    <IconButton
                      sx={{
                        color: isDepositWithoutWebhook
                          ? "text.disabled"
                          : "#4CAF50",
                        backgroundColor: isDepositWithoutWebhook
                          ? "action.disabledBackground"
                          : "rgba(76, 175, 80, 0.1)",
                        "&:hover": {
                          backgroundColor: isDepositWithoutWebhook
                            ? "action.disabledBackground"
                            : "rgba(76, 175, 80, 0.2)",
                        },
                      }}
                      onClick={() =>
                        !isActionDisabled &&
                        handleProcessRequest(row, "APPROVED")
                      }
                      disabled={isActionDisabled}
                    >
                      <DoneAllIcon />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip
                  title={
                    isDepositWithoutWebhook
                      ? "Wait for webhook confirmation"
                      : "Reject"
                  }
                >
                  <span>
                    {" "}
                    {/* Wrap with span for disabled tooltip */}
                    <IconButton
                      sx={{
                        color: isDepositWithoutWebhook
                          ? "text.disabled"
                          : "#F44336",
                        backgroundColor: isDepositWithoutWebhook
                          ? "action.disabledBackground"
                          : "rgba(244, 67, 54, 0.1)",
                        "&:hover": {
                          backgroundColor: isDepositWithoutWebhook
                            ? "action.disabledBackground"
                            : "rgba(244, 67, 54, 0.2)",
                        },
                      }}
                      onClick={() =>
                        !isActionDisabled &&
                        handleProcessRequest(row, "REJECTED")
                      }
                      disabled={isActionDisabled}
                    >
                      <ClearIcon />
                    </IconButton>
                  </span>
                </Tooltip>
              </>
            )}
            {row.approval_status !== "PENDING" && (
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontStyle: "italic" }}
              >
                {row.approval_status.toLowerCase()}
              </Typography>
            )}
          </Stack>
        );
      },
    },
  ];

  return (
    <Box sx={{ p: 3, backgroundColor: "#f5f5f5", minHeight: "100vh" }}>
      <Helmet>
        <title>Payment Management | MyBest11 Admin</title>
      </Helmet>

      {/* Header Section */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h3"
          sx={{ fontWeight: 700, color: "text.primary", mb: 1 }}
        >
          Payment Management
        </Typography>
        <Typography variant="body1" sx={{ color: "text.secondary" }}>
          Manage and monitor all payment transactions, withdrawals, and deposits
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", borderRadius: 2 }}
          >
            <AccountBalanceWalletIcon
              sx={{ fontSize: 40, color: "primary.main", mb: 1 }}
            />
            <Typography
              variant="h4"
              sx={{ fontWeight: 700, color: "text.primary" }}
            >
              {summery?.total}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Total Transactions
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", borderRadius: 2 }}
          >
            <ScheduleIcon sx={{ fontSize: 40, color: "warning.main", mb: 1 }} />
            <Typography
              variant="h4"
              sx={{ fontWeight: 700, color: "warning.main" }}
            >
              {summery?.pending}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Pending Approval
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", borderRadius: 2 }}
          >
            <DoneAllIcon sx={{ fontSize: 40, color: "success.main", mb: 1 }} />
            <Typography
              variant="h4"
              sx={{ fontWeight: 700, color: "success.main" }}
            >
              {summery?.approved}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Approved
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", borderRadius: 2 }}
          >
            <ClearIcon sx={{ fontSize: 40, color: "error.main", mb: 1 }} />
            <Typography
              variant="h4"
              sx={{ fontWeight: 700, color: "error.main" }}
            >
              {summery?.rejected}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Rejected
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Main Card */}
      <Card elevation={3} sx={{ borderRadius: 3, overflow: "hidden" }}>
        <CardHeader
          title={
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <AccountBalanceWalletIcon sx={{ color: "primary.main" }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Payment Transactions
              </Typography>
            </Box>
          }
          action={
            <Button
              startIcon={<RefreshIcon />}
              onClick={fetchPayments}
              disabled={loading}
              variant="contained"
              sx={{
                borderRadius: 2,
                marginTop: -1.2,
                bgcolor: "white",
                color: "black",
                ":hover": {
                  bgcolor: "white",
                  color: "black",
                },
              }}
            >
              Refresh
            </Button>
          }
          sx={{
            backgroundColor: "primary.main",
            color: "white",
            "& .MuiCardHeader-title": { color: "white" },
            "& .MuiCardHeader-action": { color: "white" },
          }}
        />

        {/* Filters Section */}
        <Box
          sx={{
            p: 3,
            backgroundColor: "#fafafa",
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          <Grid container spacing={2} alignItems="center">
            {/* Search */}
            <Grid item xs={12} md={4} lg={4}>
              <TextField
                placeholder="Search by transaction ID, user name, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button
                        size="small"
                        onClick={handleSearch}
                        disabled={loading}
                        variant="contained"
                        sx={{ borderRadius: 1 }}
                      >
                        Search
                      </Button>
                    </InputAdornment>
                  ),
                }}
                sx={{ borderRadius: 2 }}
                fullWidth
              />
            </Grid>

            {/* Status Filter */}
            <Grid item xs={6} md={2} lg={2}>
              <FormControl fullWidth size="medium">
                <InputLabel id="status-filter-label">Status</InputLabel>
                <Select
                  labelId="status-filter-label"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  {statusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Type Filter */}
            <Grid item xs={6} md={2} lg={2}>
              <FormControl fullWidth size="medium">
                <InputLabel id="type-filter-label">Type</InputLabel>
                <Select
                  labelId="type-filter-label"
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    setCurrentPage(1);
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  {typeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Mode Filter */}
            <Grid item xs={6} md={2} lg={2}>
              <FormControl fullWidth size="medium">
                <InputLabel id="mode-filter-label">Mode</InputLabel>
                <Select
                  labelId="mode-filter-label"
                  value={mode}
                  onChange={(e) => {
                    setMode(e.target.value);
                    setCurrentPage(1);
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  {modeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Reset Button */}
            <Grid item xs={6} md={2} lg={2}>
              <Button
                fullWidth
                startIcon={<FilterListIcon />}
                onClick={handleReset}
                variant="outlined"
                sx={{ borderRadius: 2 }}
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </Box>

        {/* Table Section */}
        <CardContent sx={{ p: 0 }}>
          <DataTable
            customStyles={{
              headCells: {
                style: {
                  backgroundColor: "#f8f9fa",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#495057",
                  borderBottom: "2px solid #dee2e6",
                  padding: "16px 8px",
                },
              },
              cells: {
                style: {
                  padding: "12px 8px",
                  borderBottom: "1px solid #f1f3f4",
                },
              },
              rows: {
                style: {
                  "&:hover": {
                    backgroundColor: "#f8f9fa",
                  },
                },
              },
            }}
            columns={columns}
            data={data}
            pagination
            paginationServer
            paginationTotalRows={totalRecords}
            onChangePage={handlePageChange}
            paginationPerPage={pageSize}
            paginationRowsPerPageOptions={[10, 25, 50, 100]}
            onChangeRowsPerPage={handleRowsPerPageChange}
            progressPending={loading || isProcessing}
            progressComponent={<CustomLoader />}
            sortServer
            onSort={handleSort}
            responsive
            highlightOnHover
            pointerOnHover
            noDataComponent={
              <Box sx={{ p: 4, textAlign: "center" }}>
                <Typography
                  variant="h6"
                  sx={{ color: "text.secondary", mb: 1 }}
                >
                  No transactions found
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Try adjusting your filters or search criteria
                </Typography>
              </Box>
            }
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default List;
