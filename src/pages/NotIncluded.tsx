import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

/** Seule la page d’accueil est copiée : les autres liens aboutissent ici. */
export default function NotIncluded() {
  const [location, setLocation] = useLocation();
  return (
    <div className="container max-w-[640px] py-16 text-center">
      <h1 className="font-display text-2xl font-extrabold tracking-[-.03em] text-ink">Page non incluse dans la démonstration</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        <code>{location}</code> n’existe que dans l’application complète.
      </p>
      <Button className="mt-6 rounded-xl" onClick={() => setLocation("/")}>Retour à l’accueil</Button>
    </div>
  );
}
