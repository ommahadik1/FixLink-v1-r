import axios from 'axios';

// Create an Axios instance with base URL and credentials
export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // Crucial for sending Flask session cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

// For multipart/form-data (like image uploads)
export const apiMultipart = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});
