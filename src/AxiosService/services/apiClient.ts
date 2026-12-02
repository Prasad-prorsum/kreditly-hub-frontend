


import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from "axios";
import { getStoredToken, clearAuthStorage } from "@/Store/storage";
 

 const BASE_URL =  "http://192.168.0.103:8000";
//  const BASE_URL =  "http://localhost:8000" AI;
 
export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});
 
// Request Interceptor: Attach JWT token if present
apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
 
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
 
    // If data is FormData, remove default Content-Type so browser/Axios sets multipart boundary
    if (config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
    }
 
    if (process.env.NODE_ENV !== "production") {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.params || "");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
 
// Response Interceptor: Return response.data and handle errors cleanly
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
 
    console.log(response.data);
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    let message = "Something went wrong. Please try again.";
 
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.response?.data?.detail) {
      message = error.response.data.detail;
    } else if (error.message) {
      message = error.message;
    }
 
    if (status === 401) {
      clearAuthStorage();
    }
 
    return Promise.reject({
      status: status || false,
      message,
      data: error.response?.data || null,
      originalError: error,
    });
  }
);
 
const BASE_URL3 =  "http://192.168.0.103:8002";
export const apiClient3: AxiosInstance = axios.create({
  baseURL: BASE_URL3,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});
apiClient3.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
 
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
 
    // If data is FormData, remove default Content-Type so browser/Axios sets multipart boundary
    if (config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
    }
 
    if (process.env.NODE_ENV !== "production") {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.params || "");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
 
// Response Interceptor: Return response.data and handle errors cleanly
apiClient3.interceptors.response.use(
  (response: AxiosResponse) => {
 
    console.log(response.data);
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    let message = "Something went wrong. Please try again.";
 
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.response?.data?.detail) {
      message = error.response.data.detail;
    } else if (error.message) {
      message = error.message;
    }
 
    if (status === 401) {
      clearAuthStorage();
    }
 
    return Promise.reject({
      status: status || false,
      message,
      data: error.response?.data || null,
      originalError: error,
    });
  }
);
 


const BASE_URL2 =  "http://192.168.0.113:8080";
export const apiClient2: AxiosInstance = axios.create({
  baseURL: BASE_URL2,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});
 
// Request Interceptor: Attach JWT token if present
apiClient2.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
 
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
 
    // If data is FormData, remove default Content-Type so browser/Axios sets multipart boundary
    if (config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
    }
 
    if (process.env.NODE_ENV !== "production") {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.params || "");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
 
// Response Interceptor: Return response.data and handle errors cleanly
apiClient2.interceptors.response.use(
  (response: AxiosResponse) => {
 
    console.log(response.data);
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    let message = "Something went wrong. Please try again.";
 
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.response?.data?.detail) {
      message = error.response.data.detail;
    } else if (error.message) {
      message = error.message;
    }
 
    if (status === 401) {
      clearAuthStorage();
    }
 
    return Promise.reject({
      status: status || false,
      message,
      data: error.response?.data || null,
      originalError: error,
    });
  }
);
 
export default {apiClient2, apiClient, apiClient3};