import { useTheme } from "next-themes";
import { CheckCircle2, CircleAlert, Info, Loader2, TriangleAlert } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Icône de chaque type dans une pastille ronde teintée : le type se lit d’un coup d’œil. */
const badge = (tone: string, icon: React.ReactNode) => <span aria-hidden="true" className={`grid size-7 place-items-center rounded-full ${tone}`}>{icon}</span>;
const toastIcons = {
  success: badge("bg-emerald-500/15 text-emerald-600 dark:text-emerald-300", <CheckCircle2 className="size-4" />),
  error: badge("bg-red-500/15 text-red-600 dark:text-red-300", <CircleAlert className="size-4" />),
  warning: badge("bg-amber-500/20 text-amber-600 dark:text-amber-300", <TriangleAlert className="size-4" />),
  info: badge("bg-sky-500/15 text-sky-600 dark:text-sky-300", <Info className="size-4" />),
  loading: badge("bg-primary/10 text-primary", <Loader2 className="size-4 animate-spin" />),
};

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-center"
      offset={{ top: "calc(env(safe-area-inset-top) + 4.75rem)" }}
      mobileOffset={{ top: "calc(env(safe-area-inset-top) + 4rem)" }}
      icons={toastIcons}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          // Le conteneur d’icône de Sonner fait 16 px : on l’agrandit pour la pastille.
          icon: "!m-0 !mr-1 !size-7 !justify-center",
          // `!` : les styles intégrés de Sonner (fond/bordure neutres) priment sinon sur ces teintes.
          success: "!border-emerald-500/35 !bg-emerald-50 !text-emerald-950 dark:!bg-[color-mix(in_oklab,var(--color-emerald-500)_16%,var(--popover))] dark:!text-emerald-50",
          error: "!border-red-500/35 !bg-red-50 !text-red-950 dark:!bg-[color-mix(in_oklab,var(--color-red-500)_18%,var(--popover))] dark:!text-red-50",
          warning: "!border-amber-500/40 !bg-amber-50 !text-amber-950 dark:!bg-[color-mix(in_oklab,var(--color-amber-500)_16%,var(--popover))] dark:!text-amber-50",
          info: "!border-sky-500/35 !bg-sky-50 !text-sky-950 dark:!bg-[color-mix(in_oklab,var(--color-sky-500)_16%,var(--popover))] dark:!text-sky-50",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
