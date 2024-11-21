import api from "./api";

const baseUrl = "/material";

const createOne = async (body) => {
  return await api.post(`${baseUrl}/materials`, body);
};

const getAll = async () => {
  return await api.get(`${baseUrl}/materials`);
};

const getOneById = async (id) => {
  return await api.get(`${baseUrl}/materials/${id}`);
};

const updateOne = async (id, body) => {
  return await api.put(`${baseUrl}/materials/${id}`, body);
};

const deleteOne = async (id) => {
  return await api.delete(`${baseUrl}/materials/${id}`);
};

export default {
  createOne,
  getAll,
  getOneById,
  updateOne,
  deleteOne,
};
