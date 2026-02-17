import AxiosInterceptor from "../utils/AxiosInterceptor";

const dashboardserivce = {
  getmatrics: (value) => AxiosInterceptor().get(`/payment-management/paymentmatrics`, value),
  
};

export default dashboardserivce;
