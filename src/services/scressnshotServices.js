import AxiosInterceptor from "../utils/AxiosInterceptor";

const ScreenshotServices = {
  getall: (value) =>
    AxiosInterceptor().get("/ssRoutes/getAllScreenshots", value),

  upload: (formData) => {
  return AxiosInterceptor().post("/ssRoutes/addScreenshot", formData); // no headers needed
},

  delete: (id) =>
    AxiosInterceptor().post(`/ssRoutes/deleteScreenshot`, { id }),

  updateStatus: (payload) =>
    AxiosInterceptor().post(`/ssRoutes/chnagestatus`, payload),
};

export default ScreenshotServices;
