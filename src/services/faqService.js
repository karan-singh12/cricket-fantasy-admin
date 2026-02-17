import AxiosInterceptor from "../utils/AxiosInterceptor";

const faqService = {
    add: (value) => AxiosInterceptor().post(`/faq/addFaq`, value),
  getAll: (value) => AxiosInterceptor().post(`/faq/getAllFaqs`, value),
  getOnebyid: (id) => AxiosInterceptor().get(`/faq/getOneFaq/${id.id}`),
  update: (value) => AxiosInterceptor().post(`/faq/updatefaq`, value),
  changeStatus: (value) =>
    AxiosInterceptor().post(`/faq/changeStatus`, value),
  delete: (value) => AxiosInterceptor().post(`/faq/deleteFaq`, value),
};

export default faqService;
