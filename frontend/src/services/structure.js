// services/structure.js
import api from "./api";

const baseUrl = "/structures";

const createOne = async (body) => {
  return await api.post(baseUrl, body);
};

const getAll = async () => {
  return await api.get(baseUrl);
};

const getOneById = async (id) => {
  return await api.get(`${baseUrl}/${id}`);
};

const updateOne = async (id, body) => {
  return await api.put(`${baseUrl}/${id}`, body);
};

const deleteOne = async (id) => {
  return await api.delete(`${baseUrl}/${id}`);
};

export default {
  createOne,
  getAll,
  getOneById,
  updateOne,
  deleteOne,
};
