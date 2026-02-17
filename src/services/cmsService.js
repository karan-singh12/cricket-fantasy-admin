import AxiosInterceptor from "../utils/AxiosInterceptor";

const apiCms = {
  add: (value) => AxiosInterceptor().post(`cms/addContent`, value),
  edit: (value) => AxiosInterceptor().put(`cms/updateContent`, value),
  changestatus: (value) => AxiosInterceptor().put(`cms/changeStatus`, value),
  delete: (value) => AxiosInterceptor().post(`/delete-cms`, value),
  getAll: (values) => AxiosInterceptor().post(`cms/getAllContent`, values),
  getById: (id) => AxiosInterceptor().get(`cms/getOneContent/${id.id}`),
  // changeStatus: (values) =>
  //   AxiosInterceptor().post(`/admin/user/change-status`, values),
};

export default apiCms;
