import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";

export type InfoChip = {
  key: string;
  label: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
  iconClassName?: string;
};

const CHIP_STYLES = {
  fact: "h-6 gap-1 rounded-md bg-secondary/70 px-2 text-[11px] font-semibold text-muted-foreground",
  tag: "h-5 gap-1 rounded-full border border-border/80 px-2 text-[10px] font-semibold text-muted-foreground",
} as const;
const GAP = 6;
const MORE_WIDTH = 30;

function Chip({ chip, variant, className, style, ...props }: { chip: InfoChip; variant: keyof typeof CHIP_STYLES } & React.ComponentProps<"span">) {
  const Icon = chip.icon;
  return <span {...props} style={style} className={cn("inline-flex max-w-full items-center whitespace-nowrap", CHIP_STYLES[variant], chip.className, className)}>
    {Icon && <Icon className={cn("size-3.5 shrink-0", chip.iconClassName)} />}
    <span data-chip-text="" className="min-w-0 truncate">{chip.label}</span>
  </span>;
}

/** Combien de pastilles tiennent sur la ligne (en gardant la place de « ⋯ » s’il en reste). */
function fittingCount(widths: number[], available: number) {
  let used = 0;
  let count = 0;
  for (const width of widths) {
    const next = used + (count ? GAP : 0) + width;
    if (next > available + 0.5) break;
    used = next;
    count += 1;
  }
  if (count < widths.length) {
    while (count > 1 && used + GAP + MORE_WIDTH > available + 0.5) {
      used -= widths[count - 1] + GAP;
      count -= 1;
    }
    count = Math.max(1, count);
  }
  return count;
}

/**
 * Infos clés sur une seule ligne : autant de pastilles que la largeur le permet, puis « ⋯ »
 * qui ouvre la liste complète dans une fenêtre. Les pastilles de trop restent mesurables
 * (invisibles, hors du flux) et la ligne se recalcule à chaque redimensionnement.
 */
export function KeyInfoChips({ items, title = "Infos clés", variant = "fact", className }: { items: InfoChip[]; title?: string; variant?: keyof typeof CHIP_STYLES; className?: string }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(items.length);
  const [open, setOpen] = useState(false);
  const signature = items.map(item => item.key).join("|");

  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const widths = Array.from(row.querySelectorAll<HTMLElement>(":scope > [data-chip]")).map(chip => {
      // Largeur naturelle, même si la pastille est raccourcie (texte tronqué).
      const text = chip.querySelector<HTMLElement>("[data-chip-text]");
      const natural = chip.getBoundingClientRect().width + (text ? text.scrollWidth - text.clientWidth : 0);
      const cap = getComputedStyle(chip).maxWidth;
      return cap.endsWith("px") ? Math.min(natural, parseFloat(cap)) : natural;
    });
    const style = getComputedStyle(row);
    setVisible(fittingCount(widths, row.clientWidth - parseFloat(style.paddingLeft || "0") - parseFloat(style.paddingRight || "0")));
  }, []);

  useLayoutEffect(() => {
    measure();
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(row);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [measure, signature]);

  if (!items.length) return null;
  const hidden = items.length - visible;
  return <div ref={rowRef} className={cn("relative flex min-w-0 flex-nowrap items-center gap-1.5 overflow-hidden p-0.5 -m-0.5", className)}>
    {items.map((chip, index) => {
      const overflow = index >= visible;
      return <Chip key={chip.key} data-chip="" aria-hidden={overflow || undefined} chip={chip} variant={variant} className={overflow ? "pointer-events-none invisible absolute left-0 top-0" : visible === 1 && hidden > 0 ? "min-w-0 shrink" : "shrink-0"} />;
    })}
    {hidden > 0 && <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={`Voir ${hidden} information${hidden > 1 ? "s" : ""} de plus`} title={`+${hidden}`} onClick={event => event.stopPropagation()} className={cn("info-more group/more grid shrink-0 place-items-center rounded-md border border-dashed border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-primary/50 data-[state=open]:bg-primary/5 data-[state=open]:text-primary", variant === "tag" ? "h-5 w-7 rounded-full" : "h-6 w-[30px]")}>
          <span aria-hidden="true" className="flex items-center gap-[2px] transition-[gap] duration-200 group-hover/more:gap-[3.5px] group-data-[state=open]/more:gap-[3.5px]"><span className="size-[3px] rounded-full bg-current" /><span className="size-[3px] rounded-full bg-current" /><span className="size-[3px] rounded-full bg-current" /></span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={6} onClick={event => event.stopPropagation()} className="w-[min(18rem,calc(100vw-2rem))] rounded-2xl p-3">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[.1em] text-muted-foreground">{title}</p>
        <div className="flex flex-wrap gap-1.5">
          {items.map((chip, index) => <Chip key={chip.key} chip={chip} variant={variant} className="info-chip-in" style={{ "--chip-index": index } as React.CSSProperties} />)}
        </div>
      </PopoverContent>
    </Popover>}
  </div>;
}
