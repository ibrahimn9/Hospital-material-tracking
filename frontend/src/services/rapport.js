import api from "./api";

const baseUrl = "/rapports";

const getAll = async () => {
  return await api.get(baseUrl);
};

export default {
  getAll,
};
