import AxiosInterceptor from "../utils/AxiosInterceptor";

const Appuploadservice = {
  upload: (formData) => {
  return AxiosInterceptor().post("/app/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
},
  getall: (value) => AxiosInterceptor().get("/app/getall", value),
  delete: (id) => AxiosInterceptor().post(`/app/delete/${id}`),
download: (id) =>
    AxiosInterceptor().get(`/app/admin/download/${id}`, {
      responseType: "blob", 
    }),

};

export default Appuploadservice;
