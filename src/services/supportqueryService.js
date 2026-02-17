import AxiosInterceptor from "../utils/AxiosInterceptor";
let BASE = "/support";
const SupportServices = {
    getAll: (value) => AxiosInterceptor().post(`${BASE}/getAllQuery`, value),
    resolveQuery: (value) =>
    AxiosInterceptor().post(`${BASE}/resolveQuery`, value),
  getById: (id) => AxiosInterceptor().get(`${BASE}/getOneQuery/${id.id}`),

//   update: (value) => AxiosInterceptor().post(`${BASE}/updateTemplate`, value),

//   changestatus: (value) =>
//     AxiosInterceptor().post(`${BASE}/changeStatus`, value),
//   delete: (value) => AxiosInterceptor().post(`${BASE}/deleteTemplate`, value),
};

export default SupportServices;
