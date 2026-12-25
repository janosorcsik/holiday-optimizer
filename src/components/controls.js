export const fieldClass =
  "h-11 w-20 rounded-lg bg-field px-3 text-right text-base text-foreground tabular-nums inset-ring inset-ring-foreground/25 placeholder:text-foreground-secondary pointer-fine:h-9 aria-invalid:inset-ring-negative/60";

const buttonBase =
  "h-11 rounded-lg px-4 text-base transition-[color,background-color,scale] duration-150 ease-out enabled:cursor-pointer motion-safe:enabled:active:scale-97 pointer-fine:h-9 disabled:cursor-not-allowed disabled:bg-fill disabled:text-foreground-subtle disabled:inset-ring-0";

export const buttonClass = `${buttonBase} bg-field text-foreground inset-ring inset-ring-foreground/25 enabled:hover:bg-field-hover`;

export const primaryButtonClass = `${buttonBase} bg-sys-blue-solid text-white enabled:hover:bg-sys-blue-solid/85`;
