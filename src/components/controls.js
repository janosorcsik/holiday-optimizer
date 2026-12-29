const control =
  "h-11 rounded-lg px-3 text-base text-foreground bg-field inset-ring inset-ring-border pointer-fine:h-9";

export const fieldClass = `${control} placeholder:text-foreground-secondary aria-invalid:inset-ring-danger`;

export const numberFieldClass = `${fieldClass} w-20 text-right tabular-nums`;

export const buttonClass = `${control} inline-flex items-center justify-center gap-2 transition-[background-color,scale] enabled:cursor-pointer enabled:hover:bg-field-hover motion-safe:enabled:active:scale-97 disabled:cursor-not-allowed disabled:opacity-50`;
