import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Global response interceptor — readable error messages
api.interceptors.response.use(
  res => res,
  err => {
    if (!err.response) {
      err.message = 'Cannot connect to server. Please start the backend: cd InterviewAPI && dotnet run';
    } else if (err.response.status === 400) {
      err.message = err.response.data?.message ?? 'Invalid data submitted.';
    } else if (err.response.status === 401) {
      // ← This was missing — was swallowing the actual 401 message
      err.message = err.response.data?.message ?? 'Invalid email or password.';
    } else if (err.response.status === 404) {
      err.message = 'Record not found.';
    } else if (err.response.status === 409) {
      err.message = err.response.data?.message ?? 'Already exists.';
    } else if (err.response.status === 500) {
      err.message = err.response.data?.message ?? 'Server error. Check backend logs.';
    }
    return Promise.reject(err);
  }
);

export default api;
