import { toast } from "sonner";

export const UNAUTHED_ERR_MSG = "UNAUTHORIZED";

// Pas d'OAuth dans la démonstration : on invite à utiliser le formulaire e-mail.
export const startLogin = () => {
  toast.info("Démonstration : connectez-vous avec n’importe quel e-mail et mot de passe.");
};
