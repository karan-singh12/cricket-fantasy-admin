import AxiosInterceptor from "../utils/AxiosInterceptor";

const apiBanner = {
  addCms: (value) => AxiosInterceptor().post("/add-cms", value),
  getGuidelines: (value) => AxiosInterceptor().post("/get-guide-lines", value),
  updateGuideline: (value) =>AxiosInterceptor().post("/update-guide-line", value),
  getByIdCms: (value) => AxiosInterceptor().post("/get-cms", value),
  getAllCms: (value) => AxiosInterceptor().post("/get-all-cms", value),
  editCms: (value) => AxiosInterceptor().post("/update-cms", value),
  deleteCms: (value) => AxiosInterceptor().post("/delete-cms", value),
};

export default apiBanner;
