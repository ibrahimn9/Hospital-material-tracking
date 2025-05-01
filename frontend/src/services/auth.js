import api from "./api";

const baseUrl = "/auth";

const login = async (body) => {
  return await api.post(`${baseUrl}/login`, body);
};

/** The signed-in account, from the session cookie. */
const me = async () => {
  return await api.get(`${baseUrl}/me`);
};

const logout = async () => {
  return await api.post(`${baseUrl}/logout`);
};

/** Changes the name of the signed-in account's holder: { nom, prenom }. */
const updateProfile = async (body) => {
  return await api.patch(`${baseUrl}/profile`, body);
};

/** Changes one's password: { currentPassword, newPassword }. Other sessions end. */
const changePassword = async (body) => {
  return await api.patch(`${baseUrl}/password`, body);
};

export default {
  login,
  me,
  logout,
  updateProfile,
  changePassword,
};
