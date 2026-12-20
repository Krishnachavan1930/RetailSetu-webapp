import axios from 'axios';

const axiosInstance = axios.create({
  // baseURL: 'http://apalabajar.com:5454/api',// Change this to your API base URL
  baseURL: 'http://localhost:5454/api',
  withCredentials: true, // Include credentials (cookies) in requests
});

// Attach authToken from localStorage to every request as Authorization header
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
