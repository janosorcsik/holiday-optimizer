import type { DayKind } from "../calendar/buildCalendar";

export interface Tone {
  surface: string;
  ink: string;
  hover?: string;
}

export type ToneKey = DayKind | "pto" | "planned";

const RING_HOVER = "hover:inset-ring-2 hover:inset-ring-border";

const free: Tone = { surface: "bg-fill", ink: "text-foreground-secondary" };
const special: Tone = { surface: "bg-fill font-semibold", ink: "text-holiday" };
const workday: Tone = {
  surface: "",
  ink: "text-foreground",
  hover: RING_HOVER,
};

/**
 * Naptípusonként a felület, a szövegszín és a hover. Egy cella mindig pontosan
 * egyet kap. A szabi kék: a javasolt halvány, mert még csak ötlet, a kivett
 * teli, mert már eldőlt. A ledolgozós szombat munkanap, ezért úgy is néz ki.
 */
export const TONES: Record<ToneKey, Tone> = {
  pto: {
    surface: "bg-accent font-semibold",
    ink: "text-white",
    /* A szürke keret a teli kéken nem látszik, a háttérszínű igen. */
    hover: "hover:inset-ring-2 hover:inset-ring-background",
  },
  planned: {
    surface: "bg-accent-tint font-semibold",
    ink: "text-accent-ink",
    hover: RING_HOVER,
  },
  holiday: special,
  restDay: special,
  weekend: free,
  workingSaturday: workday,
  workday,
};

/** A mai nap aláhúzva, bármilyen típusú is. */
export const TODAY = "underline decoration-2 underline-offset-4";

export const LEGEND: [tone: ToneKey, label: string, extra?: string][] = [
  ["planned", "Javasolt szabi"],
  ["pto", "Kivett szabi"],
  ["weekend", "Hétvége"],
  ["holiday", "Ünnep, pihenőnap"],
];
