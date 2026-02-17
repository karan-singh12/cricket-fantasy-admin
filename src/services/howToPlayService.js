import AxiosInterceptor from "../utils/AxiosInterceptor";


const howToPlayService = {
  getAll: (payload) => AxiosInterceptor().post("/howtoplay/how-to-play/list", payload),
  changeStatus: (payload) => AxiosInterceptor().post("/howtoplay/how-to-play/status", payload),
  getOnebyid: (id) => AxiosInterceptor().get(`/howtoplay/how-to-play/${id}`),
  
  update: (id, values) =>
    AxiosInterceptor().post(`/howtoplay/how-to-play/update`, { id, ...values }),

  add: (values) =>
    AxiosInterceptor().post(`/howtoplay/how-to-play/add`, values),
};


export default howToPlayService;
