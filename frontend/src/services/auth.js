import api from "./api";

const baseUrl = "/auth";

const login = async (body) => {
  return await api.post(`${baseUrl}/login`, body);
};

const verifyToken = async (body) => {
  return await api.post(`${baseUrl}/verifytoken`, body);
};

/** The signed-in account, from the session cookie. */
const me = async () => {
  return await api.get(`${baseUrl}/me`);
};

const logout = async () => {
  return await api.post(`${baseUrl}/logout`);
};

export default {
  login,
  verifyToken,
  me,
  logout,
};
