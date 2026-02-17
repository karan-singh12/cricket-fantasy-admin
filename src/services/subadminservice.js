import AxiosInterceptor from "../utils/AxiosInterceptor";
let BASE = "/subadmin";
const subAdminService = {
  getAll: (value) => AxiosInterceptor().post(`${BASE}/getAllSubadmin`, value),
  edit: (value) => AxiosInterceptor().post(`${BASE}/updateSubadmin`, value),
  getById: (id) => AxiosInterceptor().get(`${BASE}/getOneSubadmin/${id.id}`),
  add: (value) => AxiosInterceptor().post(`${BASE}/addSubadmin`, value),
  delete: (value) => AxiosInterceptor().post(`${BASE}/deleteSubadmin`, value),
  changeStatus: (value) =>
    AxiosInterceptor().post(`${BASE}/changeStatus`, value),
};

export default subAdminService;
