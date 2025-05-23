import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PLACES } from "../constants/places";
import { useConfirm } from "../context/ConfirmContext";
import { useList, useResourceMutations } from "../hooks/useResource";
import { notify } from "../utils/notify";
import ListState from "./ListState";
import { SelectInput, TextInput } from "./form/Field";

const schemaFor = (place) =>
  z.object({
    name: z.string().trim().min(1, "Le nom est requis.").max(100, "Le nom fait 100 caractères au plus."),
    parent: place.parent
      ? z.coerce.number().int().positive(`Choisissez : ${place.parent.label.toLowerCase()}.`)
      : z.any().optional(),
  });

/** The form that adds a place, or renames and moves the one being edited. */
const PlaceForm = ({ kind, editing, parents, onDone }) => {
  const place = PLACES[kind];
  const { create, update } = useResourceMutations(kind);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schemaFor(place)), defaultValues: { name: "", parent: "" } });

  useEffect(() => {
    reset(
      editing
        ? { name: editing[place.nameKey], parent: place.parent ? editing[place.parent.key] : "" }
        : { name: "", parent: "" },
    );
  }, [editing, place, reset]);

  const onSubmit = async ({ name, parent }) => {
    const body = { [place.nameKey]: name, ...(place.parent ? { [place.parent.key]: parent } : {}) };
    try {
      if (editing) {
        await update.mutateAsync({ id: editing[place.idKey], body });
        notify.success(place.saved);
      } else {
        await create.mutateAsync(body);
        notify.success(place.added);
      }
      reset({ name: "", parent: "" });
      onDone();
    } catch (error) {
      // A duplicate name is the field's problem; anything else goes to a toast.
      if (error.response?.status === 409) setError("name", { message: "Ce nom existe déjà à cet endroit." });
      else notify.error(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby={`${kind}-form-title`}
      className="bg-white rounded-lg shadow-md p-4 mb-4"
    >
      <h2 id={`${kind}-form-title`} className="text-lg font-semibold mb-3">
        {editing ? `Modifier ${place.the} « ${editing[place.nameKey]} »` : `Ajouter ${place.a}`}
      </h2>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <TextInput
          id={`${kind}-name`}
          label="Nom"
          error={errors.name}
          autoComplete="off"
          {...register("name")}
        />
        {place.parent && (
          <SelectInput
            id={`${kind}-parent`}
            label={place.parent.label}
            error={errors.parent}
            placeholder={`Choisir : ${place.parent.label.toLowerCase()}`}
            options={(parents ?? []).map((p) => ({
              value: p[PLACES[place.parent.resource].idKey],
              label: p[PLACES[place.parent.resource].nameKey],
            }))}
            {...register("parent")}
          />
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded-md bg-primary text-white disabled:opacity-60"
        >
          {isSubmitting ? "Enregistrement…" : editing ? "Enregistrer" : "Ajouter"}
        </button>
        {editing && (
          <button type="button" onClick={onDone} className="px-4 py-2 rounded-md border border-gray-300">
            Annuler
          </button>
        )}
      </div>
    </form>
  );
};

/**
 * The places of one level of the facility (structures, services, bureaux or
 * salles): the list with its parent, and the forms to add, edit and remove.
 */
const PlaceTable = ({ kind }) => {
  const place = PLACES[kind];
  const query = useList(kind);
  const parentsQuery = useList(place.parent?.resource ?? "structures", undefined, {
    enabled: Boolean(place.parent),
  });
  const parents = place.parent ? parentsQuery.data : null;
  const { remove } = useResourceMutations(kind);
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null);

  const parentName = (row) => {
    const parentPlace = PLACES[place.parent.resource];
    return parents?.find((p) => p[parentPlace.idKey] === row[place.parent.key])?.[parentPlace.nameKey] ?? "—";
  };

  const handleDelete = async (row) => {
    const ok = await confirm({
      title: `Supprimer ${place.the} « ${row[place.nameKey]} » ?`,
      message: "La suppression est refusée tant que des éléments y sont rattachés.",
    });
    if (!ok) return;
    try {
      await remove.mutateAsync(row[place.idKey]);
      if (editing?.[place.idKey] === row[place.idKey]) setEditing(null);
      notify.success("Supprimé.");
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <div>
      <PlaceForm kind={kind} editing={editing} parents={parents} onDone={() => setEditing(null)} />
      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <ListState query={query} empty={place.none}>
          <table className="w-full min-w-[600px] border-collapse">
            <caption className="sr-only">{place.title}</caption>
            <thead>
              <tr className="border-b border-lightGray text-left">
                <th scope="col" className="p-3 font-medium">
                  Nom
                </th>
                {place.parent && (
                  <th scope="col" className="p-3 font-medium">
                    {place.parent.label}
                  </th>
                )}
                <th scope="col" className="p-3 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {query.data?.map((row) => (
                <tr key={row[place.idKey]} className="border-b border-lightGray last:border-0">
                  <td className="p-3">{row[place.nameKey]}</td>
                  {place.parent && <td className="p-3 text-gray-600">{parentName(row)}</td>}
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(row)}
                        className="px-3 py-1 rounded-md border border-gray-300 hover:bg-gray-50"
                        aria-label={`Modifier ${row[place.nameKey]}`}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        className="px-3 py-1 rounded-md border border-red-300 text-red-700 hover:bg-red-50"
                        aria-label={`Supprimer ${row[place.nameKey]}`}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ListState>
      </div>
    </div>
  );
};

export default PlaceTable;
