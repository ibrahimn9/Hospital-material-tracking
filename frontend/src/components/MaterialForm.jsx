import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MATERIAL_TYPES, STATES } from "../constants/materials";
import { useList, useResourceMutations } from "../hooks/useResource";
import { notify } from "../utils/notify";
import { fullName } from "../utils/people";
import { SelectInput, TextArea, TextInput } from "./form/Field";

const required = (label) =>
  z.string().trim().min(1, `${label} est requis.`).max(100, "100 caractères au plus.");
const reference = (message) => z.coerce.number({ invalid_type_error: message }).int().positive(message);

// The rules of the API (validators/materialValidators.js), checked before sending.
const schema = z.object({
  materialName: required("Le nom"),
  model: required("Le modèle"),
  type: z.enum(MATERIAL_TYPES, { errorMap: () => ({ message: "Choisissez le type." }) }),
  stateID: reference("Choisissez l'état."),
  salleID: reference("Choisissez la salle."),
  respID: reference("Choisissez le responsable."),
  desc: z.string().trim().max(255, "255 caractères au plus."),
});

const EMPTY = { materialName: "", model: "", type: "", stateID: "1", salleID: "", respID: "", desc: "" };

const valuesOf = (material) =>
  material
    ? {
        materialName: material.materialName,
        model: material.model,
        type: material.type,
        stateID: String(material.stateID),
        salleID: String(material.salleID),
        respID: String(material.respID),
        desc: material.desc ?? "",
      }
    : EMPTY;

/** The form that adds a piece of equipment, or edits the one given. */
const MaterialForm = ({ editing, onDone }) => {
  const { create, update } = useResourceMutations("materials");
  const { data: salles = [] } = useList("salles");
  const { data: comptes = [] } = useList("comptes");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: valuesOf(editing) });

  useEffect(() => reset(valuesOf(editing)), [editing, reset]);

  const onSubmit = async ({ desc, ...values }) => {
    const body = { ...values, desc: desc || null };
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.materialID, body });
        notify.success("Matériel mis à jour.");
      } else {
        await create.mutateAsync(body);
        notify.success("Matériel ajouté.");
      }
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
      aria-labelledby="material-form-title"
      className="bg-white rounded-lg shadow-md p-4 mb-4"
    >
      <h2 id="material-form-title" className="text-lg font-semibold mb-3">
        {editing ? `Modifier « ${editing.materialName} »` : "Ajouter un matériel"}
      </h2>
      <div className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
        <TextInput id="material-name" label="Nom" error={errors.materialName} {...register("materialName")} />
        <TextInput id="material-model" label="Modèle" error={errors.model} {...register("model")} />
        <SelectInput
          id="material-type"
          label="Type"
          placeholder="Choisir le type"
          error={errors.type}
          options={MATERIAL_TYPES.map((type) => ({ value: type, label: type }))}
          {...register("type")}
        />
        <SelectInput
          id="material-state"
          label="État"
          error={errors.stateID}
          options={STATES.map((state) => ({ value: String(state.id), label: state.label }))}
          {...register("stateID")}
        />
        <SelectInput
          id="material-salle"
          label="Salle"
          placeholder="Choisir la salle"
          error={errors.salleID}
          options={salles.map((salle) => ({ value: String(salle.salleID), label: salle.salleName }))}
          {...register("salleID")}
        />
        <SelectInput
          id="material-resp"
          label="Responsable"
          placeholder="Choisir le responsable"
          error={errors.respID}
          options={comptes.map((compte) => ({ value: String(compte.userId), label: fullName(compte) }))}
          {...register("respID")}
        />
      </div>
      <TextArea
        id="material-desc"
        label="Description (facultative)"
        error={errors.desc}
        {...register("desc")}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded-md bg-primary text-white disabled:opacity-60"
        >
          {isSubmitting ? "Enregistrement…" : editing ? "Enregistrer" : "Ajouter"}
        </button>
        <button type="button" onClick={onDone} className="px-4 py-2 rounded-md border border-gray-300">
          Annuler
        </button>
      </div>
    </form>
  );
};

export default MaterialForm;
