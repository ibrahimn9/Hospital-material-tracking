import axios from "axios";

// Where the API lives: VITE_API_URL in frontend/.env, the local API by default.
const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

/**
 * The client every service uses: it targets /api/v1 and sends the session
 * cookie with each request.
 */
const api = axios.create({
  baseURL: `${apiUrl.replace(/\/$/, "")}/api/v1`,
  withCredentials: true,
});

export default api;
