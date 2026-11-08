const CAP = 18;
const OVERFLOW_SLOPE = 0.5;

/**
 * Egy összefüggő szabadnap-blokk értéke a hosszából. A célsávon belül
 * bónuszt kap, a sáv felett lassabban nő.
 */
export function runValue(len, { min, max, bonus }) {
  if (len <= 0) return 0;
  if (len < min) return len;
  if (len <= max) return len + bonus;
  return max + bonus + OVERFLOW_SLOPE * (len - max);
}

const SPREAD_BONUS = [4, 2, 1, 0];
const LEVELS = SPREAD_BONUS.length;

/**
 * Pontos DP az év napjain: minden szabad (nem ünnep/hétvége) napra eldönti,
 * hogy szabit veszünk-e ki. Állapot: (nap, maradék szabi, blokk-állapot,
 * hány szabi volt az aktuális időszakban, hány tervezett a hónapban).
 *
 * A blokk-állapot r: r > 0 a futó szabadnap-blokk hossza; r < 0 azt jelenti,
 * hogy egy célsávot elérő szünet után még -r napig nem tervezünk új szabit
 * (strategy.gap), így nem lesznek egy-két napos lyukkal elválasztott szünetek.
 *
 * A cél a blokkok értékének összege, plusz bónusz az időszakok első szabijaiért,
 * hogy az év egyenletesen lefedett legyen.
 * @param {{ maxPerMonth?: number | null }} [options]
 * @returns {boolean[]} napi jelölés: kell-e ide szabi
 */
export function searchPlan(days, from, available, strategy, options = {}) {
  const { maxPerMonth = null } = options;
  const n = days.length;
  const G = strategy.gap ?? 0;
  const R = available + 1;
  const W = CAP + 1 + G;
  const capped = maxPerMonth !== null;
  const MC = capped ? Math.min(maxPerMonth, available) + 1 : 1;
  const idx = (i, rem, r, lvl, mc) =>
    (((i * R + rem) * W + r + G) * LEVELS + lvl) * MC + mc;

  const delta = Array.from({ length: CAP + 1 }, (_, run) =>
    run >= CAP
      ? OVERFLOW_SLOPE
      : runValue(run + 1, strategy) - runValue(run, strategy),
  );
  const period = strategy.period ?? 1;
  const monthOf = (i) => Number(days[i].date.slice(5, 7)) - 1;
  const periodOf = (i) => Math.floor(monthOf(i) / period);
  const newPeriod = (i) => i === 0 || periodOf(i) !== periodOf(i - 1);
  const newMonth = (i) => i === 0 || monthOf(i) !== monthOf(i - 1);
  const forced = days.map((d, i) => d.isOff || d.pto || i < from);
  const isOffForced = (i) => days[i].isOff || days[i].pto;
  const grow = (r) => (r < 0 ? 1 : Math.min(CAP, r + 1));
  const absorb = (r) => Math.min(0, r + 1);
  const rest = (r) => (r >= strategy.min && G > 0 ? -G : absorb(r));
  const upLvl = (lvl) => Math.min(LEVELS - 1, lvl + 1);
  const upMc = (mc) => Math.min(MC - 1, mc + 1);
  const monthBase = Array(12).fill(0);
  days.forEach((d, i) => {
    if (!d.isOff && d.pto) monthBase[monthOf(i)]++;
  });
  const canTake = (i, mc) =>
    !capped || monthBase[monthOf(i)] + mc < maxPerMonth;

  const size = (n + 1) * R * W * LEVELS * MC;
  const best = new Float32Array(size);
  const take = new Uint8Array(size);

  for (let i = n - 1; i >= 0; i--) {
    const resetLvl = newPeriod(i);
    const resetMc = newMonth(i);
    for (let rem = 0; rem < R; rem++) {
      for (let r = -G; r <= CAP; r++) {
        for (let a = 0; a < LEVELS; a++) {
          const lvl = resetLvl ? 0 : a;
          for (let c = 0; c < MC; c++) {
            const mc = resetMc ? 0 : c;
            const here = idx(i, rem, r, a, c);
            if (forced[i]) {
              if (!isOffForced(i)) {
                best[here] = best[idx(i + 1, rem, rest(r), lvl, mc)];
              } else if (days[i].pto) {
                best[here] =
                  delta[Math.max(0, r)] +
                  best[idx(i + 1, rem, grow(r), upLvl(lvl), mc)];
              } else if (r < 0) {
                best[here] = best[idx(i + 1, rem, absorb(r), lvl, mc)];
              } else {
                best[here] = delta[r] + best[idx(i + 1, rem, grow(r), lvl, mc)];
              }
              continue;
            }
            let value = best[idx(i + 1, rem, rest(r), lvl, mc)];
            if (r >= 0 && rem > 0 && canTake(i, mc)) {
              const v =
                delta[r] +
                SPREAD_BONUS[lvl] +
                best[idx(i + 1, rem - 1, grow(r), upLvl(lvl), upMc(mc))];
              if (v >= value) {
                value = v;
                take[here] = 1;
              }
            }
            best[here] = value;
          }
        }
      }
    }
  }

  const plan = new Array(n).fill(false);
  let rem = available;
  let r = 0;
  let lvl = 0;
  let mc = 0;
  for (let i = 0; i < n; i++) {
    const arrivingLvl = lvl;
    const arrivingMc = mc;
    if (newPeriod(i)) lvl = 0;
    if (newMonth(i)) mc = 0;
    if (forced[i]) {
      if (!isOffForced(i)) {
        r = rest(r);
      } else if (days[i].pto) {
        r = grow(r);
        lvl = upLvl(lvl);
      } else {
        r = r < 0 ? absorb(r) : grow(r);
      }
    } else if (take[idx(i, rem, r, arrivingLvl, arrivingMc)]) {
      plan[i] = true;
      rem--;
      r = grow(r);
      lvl = upLvl(lvl);
      mc = upMc(mc);
    } else {
      r = rest(r);
    }
  }
  return plan;
}
