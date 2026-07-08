import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  return config;
}, (error) => {
  return Promise.reject(error);
});

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || 'An error occurred';

      switch (status) {
        case 400:
          toast.error(message || 'Bad Request');
          break;
        case 401:
          toast.error(message || 'Unauthorized');
          break;
        case 403:
          toast.error(message || 'Forbidden');
          break;
        case 404:
          toast.error(message || 'Resource Not Found');
          break;
        case 409:
          toast.error(message || 'Conflict');
          break;
        case 422:
          // We let components handle validation errors, but we can optionally show a general message
          // toast.error('Validation failed');
          break;
        case 500:
          toast.error(message || 'Server Error');
          break;
        default:
          toast.error(message || 'Something went wrong');
      }
    } else if (error.request) {
      toast.error('Network Error. Please check your connection.');
    } else {
      toast.error('Something went wrong!');
    }
    return Promise.reject(error);
  }
);

export default api;
