import Clubs from './Clubs.json';
import Countries from './Countries.json';
import Players from './Players.json';
import PlayerAliases from './PlayerAliases.json';
import ArabicNames from './ArabicNames.json';
import { normalizeString } from '../Functions/normalize';

// Every name of the game is written once, in these files.
// "aliases" are the other ways to write it: "PSG", "Barça", "Germany"...

const names = list => list.map(({ name }) => name);

export const TEAMS = [...names(Clubs), ...names(Countries)];
export const COUNTRIES = names(Countries);
export const PLAYERS = Players;

// Every known name: { name, aliases, ar }. ar: its Arabic name, if there is one
const entries = [
  ...[...Clubs, ...Countries].map(({ name, aliases }) => ({ name, aliases: [...aliases] })),
  ...Players.map(name => ({ name, aliases: PlayerAliases[name] || [] })),
];

// The real names first: an alias never takes the place of a real name
const byKey = new Map();
const register = (text, entry) => {
  const key = normalizeString(text);
  if (key !== "" && !byKey.has(key)) byKey.set(key, entry);
};
entries.forEach(entry => register(entry.name, entry));
entries.forEach(entry => entry.aliases.forEach(alias => register(alias, entry)));

Object.entries(ArabicNames).forEach(([name, [ar, ...others]]) => {
  const entry = byKey.get(normalizeString(name));
  if (!entry) return;
  entry.ar = ar;
  entry.aliases = [...entry.aliases, ar, ...others];
});

const find = name => byKey.get(normalizeString(name));

export const aliasesOf = name => find(name)?.aliases || [];

export const hasArabic = name => Boolean(find(name)?.ar);

// The name as the player reads it
export const nameIn = (name, lang) => (lang === 'ar' && find(name)?.ar) || name;

const clubs = new Map(Clubs.map(club => [club.name, club]));

// Addresses of a club's logo, best one first ([] if there is none)
export const logosOf = team => clubs.get(team)?.logos || [];

// All the ways to write the same name
export const GROUPS = entries
  .filter(({ aliases }) => aliases.length > 0)
  .map(({ name, aliases }) => [name, ...aliases]);
