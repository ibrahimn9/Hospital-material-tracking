import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDemandeActions } from "../hooks/useResource";
import { notify } from "../utils/notify";
import { TextArea } from "./form/Field";

// The two steps that need words: why a request is refused, what was done.
const MODES = {
  reject: {
    field: "remarque",
    label: "Raison du refus",
    max: 255,
    required: "Indiquez la raison du refus.",
    submit: "Rejeter la demande",
    done: "Demande rejetée.",
    danger: true,
  },
  close: {
    field: "context",
    label: "Rapport d'intervention",
    max: 5000,
    required: "Décrivez le travail effectué.",
    submit: "Clôturer avec ce rapport",
    done: "Demande clôturée avec son rapport.",
    danger: false,
  },
};

/** Refuses a request with its reason, or closes it with the report of the work done. */
const RequestActionForm = ({ demande, mode, onDone }) => {
  const config = MODES[mode];
  const { reject, close } = useDemandeActions();
  const schema = z.object({
    text: z.string().trim().min(1, config.required).max(config.max, `${config.max} caractères au plus.`),
  });
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { text: "" } });

  // The form opens on a click: the field it opened for takes the focus.
  useEffect(() => setFocus("text"), [setFocus]);

  const onSubmit = async ({ text }) => {
    try {
      if (mode === "reject") await reject.mutateAsync({ id: demande.id, remarque: text });
      else await close.mutateAsync({ id: demande.id, context: text });
      notify.success(config.done);
      onDone();
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-3">
      <TextArea
        id={`${mode}-${demande.id}`}
        label={config.label}
        rows={mode === "close" ? 4 : 2}
        error={errors.text}
        {...register("text")}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`px-3 py-2 rounded-md text-white disabled:opacity-60 ${
            config.danger ? "bg-red-600 hover:bg-red-700" : "bg-primary"
          }`}
        >
          {isSubmitting ? "Envoi…" : config.submit}
        </button>
        <button type="button" onClick={onDone} className="px-3 py-2 rounded-md border border-gray-300">
          Annuler
        </button>
      </div>
    </form>
  );
};

export default RequestActionForm;
