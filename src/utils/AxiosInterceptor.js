import axios from "axios";
import { toast } from "react-toastify";

import { API_BASE } from "./constants";
let isLoggingOut = false;

const authHeader = () => {
  const token = localStorage.getItem("wdtoken");
  if (token) {
    return { Authorization: "Bearer " + token };
  }
  return {};
};

// eslint-disable-next-line import/no-anonymous-default-export
export default (history = null) => {
  const axiosInstance = axios.create({ baseURL: API_BASE, headers: authHeader() });

  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const message = error.response?.data?.error || error.response?.data?.message;

      // ✅ Handle 401 unauthorized only once
      if (status === 401 && !isLoggingOut) {
        isLoggingOut = true; // lock
        localStorage.clear();

        toast.error(message || "Session expired. Please login again.", {
          toastId: "auth-error", // prevent duplicates
        });

        setTimeout(() => {
          if (history) {
            history.push("/login");
          } else {
            window.location = "/login";
          }
        }, 1000);
      }

      return Promise.reject(error);
    }
  );

  return axiosInstance;
};
