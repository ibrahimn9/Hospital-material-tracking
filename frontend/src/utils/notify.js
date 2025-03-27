import { toast } from "sonner";

/** The message of a failed API call: the API's own words when it sent some. */
export const errorMessage = (error, fallback = "Une erreur est survenue, veuillez réessayer.") =>
  error?.response?.data?.message ||
  (error?.request && !error?.response ? "Le serveur ne répond pas." : fallback);

/** Toasts for the outcome of an action. */
export const notify = {
  success: (message) => toast.success(message),
  error: (error, fallback) => toast.error(errorMessage(error, fallback)),
};
