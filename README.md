# DefiKoura ⚽

**DefiKoura** ("Koura" = football in Arabic/Darija) is a football quiz game where you test your knowledge of players, clubs, tournaments, and history.

## Features

- Four games: Football, Général, La Ruche (bee hive) and Logique
- Score tracking and final results
- 1V1
- Responsive design (desktop + mobile)

## Tech Stack

- React (JavaScript), Vite, Bootstrap, MUI

## Getting Started

### Prerequisites

- Node.js >= 20.19 (`node -v`)

### Installation

```bash
git clone https://github.com/BenAliGhassen/DefiKoura.git
cd DefiKoura
npm install
```

### Run

```bash
npm start
```

It opens `http://localhost:3000/DefiKoura/`.

### Put it online

```bash
npm run deploy
```

## How to Play

Two players, one screen. Choose a game on the home page:

- **Football** and **Général**: 3 rounds (questions, guess with clues, find the hidden answers). The most points wins.
- **La Ruche**: choose a letter, the answer starts with it. If you miss, the other player can steal the cell. The first to join their two sides wins.
- **Logique**: 8 levels, harder and harder, one question each per level. Level 1 gives 1 point, level 8 gives 8. One joker each to change the question.

## Questions

All in `src/Questions`, read only by `Agent.js`:

| File | Used in |
|---|---|
| `Questions.json`, `General.json` | Round 1 |
| `GeneralClues.json` (and `src/Data/Carrers.json` for football) | Round 2 |
| `FootballLists.json`, `GeneralLists.json` | Round 3 |
| `BeeHive.json` | La Ruche |
| `OpenQuizz.json` | Round 1 and La Ruche |
| `Logic.json` | Logique (`visual`: what is drawn, `why`: the explanation) |
| `Tunisia.json` | Round 1 and La Ruche, about 1 question in 5 |

`OpenQuizz.json` comes from [OpenQuizzDB](https://www.openquizzdb.org) (selected, reworded, translated). It is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): keep the credit, and share changes to this file under the same licence.

`npm test` checks that every answer can be given.

## Languages and colours

- French and Arabic. Texts: `src/Data/Texts.js`. Arabic names: `src/Data/ArabicNames.json`. A question has its Arabic version in `ar`; La Ruche has its own Arabic set (`BeeHiveArabic.json`).
- One theme per page: `src/Themes.css`.

Player careers and champions: [Wikidata](https://www.wikidata.org) (CC0, 25 December 2026), then corrected by hand.

Logos: [football-logos.cc](https://football-logos.cc) and [luukhopman/football-logos](https://github.com/luukhopman/football-logos).

## Project Structure

```
defikoura/
├── index.html
├── vite.config.js
├── public/            # icons
├── src/
│   ├── Components/
│   ├── Data/          # clubs, players, careers, texts
│   ├── Functions/
│   ├── Pages/
│   └── Questions/
└── tools/             # fetch_wikidata.py
```

## Roadmap

- [ ] More categories (Champions League, legends)
- [ ] Multiplayer / challenge a friend
- [x] Arabic and French language support
- [ ] Online leaderboard

## Author

**Ghassen** — [GitHub](https://github.com/BenAliGhassen)
