import axios from 'axios';
import { API_BASE } from '../utils/constants';
import AxiosInterceptor from "../utils/AxiosInterceptor";
const API_URL = API_BASE + "adminAccess/";

const apiAuth = {
  resetPassword: (value) =>  AxiosInterceptor().post(API_BASE + "/update-password", value),
  getSetting: (value) => AxiosInterceptor().get(API_BASE + "/auth/getsocials", value),  
  updateSetting : (value) => AxiosInterceptor().post(API_BASE + "/auth/updatesocial", value),
};

export default apiAuth;
