import AxiosInterceptor from "../utils/AxiosInterceptor";

const BASE = "/notification";

const NotificationServices = {
  getNotification: (value) =>
    AxiosInterceptor().get(`${BASE}/getNotification`, value),

  updateStatus: (value) =>
    AxiosInterceptor().post(`${BASE}/updateStatus`, value),

  fetchallNotificationTemplates: (value) =>
    AxiosInterceptor().post(`/notificationTemplates/getAllTemplate`, value),

  send: (value) =>
    AxiosInterceptor().post(`${BASE}/sendNotification`, value),
};

export default NotificationServices;
