import AxiosInterceptor from "../utils/AxiosInterceptor";

const PaymentManagementService = {

  getAll: (value) => AxiosInterceptor().post(`/payment-management/allpaymentrequests`, value),
  processpayment: (value) => AxiosInterceptor().post(`/payment-management/payment/process`, value),
 
};

export default PaymentManagementService;
