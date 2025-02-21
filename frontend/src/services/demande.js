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

// The steps of the workflow: take, refuse with a reason, close with a report
const take = async (id, technicianId) => {
  return await api.post(`${baseUrl}/${id}/take`, technicianId ? { technicianId } : {});
};

const reject = async (id, remarque) => {
  return await api.post(`${baseUrl}/${id}/reject`, { remarque });
};

const close = async (id, context) => {
  return await api.post(`${baseUrl}/${id}/close`, { context });
};

export default {
  take,
  reject,
  close,
  createOne,
  getAll,
  getOneById,
  updateOne,
  deleteOne,
};
