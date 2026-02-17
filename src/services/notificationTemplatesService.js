import AxiosInterceptor from "../utils/AxiosInterceptor";
let BASE = "/notificationTemplates";
const NotificationTemplatesapi = {
  add: (value) =>
    AxiosInterceptor().post(`${BASE}/addNotificationTemplate`, value),
  getAll: (value) => AxiosInterceptor().post(`${BASE}/getAllTemplate`, value),
  getById: (id) => AxiosInterceptor().get(`${BASE}/getOneTemplate/${id.id}`),

  update: (value) => AxiosInterceptor().post(`${BASE}/updateTemplate`, value),

  changestatus: (value) =>
    AxiosInterceptor().post(`${BASE}/changeStatus`, value),
  delete: (value) => AxiosInterceptor().post(`${BASE}/deleteTemplate`, value),
};

export default NotificationTemplatesapi;
