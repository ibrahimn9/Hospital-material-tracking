import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import resources from "../services";
import dashboard from "../services/dashboard";

// Changes to these resources also change the figures of the dashboard.
const AFFECTS_DASHBOARD = ["materials", "demandes", "structures"];

/**
 * The list of a resource, cached under [resource, "list", params] and
 * shared by every component that asks for it.
 * @param {keyof typeof resources} resource
 * @param {object} [params] query string of the list (filters, page)
 * @param {object} [options] more TanStack Query options, such as enabled
 */
export const useList = (resource, params, options) =>
  useQuery({
    queryKey: [resource, "list", params ?? {}],
    queryFn: async () => (await resources[resource].getAll(params)).data,
    ...options,
  });

/**
 * One page of a paged resource, as { data, meta }. The page shown stays on
 * screen while the next one loads, so the table does not blink.
 * @param {keyof typeof resources} resource
 * @param {object} params filters and page
 */
export const usePage = (resource, params) =>
  useQuery({
    queryKey: [resource, "page", params],
    queryFn: () => resources[resource].getPage(params),
    placeholderData: keepPreviousData,
  });

/**
 * One item of a resource, cached under [resource, "one", id].
 * @param {keyof typeof resources} resource
 * @param {number | string} id
 */
export const useOne = (resource, id) =>
  useQuery({
    queryKey: [resource, "one", String(id)],
    queryFn: async () => (await resources[resource].getOneById(id)).data,
  });

/** The repair history of a piece of equipment: its requests, latest first. */
export const useMaterialHistory = (id) =>
  useQuery({
    queryKey: ["materials", "history", String(id)],
    queryFn: () => resources.materials.getHistory(id),
  });

/** The figures of the dashboard; refreshed by every change that moves them. */
export const useDashboard = () => useQuery({ queryKey: ["dashboard"], queryFn: dashboard.get });

/**
 * Create, update and remove for a resource; each refreshes the lists of the
 * resource (and the dashboard) once the API has answered.
 * @param {keyof typeof resources} resource
 */
export const useResourceMutations = (resource) => {
  const queryClient = useQueryClient();
  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: [resource] });
    if (AFFECTS_DASHBOARD.includes(resource)) queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const api = resources[resource];
  return {
    create: useMutation({ mutationFn: (body) => api.createOne(body), onSuccess }),
    update: useMutation({
      mutationFn: (/** @type {{ id: number | string, body: object }} */ { id, body }) =>
        api.updateOne(id, body),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (id) => api.deleteOne(id), onSuccess }),
  };
};

/**
 * The workflow steps of a request: take, reject (with a remark) and close
 * (with the report). Each refreshes the requests, the reports, the history
 * of the equipment and the dashboard, even when it fails: a 409 means
 * someone else moved the request first, and the list should show it.
 */
export const useDemandeActions = () => {
  const queryClient = useQueryClient();
  const onSettled = () => {
    for (const key of ["demandes", "rapports", "materials", "dashboard"])
      queryClient.invalidateQueries({ queryKey: [key] });
  };
  const { demandes } = resources;
  return {
    take: useMutation({ mutationFn: (id) => demandes.take(id), onSettled }),
    reject: useMutation({
      mutationFn: (/** @type {{ id: number, remarque: string }} */ { id, remarque }) =>
        demandes.reject(id, remarque),
      onSettled,
    }),
    close: useMutation({
      mutationFn: (/** @type {{ id: number, context: string }} */ { id, context }) =>
        demandes.close(id, context),
      onSettled,
    }),
  };
};
