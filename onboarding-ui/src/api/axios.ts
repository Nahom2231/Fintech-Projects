import axios from "axios";

const api = axios.create({

  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8081"

});

api.interceptors.request.use(

  (config) => {

    const token =
      localStorage.getItem(
        "accessToken"
      );

    if (token) {

      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  }

);

api.interceptors.response.use(

  (response) => response,

  async (error) => {

    if (
      error.response?.status === 401
    ) {

      localStorage.clear();

      window.location.href = "/";
    }

    if (error.response?.data?.message) {
      error.message = error.response.data.message;
    }

    return Promise.reject(error);
  }

);

export default api;