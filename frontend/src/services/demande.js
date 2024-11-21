import api from "./api";

const baseUrl = "/demandes";

// Create a new Demande
const createOne = async (body) => {
  return await api.post(baseUrl, body);
};

// Get all Demandes
const getAll = async () => {
  return await api.get(baseUrl);
};

// Get a single Demande by its ID
const getOneById = async (id) => {
  return await api.get(`${baseUrl}/${id}`);
};

// Update an existing Demande by its ID
const updateOne = async (id, body) => {
  return await api.put(`${baseUrl}/${id}`, body);
};

// Delete a Demande by its ID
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
