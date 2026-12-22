import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const choiceCard = "flex cursor-pointer items-start justify-between gap-4 rounded-[var(--radius)] border border-beige-strong px-4 py-3.5 text-sm transition-colors hover:border-chocolate/60 has-[:checked]:border-chocolate has-[:checked]:bg-cream has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep";

interface ChoiceProps {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  detail?: ReactNode;
  aside?: ReactNode;
  className?: string;
}

export function Choice({ type, name, checked, onChange, title, detail, aside, className }: ChoiceProps) {
  return (
    <label className={cn(choiceCard, className)}>
      <span>
        <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
        <span className="block">{title}</span>
        {detail ? <span className="mt-0.5 block text-chocolate-soft">{detail}</span> : null}
      </span>
      {aside ? <span className="shrink-0 text-chocolate-soft tabular-nums">{aside}</span> : null}
    </label>
  );
}
