import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ROLES } from "../constants/accounts";
import { useResourceMutations } from "../hooks/useResource";
import { notify } from "../utils/notify";
import { SelectInput, TextInput } from "./form/Field";

const personName = (label) =>
  z.string().trim().min(1, `${label} est requis.`).max(60, "60 caractères au plus.");

// The password rules of the API (utils/passwordPolicy.js).
const password = z
  .string()
  .min(8, "Au moins 8 caractères.")
  .regex(/[A-Za-z]/, "Des lettres et des chiffres.")
  .regex(/\d/, "Des lettres et des chiffres.");

const schemaFor = (editing) =>
  z.object({
    nom: personName("Le nom"),
    prenom: personName("Le prénom"),
    date_naissance: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La date de naissance est requise.")
      .refine((value) => new Date(value) <= new Date(), "La date ne peut pas être dans le futur."),
    username: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9._-]{3,50}$/, "3 à 50 lettres, chiffres, points, tirets ou soulignés."),
    typeName: z.enum(
      ROLES.map((role) => role.value),
      { errorMap: () => ({ message: "Choisissez le rôle." }) },
    ),
    // Left empty on an edit, the password stays as it is.
    password: editing ? password.or(z.literal("")) : password,
  });

const EMPTY = {
  nom: "",
  prenom: "",
  date_naissance: "",
  username: "",
  typeName: "utilisateur",
  password: "",
};

const valuesOf = (compte) =>
  compte
    ? {
        nom: compte.Personne?.nom ?? "",
        prenom: compte.Personne?.prenom ?? "",
        date_naissance: compte.Personne?.date_naissance ?? "",
        username: compte.username,
        typeName: compte.Type?.TypeName ?? "utilisateur",
        password: "",
      }
    : EMPTY;

/** The form that creates an account, or edits the one given. */
const AccountForm = ({ editing, onDone }) => {
  const { create, update } = useResourceMutations("comptes");
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schemaFor(Boolean(editing))), defaultValues: valuesOf(editing) });

  useEffect(() => reset(valuesOf(editing)), [editing, reset]);

  const onSubmit = async ({ password: newPassword, ...values }) => {
    const body = newPassword ? { ...values, password: newPassword } : values;
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.userId, body });
        notify.success("Compte mis à jour.");
      } else {
        await create.mutateAsync(body);
        notify.success("Compte créé.");
      }
      reset(EMPTY);
      onDone();
    } catch (error) {
      if (error.response?.status === 409)
        setError("username", { message: "Ce nom d'utilisateur est déjà pris." });
      else notify.error(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby="account-form-title"
      className="bg-white rounded-lg shadow-md p-4 mb-4"
    >
      <h2 id="account-form-title" className="text-lg font-semibold mb-3">
        {editing ? `Modifier le compte « ${editing.username} »` : "Créer un compte"}
      </h2>
      <div className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
        <TextInput
          id="account-prenom"
          label="Prénom"
          autoComplete="off"
          error={errors.prenom}
          {...register("prenom")}
        />
        <TextInput id="account-nom" label="Nom" autoComplete="off" error={errors.nom} {...register("nom")} />
        <TextInput
          id="account-birth"
          label="Date de naissance"
          type="date"
          error={errors.date_naissance}
          {...register("date_naissance")}
        />
        <TextInput
          id="account-username"
          label="Nom d'utilisateur"
          autoComplete="off"
          error={errors.username}
          {...register("username")}
        />
        <SelectInput
          id="account-role"
          label="Rôle"
          options={ROLES}
          error={errors.typeName}
          {...register("typeName")}
        />
        <TextInput
          id="account-password"
          label={editing ? "Nouveau mot de passe (facultatif)" : "Mot de passe"}
          type="password"
          autoComplete="new-password"
          error={errors.password}
          {...register("password")}
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded-md bg-primary text-white disabled:opacity-60"
        >
          {isSubmitting ? "Enregistrement…" : editing ? "Enregistrer" : "Créer le compte"}
        </button>
        <button type="button" onClick={onDone} className="px-4 py-2 rounded-md border border-gray-300">
          Annuler
        </button>
      </div>
    </form>
  );
};

export default AccountForm;
