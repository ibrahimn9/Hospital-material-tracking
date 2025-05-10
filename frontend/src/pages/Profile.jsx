import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { TextInput } from "../components/form/Field";
import { roleLabel } from "../constants/accounts";
import { useStateContext } from "../context/StateContext";
import auth from "../services/auth";
import { notify } from "../utils/notify";
import { usePageTitle } from "../hooks/usePageTitle";

const personName = (label) =>
  z.string().trim().min(1, `${label} est requis.`).max(60, "60 caractères au plus.");

const nameSchema = z.object({ prenom: personName("Le prénom"), nom: personName("Le nom") });

// The password rules of the API (utils/passwordPolicy.js).
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Entrez votre mot de passe actuel."),
    newPassword: z
      .string()
      .min(8, "Au moins 8 caractères.")
      .regex(/[A-Za-z]/, "Des lettres et des chiffres.")
      .regex(/\d/, "Des lettres et des chiffres."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les deux mots de passe ne correspondent pas.",
  });

const card = "bg-white rounded-lg shadow-md p-6";
const submit = "px-4 py-2 rounded-md bg-primary text-white disabled:opacity-60";

/** One's name, as the app greets one with it. */
const NameForm = () => {
  const { userData, setUserData } = useStateContext();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(nameSchema),
    values: { prenom: userData?.prenom ?? "", nom: userData?.nom ?? "" },
  });

  const onSubmit = async (values) => {
    try {
      const res = await auth.updateProfile(values);
      setUserData(res.data.data.user);
      notify.success("Votre nom a été mis à jour.");
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={card} aria-labelledby="name-title">
      <h2 id="name-title" className="text-lg font-semibold mb-4">
        Identité
      </h2>
      <TextInput
        id="profile-prenom"
        label="Prénom"
        autoComplete="given-name"
        error={errors.prenom}
        {...register("prenom")}
      />
      <TextInput
        id="profile-nom"
        label="Nom"
        autoComplete="family-name"
        error={errors.nom}
        {...register("nom")}
      />
      <button type="submit" disabled={isSubmitting || !isDirty} className={submit}>
        {isSubmitting ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
};

/** A new password, once the current one is confirmed. */
const PasswordForm = () => {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      await auth.changePassword({ currentPassword, newPassword });
      reset();
      notify.success("Mot de passe changé. Vos autres sessions sont fermées.");
    } catch (error) {
      // A wrong current password is that field's problem; the rest is a toast.
      if (error.response?.status === 400)
        setError("currentPassword", { message: error.response.data.message });
      else notify.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={card} aria-labelledby="password-title">
      <h2 id="password-title" className="text-lg font-semibold mb-4">
        Mot de passe
      </h2>
      <TextInput
        id="profile-current"
        label="Mot de passe actuel"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword}
        {...register("currentPassword")}
      />
      <TextInput
        id="profile-new"
        label="Nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword}
        {...register("newPassword")}
      />
      <TextInput
        id="profile-confirm"
        label="Confirmer le nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        {...register("confirmPassword")}
      />
      <p className="text-sm text-gray-500 mb-3">Au moins 8 caractères, avec des lettres et des chiffres.</p>
      <button type="submit" disabled={isSubmitting} className={submit}>
        {isSubmitting ? "Enregistrement…" : "Changer le mot de passe"}
      </button>
    </form>
  );
};

/** The signed-in account: its name and its password. */
const Profile = () => {
  usePageTitle("Mon profil");
  const { userData } = useStateContext();
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary">Mon profil</h1>
      <p className="text-gray-600 mb-6">
        {userData?.username} · {roleLabel(userData?.type)}
      </p>
      <div className="grid gap-6 lg:grid-cols-2 max-w-5xl">
        <NameForm />
        <PasswordForm />
      </div>
    </div>
  );
};

export default Profile;
