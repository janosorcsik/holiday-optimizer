/**
 * Az évenkénti munkarend-rendelet szerinti ledolgozós szombatok és áthelyezett
 * pihenőnapok. Nincs rá API, kézzel kell bővíteni, amikor a rendelet megjelenik.
 */
export const workCalendar = {
  2026: {
    workingSaturdays: ["2026-01-10", "2026-08-08"],
    restDays: ["2026-01-02", "2026-08-21"],
  },
};

export function getWorkCalendar(year) {
  const entry = workCalendar[year];
  return {
    workingSaturdays: [...(entry?.workingSaturdays ?? [])],
    restDays: [...(entry?.restDays ?? [])],
  };
}
