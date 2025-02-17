import api from "./api";

const baseUrl = "/materials";

const createOne = async (body) => {
  return await api.post(baseUrl, body);
};

// The API sends one page; the lists take up to 100 items until they page.
const getAll = async (params) => {
  const res = await api.get(baseUrl, { params: { pageSize: 100, ...params } });
  return { ...res, data: res.data.data, meta: res.data.meta };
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
