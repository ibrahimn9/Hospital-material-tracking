import api from "./api";

const baseUrl = "/rapports";

const createOne = async (body) => {
  return await api.post(baseUrl, body);
};

const getAll = async () => {
  return await api.get(baseUrl);
};

export default {
  createOne,
  getAll
};
