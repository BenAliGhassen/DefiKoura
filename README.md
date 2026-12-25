# DefiKoura ⚽

**DefiKoura** ("Koura" = football in Arabic/Darija) is a football quiz game where you test your knowledge of players, clubs, tournaments, and history.

## Features

- Three games: Football, Général and La Ruche (bee hive)
- Score tracking and final results
- 1V1
- Responsive design (desktop + mobile)

## Tech Stack

- React (JavaScript), Bootstrap, MUI

## Getting Started

### Prerequisites

- Node.js >= 18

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

Then open `http://localhost:3000`.

## How to Play

Two players, one screen. Choose a game on the home page:

- **Football** and **Général**: 3 rounds (questions, guess with clues, find the hidden answers). The most points wins.
- **La Ruche**: choose a letter, the answer starts with it. If you miss, the other player can steal the cell. The first to join their two sides wins.

## Questions

All in `src/Questions`, read only by `Agent.js`:

| File | Used in |
|---|---|
| `Questions.json`, `General.json` | Round 1 |
| `GeneralClues.json` (and `src/Data/Carrers.json` for football) | Round 2 |
| `FootballLists.json`, `GeneralLists.json` | Round 3 |
| `BeeHive.json` | La Ruche |
| `OpenQuizz.json` | Round 1 and La Ruche |
| `Tunisia.json` | Round 1 and La Ruche, about 1 question in 5 |

`OpenQuizz.json` comes from [OpenQuizzDB](https://www.openquizzdb.org) (selected, reworded, translated). It is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): keep the credit, and share changes to this file under the same licence.

`npm test` checks that every answer can be given.

## Languages and colours

- French and Arabic. Texts: `src/Data/Texts.js`. Arabic names: `src/Data/ArabicNames.json`. A question has its Arabic version in `ar`; La Ruche has its own Arabic set (`BeeHiveArabic.json`).
- One theme per page: `src/Themes.css`.

Logos: [football-logos.cc](https://football-logos.cc) and [luukhopman/football-logos](https://github.com/luukhopman/football-logos).

## Project Structure

```
defikoura/
├── src/
│   ├── components/
│   ├── data/          # Questions
│   └── ...
├── public/
└── README.md
```

## Roadmap

- [ ] More categories (Champions League, legends)
- [ ] Multiplayer / challenge a friend
- [x] Arabic and French language support
- [ ] Online leaderboard

## Author

**Ghassen** — [GitHub](https://github.com/BenAliGhassen)
