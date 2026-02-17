import AxiosInterceptor from "../utils/AxiosInterceptor";

const DashboardServices = {
    getDashboard: (value) => AxiosInterceptor().get("/get-dashboard", value),
};

export default DashboardServices;