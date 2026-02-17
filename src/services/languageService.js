import AxiosInterceptor from "../utils/AxiosInterceptor";

const languageService = {
  add: (value) => AxiosInterceptor().post(`/language/Addlanguage`, value),
  getAll: (value) => AxiosInterceptor().post(`/language/Getalllanguage`, value),
  delete: (value) => AxiosInterceptor().post(`/language/Deletelanguage`, value),
  getOnebyid: (id) =>
    AxiosInterceptor().get(`/language/Getalllanguagebyid/${id.id}`),
  update: (id, values) =>
    AxiosInterceptor().post(`/language/Updatelanguage/${id}`, values),
  changeStatus: (value) =>
    AxiosInterceptor().post(`/language/ToggleLanguageStatus`, value),
};

export default languageService;
