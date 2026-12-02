import { useIsFetching } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";

/** Délai avant d’afficher la barre : un chargement instantané (cache) ne la fait pas clignoter. */
const SHOW_DELAY_MS = 120;
/** Plafond tant que le chargement n’est pas terminé : les derniers pourcents attendent la fin réelle. */
const CEILING = 92;

/**
 * Barre de progression du haut de l’en-tête (déterminée, de gauche à droite) : elle démarre à 8 %,
 * avance d’elle-même de moins en moins vite, accélère quand les requêtes en cours se terminent,
 * puis file jusqu’à 100 % et s’efface à la fin du chargement.
 */
export function HeaderProgressBar({ active }: { active: boolean }) {
  const fetching = useIsFetching();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [finishing, setFinishing] = useState(false);
  // Plus grand nombre de requêtes en vol depuis le début du chargement (dénominateur de la progression réelle).
  const peak = useRef(0);

  // Début : la barre apparaît (après un court délai) et repart de 8 % à chaque chargement.
  useEffect(() => {
    if (!active) return;
    peak.current = 0;
    const timer = window.setTimeout(() => {
      setFinishing(false);
      setVisible(true);
      setProgress(8);
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  // Avance continue, de plus en plus lente à l’approche du plafond.
  useEffect(() => {
    if (!active || !visible) return;
    const timer = window.setInterval(() => setProgress(current => current >= CEILING ? current : current + Math.max(0.3, (CEILING - current) * 0.07)), 200);
    return () => window.clearInterval(timer);
  }, [active, visible]);

  // Progression réelle : part des requêtes déjà terminées depuis le début du chargement.
  useEffect(() => {
    if (!active) return;
    peak.current = Math.max(peak.current, fetching);
    if (!visible || !peak.current) return;
    const done = (peak.current - fetching) / peak.current;
    setProgress(current => Math.max(current, Math.min(CEILING, 8 + done * (CEILING - 8))));
  }, [active, fetching, visible]);

  // Fin : la barre file jusqu’à 100 %, s’efface puis revient à zéro.
  useEffect(() => {
    if (active || !visible) return;
    setFinishing(true);
    setProgress(100);
    const hide = window.setTimeout(() => setVisible(false), 320);
    return () => window.clearTimeout(hide);
  }, [active, visible]);

  // Une fois effacée (fondu terminé), la barre revient à zéro pour le prochain chargement.
  useEffect(() => {
    if (visible) return;
    const reset = window.setTimeout(() => { setProgress(0); setFinishing(false); }, 400);
    return () => window.clearTimeout(reset);
  }, [visible]);

  const value = Math.round(progress);
  return <div role="progressbar" aria-label="Chargement de la page" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-hidden={!visible}
    data-testid="header-progress" data-state={visible ? (finishing ? "done" : "loading") : "idle"}
    className="header-progress pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] transition-opacity duration-300 ease-out"
    style={{ opacity: visible ? 1 : 0 }}>
    <div className="header-progress-fill relative h-full rounded-r-full" style={{ width: `${progress}%`, transitionDuration: finishing ? "260ms" : progress <= 8 ? "0ms" : "220ms" }}>
      <span aria-hidden="true" className="header-progress-peg" />
    </div>
  </div>;
}
