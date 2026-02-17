import React, { useState, useEffect } from "react";
import {
  Grid,
  Card,
  Typography,
  Box,
  CircularProgress,
  alpha,
} from "@mui/material";
import Iconify from "../../components/iconify";

import { toast } from "react-toastify";
import dashboardserivce from "../../services/dashboardService";
import userService from "../../services/usersService";
import { ApkUploadCard } from "../../components/APKUpload";
import { useSelector } from "react-redux";

const DashboardCard = ({ title, total, icon, bgColor, textColor, link }) => (
  <Card
    onClick={() => link !== "#" && window.open(link, "_self")}
    sx={{
      px: 4,
      py: 4,
      background: "#ffffff",
      color: "#1e293b",
      borderRadius: 2,
      cursor: link !== "#" ? "pointer" : "default",
      border: "1px solid #e2e8f0",
      boxShadow:
        "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
      transition: "all 0.2s ease-in-out",
      position: "relative",
      overflow: "hidden",
      "&:hover": {
        transform: "translateY(-2px)",
        boxShadow:
          "0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        borderColor: "#cbd5e1",
      },
      "&::before": {
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        width: 4,
        height: "100%",
        backgroundColor: bgColor,
        opacity: 0.8,
      },
    }}
  >
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        mb: 3,
        position: "relative",
        zIndex: 1,
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: 1.5,
          backgroundColor: alpha(bgColor, 0.1),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mr: 2.5,
          border: `1px solid ${alpha(bgColor, 0.2)}`,
        }}
      >
        <Iconify icon={icon} width={24} height={24} sx={{ color: bgColor }} />
      </Box>
      <Typography
        variant="subtitle1"
        sx={{
          fontWeight: 600,
          fontSize: "0.95rem",
          lineHeight: 1.4,
          color: "#475569",
          letterSpacing: "0.025em",
        }}
      >
        {title}
      </Typography>
    </Box>

    <Typography
      variant="h4"
      sx={{
        fontWeight: 700,
        textAlign: "right",
        letterSpacing: "-0.025em",
        position: "relative",
        zIndex: 1,
        fontSize: "2rem",
        lineHeight: 1.2,
        color: "#0f172a",
      }}
    >
      {title.includes("Deposit") || title.includes("Withdrawal")
        ? `BDT ${total.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
        : total.toLocaleString()}
    </Typography>

    {/* Subtle bottom accent */}
    <Box
      sx={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        background: `linear-gradient(90deg, ${bgColor} 0%, ${alpha(
          bgColor,
          0.6
        )} 100%)`,
        opacity: 0.6,
      }}
    />
  </Card>
);

const Dashboard = () => {
  const [statsData, setStatsData] = useState([
    {
      title: "Total Users",
      total: 0,
      icon: "circum:user",
      bgColor: "#475569",
      textColor: "#1e293b",
      link: "/users",
    },
    {
      title: "Unverified Users",
      total: 0,
      icon: "mdi:account-alert",
      bgColor: "#d97706",
      textColor: "#1e293b",
      link: "/users",
    },
    {
      title: "Today Total Deposit",
      total: 0,
      icon: "material-symbols:attach-money",
      bgColor: "#059669",
      textColor: "#1e293b",
      link: "/payment-managment",
    },
    {
      title: "Current Month Total Deposit",
      total: 0,
      icon: "material-symbols:attach-money",
      bgColor: "#059669",
      textColor: "#1e293b",
      link: "/payment-managment",
    },
    {
      title: "Current Month Total Withdrawal",
      total: 0,
      icon: "tabler:currency-dollar-off",
      bgColor: "#dc2626",
      textColor: "#1e293b",
      link: "/payment-managment",
    },
    {
      title: "Last Six Month Total Withdrawal",
      total: 0,
      icon: "tabler:currency-dollar-off",
      bgColor: "#dc2626",
      textColor: "#1e293b",
      link: "/payment-managment",
    },
    
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch transaction metrics
        const metricsResponse = await dashboardserivce.getmatrics();
        const metricsData = metricsResponse.data.data;

        // Fetch user data
        const usersResponse = await userService.getAll();
        const usersData = usersResponse.data.data;
        const totalUsers = usersData.totalRecords || 0;
        const unverifiedUsers = usersData.result.filter(
          (user) => !user.is_verified
        ).length;

        setStatsData((prevStats) =>
          prevStats.map((item) => {
            if (item.title === "Total Users") {
              return { ...item, total: totalUsers };
            }
            if (item.title === "Unverified Users") {
              return { ...item, total: unverifiedUsers };
            }
            if (item.title === "Current Month Total Deposit") {
              return {
                ...item,
                total: parseFloat(metricsData.thisMonthTotalDeposit || 0),
              };
            }
            if (item.title === "Current Month Total Withdrawal") {
              return {
                ...item,
                total: parseFloat(metricsData.currentMonthTotalWithdrawal || 0),
              };
            }
            if (item.title === "Last Six Month Total Withdrawal") {
              return {
                ...item,
                total: parseFloat(metricsData.lastSixMonthsTotalWithdrawal || 0),
              };
            }
            if (item.title === "Today Total Deposit") {
              return {
                ...item,
                total: parseFloat(metricsData.todayTotalDeposit || 0),
              };
            }
            return item;
          })
        );
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        toast.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Box
      sx={{
        p: 4,
        backgroundColor: "#f8fafc",
        minHeight: "100vh",
      }}
    >
      <Box sx={{ mb: 5 }}>
        <Typography
          variant="h4"
          sx={{
            mb: 1,
            fontWeight: 700,
            color: "#0f172a",
            letterSpacing: "-0.025em",
            fontSize: "2rem",
          }}
        >
          Dashboard Overview
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "#64748b",
            fontSize: "1rem",
            fontWeight: 400,
          }}
        >
          Monitor your platform's key metrics and performance indicators
        </Typography>
      </Box>

      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mt: 8,
            flexDirection: "column",
            gap: 2,
          }}
        >
          <CircularProgress size={50} thickness={3} sx={{ color: "#3b82f6" }} />
          <Typography variant="body1" color="text.secondary">
            Loading dashboard data...
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {statsData.map((item, index) => (
              <Grid
                sx={{ marginBottom: 5 }}
                item
                xs={12}
                sm={6}
                md={3}
                key={index}
              >
                <DashboardCard {...item} />
              </Grid>
            ))}
            {/* APK Upload Card */}
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <ApkUploadCard />
          </Grid>
        </>
      )}
    </Box>
  );
};

export default Dashboard;
