import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import React, { type ComponentProps, useState } from "react";

type PasswordVisibilityInputProps = Omit<ComponentProps<typeof Input>, "type">;

export function PasswordVisibilityInput({ className, onKeyDown, onKeyUp, onBlur, ...inputProps }: PasswordVisibilityInputProps) {
  const [visible, setVisible] = useState(false);
  // Majuscules verrouillées : signalées pendant la saisie (cause fréquente d’échec de connexion).
  const [capsLock, setCapsLock] = useState(false);
  const readCaps = (event: React.KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState?.("CapsLock") ?? false);

  return <div className="relative">
    <Input {...inputProps} type={visible ? "text" : "password"} className={cn("pr-11", className)}
      onKeyDown={event => { readCaps(event); onKeyDown?.(event); }} onKeyUp={event => { readCaps(event); onKeyUp?.(event); }} onBlur={event => { setCapsLock(false); onBlur?.(event); }} />
    {capsLock && <span role="status" className="check-pop absolute -top-2.5 right-10 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm">Majuscules activées</span>}
    <button type="button" aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-pressed={visible} title={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setVisible(current => !current)} className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
      {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
    </button>
  </div>;
}
