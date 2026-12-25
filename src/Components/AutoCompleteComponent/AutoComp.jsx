import React from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import { TEAMS, COUNTRIES, PLAYERS, aliasesOf, nameIn } from "../../Data/Names";
import { normalizeString } from "../../Functions/normalize";
import { useLang } from "../../Data/Lang";
import '../ButtonComponent/ButtonCss.css'
import './AutoComp.css'

const MAX = 50; // 11,000 players: showing them all at once is slow

// The words that can find a name, ready to compare: "psg" finds "Paris Saint-Germain"
const keys = new Map();
const keysOf = (name) => {
  if (!keys.has(name)) keys.set(name, [name, ...aliasesOf(name)].map(normalizeString));
  return keys.get(name);
};

// First the names that start with the text, then the other ways to write them, then the rest
const filterOptions = (options, { inputValue }, lang) => {
  const text = normalizeString(inputValue);
  const starts = [];
  const aliases = [];
  const contains = [];
  for (const name of options) {
    const words = keysOf(name);
    if (normalizeString(nameIn(name, lang)).startsWith(text)) starts.push(name);
    else if (words.some(word => word.startsWith(text))) aliases.push(name);
    else if (contains.length < MAX && words.some(word => word.includes(text))) contains.push(name);
    if (starts.length >= MAX) break;
  }
  return [...starts, ...aliases, ...contains].slice(0, MAX);
};

const OPTIONS = {
  team: TEAMS,
  country: COUNTRIES,
  player: PLAYERS,
  coach: PLAYERS,
};
const NONE = []; // stadium, trophy, number...: no list to suggest

// No list: the answer is free, so small spelling mistakes are accepted (see isRight)
export const isFree = categ => !OPTIONS[categ];

export default function AutoComp({ categ, setchoix, rep, onSubmit, autoFocus }) {
  const { lang, t } = useLang();

  // Enter sends the answer (or picks the suggestion that is highlighted)
  const handleSubmit = (event) => {
    event.preventDefault();
    if (rep.trim() !== "") onSubmit();
  };

  // The button is next to the field: under it, the suggestions would cover it
  return (
    <form className="answerForm mb-5" onSubmit={handleSubmit}>
      <Autocomplete
        className="answerField"
        freeSolo
        disablePortal
        id="auto-complete"
        options={OPTIONS[categ] || NONE}
        filterOptions={(options, state) => filterOptions(options, state, lang)}
        getOptionLabel={name => nameIn(name, lang)}
        value={null}
        inputValue={rep}
        onInputChange={(event, value) => setchoix(value)}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={t.answerField}
            autoFocus={autoFocus}
            inputProps={{ ...params.inputProps, 'aria-label': t.answerField }}
          />
        )}
      />
      <button type="button" className="btnJ" onClick={onSubmit}>{t.answer}</button>
    </form>
  );
}
