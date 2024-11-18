import api from "./api";

const baseUrl = "/auth";

const login = async (body) => {
  return await api.post(`${baseUrl}/login`, body);
};

const verifyToken = async (body) => {
  return await api.post(`${baseUrl}/verifytoken`, body);
};

export default {
  login,
  verifyToken
};
