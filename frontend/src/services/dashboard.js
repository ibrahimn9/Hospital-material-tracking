import api from "./api";

/**
 * The figures of the home pages, computed by the API: the equipment by
 * state, type and structure, and the requests by status and by month.
 */
const get = async () => (await api.get("/dashboard")).data;

export default { get };
