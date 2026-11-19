import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000, // 10 second timeout
});

// Global response interceptor — readable error messages
api.interceptors.response.use(
  res => res,
  err => {
    if (!err.response) {
      // Network error — backend not running
      err.message = 'Cannot connect to server. Please start the backend: cd InterviewAPI && dotnet run';
    } else if (err.response.status === 400) {
      err.message = err.response.data?.message ?? 'Invalid data submitted.';
    } else if (err.response.status === 404) {
      err.message = 'Record not found.';
    } else if (err.response.status === 500) {
      err.message = err.response.data?.message ?? 'Server error. Check backend logs.';
    }
    return Promise.reject(err);
  }
);

export default api;
