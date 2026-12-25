import { GROUPS } from '../Data/Names';
import { normalizeString } from '../Functions/normalize';

// "psg" -> groups in which this name appears
const groupsOf = new Map();
GROUPS.forEach((group, index) => {
  group.forEach(name => {
    const key = normalizeString(name);
    if (!groupsOf.has(key)) groupsOf.set(key, new Set());
    groupsOf.get(key).add(index);
  });
});

const isSame = (a, b) => {
  const first = normalizeString(a);
  const second = normalizeString(b);
  if (first === "" || second === "") return false;
  if (first === second) return true;
  const groups = groupsOf.get(second);
  return [...(groupsOf.get(first) || [])].some(index => groups?.has(index));
};

export function Reponse(rep, choix) {
  // "Pelé (Brésil)": the part between brackets is only a detail
  const short = String(rep ?? "").replace(/\s*\(.*?\)/g, "");
  return isSame(rep, choix) || isSame(short, choix) ? "Correct" : "Faux";
}

// --- Free answers: no list to choose from, so small spelling mistakes are accepted ---

export const withoutArticle = text =>
  String(text ?? "").trim()
    .replace(/^(l['’]|d['’]|(le|la|les|un|une|des|du|the)\s+)/i, "")
    .replace(/^[اأ]ل(?=\S{2})/, ""); // النيل = نيل

// Number of letters to add, remove or change to go from a to b
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

function isClose(expected, given) {
  const a = normalizeString(withoutArticle(expected));
  const b = normalizeString(withoutArticle(given));
  if (a === "" || b === "") return false;
  if (a === b) return true;
  if (/\d/.test(a) || a[0] !== b[0]) return false; // 1945 is not 1946, Zambie is not Gambie
  const allowed = a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0;
  return distance(a, b) <= allowed;
}

// item: { answer, aliases }. free: true when the player has no list of suggestions
export function isRight(item, choix, free = false) {
  return [item.answer, ...(item.aliases || [])].some(name =>
    Reponse(name, choix) === "Correct" || (free && isClose(name, choix)));
}
