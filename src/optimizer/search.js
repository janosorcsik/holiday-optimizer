import { MIN_BREAK } from "./strategies.js";

const CAP = 18;
const OVERFLOW_SLOPE = 0.5;
const POINTLESS = 1000;

/**
 * Egy összefüggő szabadnap-blokk értéke a hosszából. A célsávon belül
 * bónuszt kap, és minden további nap `step` pontot ér. Mivel a szabinként nyert
 * szabad napok száma mindig ugyanannyi, a `step` > 1 dönti el, hogy azonos
 * szabiból a hosszabb egybefüggő szünet nyerjen. A sáv felett lassabban nő.
 */
function runValue(len, { min, max, bonus, step }) {
  if (len <= 0) return 0;
  if (len < min) return len;
  const base = min + bonus;
  if (len <= max) return base + step * (len - min);
  return base + step * (max - min) + OVERFLOW_SLOPE * (len - max);
}

const SPREAD_BONUS = [4, 2, 1, 0];
const LEVELS = SPREAD_BONUS.length;

/**
 * Pontos DP a napokon: minden szabad (nem ünnep/hétvége) napra eldönti,
 * hogy szabit veszünk-e ki. Állapot: (nap, maradék szabi, blokk-állapot,
 * hány szabi volt az aktuális időszakban, hány tervezett a hónapban).
 *
 * A blokk-állapot r: r > 0 a futó szabadnap-blokk hossza; r < 0 azt jelenti,
 * hogy egy célsávot elérő szünet után még -r napig nem tervezünk új szabit
 * (strategy.gap), így nem lesznek egy-két napos lyukkal elválasztott szünetek.
 *
 * A cél a blokkok értékének összege, plusz bónusz az időszakok első szabijaiért,
 * hogy az év egyenletesen lefedett legyen. Olyan blokkba nem tervez szabit,
 * amiben nincs ajándék nap (hétvége, ünnep), vagy ami rövidebb MIN_BREAK-nél:
 * az ilyen nap inkább megmarad.
 *
 * Tervezni csak a [from, to) tartományban lehet, a többi nap csak környezet
 * (múlt, szomszédos évek).
 * @param {{ from: number, to: number }} range
 * @param {{ maxPerMonth?: number | null }} [options]
 * @returns {boolean[]} napi jelölés: kell-e ide szabi
 */
