import { toast } from "react-toastify";

const errorHandler = (err) => {
  if (err.response?.data) {
    const { message, status, error } = err.response.data;

    if (status === 0 && Array.isArray(error) && error.length > 0) {
      error.forEach((e) => toast.error(e.message, { toastId: e.message }));
      return;
    }

    if (message) {
      toast.error(message, { toastId: message }); 
      return;
    }

    toast.error("Something went wrong!", { toastId: "generic-error" });
  } else {
    toast.error("An error occurred", { toastId: "network-error" });
  }
};


export default errorHandler;
