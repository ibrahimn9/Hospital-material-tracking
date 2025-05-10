import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import images from "../constants/images";
import { useStateContext } from "../context/StateContext";
import auth from "../services/auth";
import { errorMessage } from "../utils/notify";
import { usePageTitle } from "../hooks/usePageTitle";

const schema = z.object({
  username: z.string().trim().min(1, "Entrez votre nom d'utilisateur."),
  password: z.string().min(1, "Entrez votre mot de passe."),
});

const input = (error) =>
  `px-4 py-3 mt-1 rounded-md shadow-sm border w-full focus:outline-none focus:ring-2 focus:ring-primary/40 ${
    error ? "border-red-500" : "border-darkGray"
  }`;

const Authentication = () => {
  usePageTitle("Connexion");
  const navigate = useNavigate();
  const { userData, setUserData } = useStateContext();
  // The page a visitor asked for before signing in (see RequireRole).
  const from = useLocation().state?.from;
  const [failure, setFailure] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { username: "", password: "" } });

  const onSubmit = async (credentials) => {
    setFailure(null);
    try {
      const response = await auth.login(credentials);
      const user = response.data.data.user;
      setUserData(user);
      // Back to the page asked for when it belongs to this account's area.
      const home = `/${user.type}`;
      navigate(from === home || from?.startsWith(`${home}/`) ? from : home, { replace: true });
    } catch (error) {
      setFailure(errorMessage(error, "La connexion a échoué, veuillez réessayer."));
    }
  };

  if (userData) return <Navigate to={`/${userData.type}`} replace />;

  return (
    <main className="h-screen w-full auth-bg flex justify-center items-center">
      <div className="h-auto w-[95%] md:w-[70%] lg:w-[42%] flex flex-col items-center mt-[-100px]">
        <img src={images.logo} alt="MatGuard" width="180" />
        <h1 className="sr-only">Connexion à MatGuard</h1>
        {failure && (
          <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mt-10 w-[80%]"
            role="alert"
          >
            <span className="text-sm">{failure}</span>
          </div>
        )}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className={`${failure ? "mt-2" : "mt-14"} w-[80%]`}
        >
          <div>
            <label htmlFor="login-username" className="font-normal text-darkGray">
              Nom d&apos;utilisateur
            </label>
            <input
              id="login-username"
              autoComplete="username"
              placeholder="Entrez votre identifiant"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? "login-username-error" : undefined}
              className={input(errors.username)}
              {...register("username")}
            />
            {errors.username && (
              <p id="login-username-error" className="mt-1 text-sm text-red-600">
                {errors.username.message}
              </p>
            )}
          </div>
          <div className="mt-8">
            <label htmlFor="login-password" className="font-normal text-darkGray">
              Mot de passe
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Entrez votre mot de passe"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              className={input(errors.password)}
              {...register("password")}
            />
            {errors.password && (
              <p id="login-password-error" className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="py-3 w-full rounded-md bg-primary text-white font-semibold mt-10 hover:opacity-80 transition disabled:opacity-60"
          >
            {isSubmitting ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default Authentication;