export function searchPlan(days, range, available, strategy, options = {}) {
  const { from, to } = range;
  const { maxPerMonth = null } = options;
  const n = days.length;
  const G = strategy.gap ?? 0;
  const period = strategy.period ?? 1;

  const off = days.map((d) => d.isOff);
  const fixed = days.map((d) => d.isOff || d.pto);
  const open = fixed.map((f, i) => !f && i >= from && i < to);

  const monthOf = new Int32Array(n);
  const resetMc = new Uint8Array(n);
  const resetLvl = new Uint8Array(n);
  const monthBase = [0];
  const monthOpen = [0];
  let prevMonth = null;
  let prevPeriod = null;
  for (let i = 0; i < n; i++) {
    const month = days[i].date.slice(0, 7);
    const periodKey = `${month.slice(0, 4)}-${Math.floor((Number(month.slice(5)) - 1) / period)}`;
    if (month !== prevMonth) {
      resetMc[i] = 1;
      if (i > 0) {
        monthBase.push(0);
        monthOpen.push(0);
      }
    }
    if (periodKey !== prevPeriod) resetLvl[i] = 1;
    prevMonth = month;
    prevPeriod = periodKey;
    monthOf[i] = monthBase.length - 1;
    if (!off[i] && days[i].pto) monthBase[monthOf[i]]++;
    if (open[i]) monthOpen[monthOf[i]]++;
  }

  // A havi korlát csak akkor kell az állapotba, ha tényleg elérhető.
  const capped =
    maxPerMonth !== null &&
    monthOpen.some(
      (count, m) => monthBase[m] + Math.min(count, available) > maxPerMonth,
    );
  const MC = capped
    ? Math.min(maxPerMonth, available, Math.max(...monthOpen)) + 1
    : 1;

  const offBefore = new Int32Array(n + 1);
  const fixedBefore = new Int32Array(n + 1);
  const leadOff = new Int32Array(n + 1);
  for (let i = 0; i < n; i++) {
    offBefore[i + 1] = offBefore[i] + (off[i] ? 1 : 0);
    fixedBefore[i + 1] = fixedBefore[i] + (fixed[i] ? 1 : 0);
    leadOff[i + 1] = off[i] ? leadOff[i] + 1 : 0;
  }
  /**
   * Az i. nap előtt véget érő, r hosszú blokk értelmetlen-e: van benne
   * tervezett szabi, de nincs ajándék nap, vagy túl rövid szünetnek. A
   * kihagyás alatt elnyelt szabad napok (leadOff) is a blokkhoz tartoznak.
   */
  const pointless = (i, r) => {
    if (r <= 0 || r >= CAP) return false;
    const a = i - r;
    if (r - (fixedBefore[i] - fixedBefore[a]) <= 0) return false;
    const lead = leadOff[a];
    return offBefore[i] - offBefore[a] + lead === 0 || r + lead < MIN_BREAK;
  };

  const trailOff = new Int32Array(n + 1);
  for (let i = n - 1; i >= 0; i--)
    trailOff[i] = off[i] ? trailOff[i + 1] + 1 : 0;
  const besideHoliday = off.map((_, i) =>
    Math.max(leadOff[i], trailOff[i + 1]) >= MIN_BREAK
      ? (strategy.holidayBonus ?? 0)
      : 0,
  );

  const delta = Array.from({ length: CAP + 1 }, (_, run) =>
    run >= CAP
      ? OVERFLOW_SLOPE
      : runValue(run + 1, strategy) - runValue(run, strategy),
  );
  const grow = (r) => (r < 0 ? 1 : Math.min(CAP, r + 1));
  const absorb = (r) => Math.min(0, r + 1);
  const rest = (r) => (r >= strategy.min && G > 0 ? -G : absorb(r));
  const upLvl = (lvl) => Math.min(LEVELS - 1, lvl + 1);
  const upMc = (mc) => Math.min(MC - 1, mc + 1);

  const R = available + 1;
  const W = CAP + 1 + G;
  const stride = LEVELS * MC;
  const layer = R * W * stride;
  const at = (rem, r) => (rem * W + r + G) * stride;

  // Az értékekből elég két szomszédos nap, a döntésekből naponként egy bit.
  let next = new Float32Array(layer);
  let cur = new Float32Array(layer);
  const slot = new Int32Array(n).fill(-1);
  let slots = 0;
  for (let i = 0; i < n; i++) if (open[i]) slot[i] = slots++;
  const take = new Uint8Array(Math.ceil((slots * layer) / 8));

  for (let r = 1; r < CAP; r++) {
    if (!pointless(n, r)) continue;
    for (let rem = 0; rem < R; rem++)
      next.fill(-POINTLESS, at(rem, r), at(rem, r) + stride);
  }

  for (let i = n - 1; i >= 0; i--) {
    const isFixed = fixed[i];
    const isBooked = isFixed && !off[i];
    const canPlan = open[i];
    const bits = slot[i] * layer;
    const capLeft = capped ? maxPerMonth - monthBase[monthOf[i]] : Infinity;
    const newLvl = resetLvl[i] === 1;
    const newMc = resetMc[i] === 1;
    for (let r = -G; r <= CAP; r++) {
      const gain = delta[Math.max(0, r)];
      const penalty = pointless(i, r) ? POINTLESS : 0;
      const stay = isFixed
        ? isBooked || r >= 0
          ? grow(r)
          : absorb(r)
        : rest(r);
      const counts = isBooked || (isFixed && r >= 0);
      for (let rem = 0; rem < R; rem++) {
        const here = at(rem, r);
        const stayBase = at(rem, stay);
        const takeBase =
          canPlan && r >= 0 && rem > 0 ? at(rem - 1, grow(r)) : -1;
        for (let a = 0; a < LEVELS; a++) {
          const lvl = newLvl ? 0 : a;
          const stayLvl = (isBooked ? upLvl(lvl) : lvl) * MC;
          const takeLvl = upLvl(lvl) * MC;
          for (let c = 0; c < MC; c++) {
            const mc = newMc ? 0 : c;
            const s = here + a * MC + c;
            let value = next[stayBase + stayLvl + mc];
            if (counts) value += gain;
            else value -= penalty;
            if (takeBase >= 0 && mc < capLeft) {
              const v =
                gain +
                besideHoliday[i] +
                SPREAD_BONUS[lvl] +
                next[takeBase + takeLvl + upMc(mc)];
              if (v >= value) {
                value = v;
                const bit = bits + s;
                take[bit >>> 3] |= 1 << (bit & 7);
              }
            }
            cur[s] = value;
          }
        }
      }
    }
    [next, cur] = [cur, next];
  }

  const plan = new Array(n).fill(false);
  let rem = available;
  let r = 0;
  let lvl = 0;
  let mc = 0;
  for (let i = 0; i < n; i++) {
    const s = at(rem, r) + lvl * MC + mc;
    if (resetLvl[i]) lvl = 0;
    if (resetMc[i]) mc = 0;
    if (!fixed[i]) {
      const bit = slot[i] * layer + s;
      if (open[i] && take[bit >>> 3] & (1 << (bit & 7))) {
        plan[i] = true;
        rem--;
        r = grow(r);
        lvl = upLvl(lvl);
        mc = upMc(mc);
      } else {
        r = rest(r);
      }
    } else if (!off[i]) {
      r = grow(r);
      lvl = upLvl(lvl);
    } else {
      r = r < 0 ? absorb(r) : grow(r);
    }
  }
  return plan;
}
