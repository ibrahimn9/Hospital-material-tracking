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

/** One page of the equipment matching the filters: { data, meta: { page, pageSize, total, pages } }. */
const getPage = async (params) => (await api.get(baseUrl, { params })).data;

/** Every item matching the filters, page after page of 100 (the API's largest). */
const getEveryPage = async (params) => {
  const items = [];
  for (let page = 1; ; page += 1) {
    const { data, meta } = await getPage({ ...params, page, pageSize: 100 });
    items.push(...data);
    if (page >= meta.pages) return items;
  }
};

/** The whole inventory matching the filters, as a CSV file: { blob, headers } (staff only). */
const exportCsv = async (params) => {
  const res = await api.get(`${baseUrl}/export`, { params, responseType: "blob" });
  return { blob: res.data, headers: res.headers };
};

const getOneById = async (id) => {
  return await api.get(`${baseUrl}/${id}`);
};

/** The requests filed about an item, latest first, with technician and report (staff only). */
const getHistory = async (id) => (await api.get(`${baseUrl}/${id}/history`)).data;

const updateOne = async (id, body) => {
  return await api.put(`${baseUrl}/${id}`, body);
};

const deleteOne = async (id) => {
  return await api.delete(`${baseUrl}/${id}`);
};

export default {
  createOne,
  getAll,
  getPage,
  getEveryPage,
  exportCsv,
  getOneById,
  getHistory,
  updateOne,
  deleteOne,
};
