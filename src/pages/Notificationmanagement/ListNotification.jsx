import { Card, CardContent, CardHeader, Switch, Tooltip } from "@mui/material";
import React, { useEffect, useState, useCallback } from "react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import CustomLoader from "../../components/CustomLoader";
import errorHandler from "../../utils/errorHandler";
import NotificationServices from "../../services/notificationservies";
import { toast } from "react-toastify";

export default function ListNotification() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await NotificationServices.getNotification();
        const notificationData = formatNotificationData(res?.data?.data);
        setData(notificationData);
      } catch (error) {
        errorHandler(error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const formatNotificationData = (notification) => [
    {
      _id: notification?._id,
      type: "Student Notification",
      isActive: notification?.studentNotification,
      field: "studentNotification",
    },
    {
      _id: notification?._id,
      type: "Teacher Notification",
      isActive: notification?.teacherNotification,
      field: "teacherNotification",
    },
  ];

  const toggleNotificationStatus = async (id, field, currentStatus) => {
    const updatedStatus = {
      studentNotification:
        field === "studentNotification" ? !currentStatus : data.find(d => d.field === "studentNotification").isActive,
      teacherNotification:
        field === "teacherNotification" ? !currentStatus : data.find(d => d.field === "teacherNotification").isActive,
    };

    try {
      const res = await NotificationServices.updateStatus({ id, ...updatedStatus });
      if (res?.status === 200) {
        toast.success(res?.data?.message, { toastId: "success" });
        setData(prevData => 
          prevData.map(item => 
            item.field === field ? { ...item, isActive: updatedStatus[field] } : item
          )
        );
      } else {
        toast.error(res?.data?.message, { toastId: "error" });
      }
    } catch (error) {
      errorHandler(error);
    }
  };

  const columns = [
    // {
    //   name: "Sr. No.",
    //   grow: 0,
    //   selector: (row, index) => index + 1,
    // },
    {
      name: "Type",
      selector: (row) => row.type,
    },
    {
      name: "Status",
      cell: (row) => (
        <Tooltip title={row.isActive ? "Deactivate" : "Activate"} placement="right">
          <Switch
            checked={row.isActive}
            onChange={() => toggleNotificationStatus(row._id, row.field, row.isActive)}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader title="Notification Management" titleTypographyProps={{ variant: "h4" }} />
      <CardContent>
        <DataTable
          customStyles={{ headCells: { style: { fontSize: "15px", fontWeight: "bold" } } }}
          columns={columns}
          data={data}
          progressPending={loading}
          progressComponent={<CustomLoader />}
        />
      </CardContent>
    </Card>
  );
}
