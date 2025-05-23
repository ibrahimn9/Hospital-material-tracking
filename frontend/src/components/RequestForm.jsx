import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MATERIAL_TYPES } from "../constants/materials";
import { useStateContext } from "../context/StateContext";
import { useList, useResourceMutations } from "../hooks/useResource";
import { notify } from "../utils/notify";
import { SelectInput, TextArea } from "./form/Field";

const schema = z.object({
  // Empty when the equipment is not in the list: the request names its type only.
  materialID: z.string(),
  type: z.enum(MATERIAL_TYPES, { errorMap: () => ({ message: "Choisissez le type de matériel." }) }),
  desc: z.string().trim().min(1, "Décrivez le problème.").max(255, "255 caractères au plus."),
});

const EMPTY = { materialID: "", type: "", desc: "" };

/** The form that files a repair request, about one of one's items or not. */
const RequestForm = ({ onDone }) => {
  const { userData } = useStateContext();
  const { create } = useResourceMutations("demandes");
  const { data: materials = [] } = useList("materials", { respID: userData?.id });
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });

  // Choosing an item fills in its type.
  const materialID = watch("materialID");
  useEffect(() => {
    const material = materials.find((m) => String(m.materialID) === materialID);
    if (material) setValue("type", material.type, { shouldValidate: true });
  }, [materialID, materials, setValue]);

  const onSubmit = async ({ materialID: id, type, desc }) => {
    try {
      await create.mutateAsync({ type, desc, materialID: id ? Number(id) : null });
      notify.success("Demande envoyée.");
      reset(EMPTY);
      onDone();
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby="request-form-title"
      className="bg-white rounded-lg shadow-md p-4 mb-4"
    >
      <h2 id="request-form-title" className="text-lg font-semibold mb-3">
        Nouvelle demande de réparation
      </h2>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <SelectInput
          id="request-material"
          label="Matériel concerné"
          placeholder="Autre / non listé"
          error={errors.materialID}
          options={materials.map((m) => ({
            value: String(m.materialID),
            label: `${m.materialName} · ${m.model}`,
          }))}
          {...register("materialID")}
        />
        <SelectInput
          id="request-type"
          label="Type de matériel"
          placeholder="Choisir le type"
          error={errors.type}
          options={MATERIAL_TYPES.map((type) => ({ value: type, label: type }))}
          {...register("type")}
        />
      </div>
      <TextArea
        id="request-desc"
        label="Description du problème"
        placeholder="Ce qui ne fonctionne pas, depuis quand…"
        error={errors.desc}
        {...register("desc")}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded-md bg-primary text-white disabled:opacity-60"
        >
          {isSubmitting ? "Envoi…" : "Envoyer la demande"}
        </button>
        <button type="button" onClick={onDone} className="px-4 py-2 rounded-md border border-gray-300">
          Annuler
        </button>
      </div>
    </form>
  );
};

export default RequestForm;
