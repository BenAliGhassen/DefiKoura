import { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import Questions from './Questions/Questions.json';
import { Reponse, isRight } from './Questions/CheckAnswer';
import { normalizeString } from './Functions/normalize';
import BeeArabic from './Questions/BeeHiveArabic.json';
import Clues from './Questions/GeneralClues.json';
import { TEXTS } from './Data/Texts';
import { agent, AgentBee, AgentLogic, NB_LEVELS, AgentCarrer, AgentFamilly, rareLetters } from './Questions/Agent';
import FootballLists from './Questions/FootballLists.json';
import GeneralLists from './Questions/GeneralLists.json';
import General from './Questions/General.json';
import BeeQuestions from './Questions/BeeHive.json';
import Tunisia from './Questions/Tunisia.json';
import Logic from './Questions/Logic.json';
import OpenQuizz from './Questions/OpenQuizz.json';
import { makeBoard, neighbours, winningPath, NB_CELLS } from './Functions/hive';
import Carrers from './Data/Carrers.json';
import { TEAMS, COUNTRIES, PLAYERS, hasArabic, nameIn } from './Data/Names';

const question = () => [...Questions, ...OpenQuizz.football, ...Tunisia.football].find(q => screen.queryByText(q.question));
const score = () => document.querySelector('.score').textContent;
const wait = (ms) => {
  for (let i = 0; i < ms; i += 100) act(() => { vi.advanceTimersByTime(100); });
};

beforeEach(() => {
  vi.useFakeTimers();
  window.location.hash = '';
  localStorage.clear();
});
afterEach(() => vi.useRealTimers());

const startMatch = (mode = 'Football') => {
  render(<StrictMode><App /></StrictMode>); // like npm start
  fireEvent.click(screen.getByRole('button', { name: `Jouer : ${mode}` }));
  fireEvent.change(screen.getByPlaceholderText('Joueur 1'), { target: { value: 'Ali' } });
  fireEvent.change(screen.getByPlaceholderText('Joueur 2'), { target: { value: 'Sami' } });
  fireEvent.click(screen.getByText('jouer'));
  wait(1400); // "Au tour de Ali"
};
const answer = (text) => {
  fireEvent.change(screen.getByLabelText('Votre Réponse'), { target: { value: text } });
  fireEvent.click(screen.getByText('Répondre'));
};

test('a double click gives one point only', () => {
  startMatch();
  answer(question().answer);
  fireEvent.click(screen.getByText('Répondre'));
  expect(score()).toBe('1 - 0');
});

test('an answer at the last second does not skip the next player', () => {
  startMatch();
  wait(29000);
  answer('wrong');
  wait(3800);
  expect(document.querySelector('.turnCard').textContent).toMatch(/Au tour de .*Sami/);
  wait(1400);
  expect(document.querySelector('.turnCard')).toBeNull();
  expect(document.querySelector('.time').textContent).toBe('30');
  expect(screen.getByText(/Sami.*, mets/)).toBeInTheDocument();
});

test('answers: spaces, accents and hyphens do not matter', () => {
  expect(Reponse('Saint-Étienne', ' saint etienne ')).toBe('Correct');
  expect(Reponse("Samuel Eto'o", 'samuel etoo')).toBe('Correct');
  expect(Reponse('Martin Ødegaard', 'odegaard')).toBe('Faux');
  expect(Reponse(undefined, '')).toBe('Faux');
});

test('round 2 always has 6 different careers', () => {
  for (let i = 0; i < 200; i++) {
    expect(new Set(AgentCarrer('football').map(c => c.teams.join())).size).toBe(6);
  }
});

test('answers: other ways to write the same name', () => {
  expect(Reponse('Paris Saint-Germain', 'psg')).toBe('Correct');
  expect(Reponse('Eintracht Francfort', 'Eintracht Frankfurt')).toBe('Correct');
  expect(Reponse('Allemagne', 'Germany')).toBe('Correct');
  expect(Reponse('Pelé (Brésil)', 'pele')).toBe('Correct');
  expect(Reponse('FC Barcelona', 'Real Madrid')).toBe('Faux');
  expect(Reponse('Manchester City', 'Manchester United')).toBe('Faux');
});

test('every answer with a suggestion list is in that list', () => {
  const lists = { team: TEAMS, country: COUNTRIES, player: PLAYERS, coach: PLAYERS };
  const written = Object.fromEntries(Object.entries(lists).map(([k, l]) => [k, new Set(l.map(normalizeString))]));
  const missing = [];
  const check = (category, answer) => {
    if (!lists[category] || written[category].has(normalizeString(answer))) return;
    if (!lists[category].some(name => Reponse(answer, name) === 'Correct')) missing.push(answer);
  };
  Questions.forEach(q => check(q.category, q.answer));
  General.forEach(q => check(q.category, q.answer));
  [...FootballLists, ...GeneralLists].forEach(q => q.answers.forEach(a => check(q.category, a.answer)));
  Carrers.forEach(c => check('player', c.name));
  expect(missing).toEqual([]);
});

test('free answers: articles and small mistakes are accepted, not another answer', () => {
  const ok = (answer, given) => isRight({ answer }, given, true);
  expect(ok('Joconde', 'la joconde')).toBe(true);
  expect(ok('Shakespeare', 'shakspeare')).toBe(true);
  expect(ok("D'Artagnan", 'dartagnan')).toBe(true);
  expect(ok('1945', '1946')).toBe(false);
  expect(ok('Mars', 'Mare')).toBe(false);
  expect(ok('Porthos', 'Athos')).toBe(false);
});

test('lists: an answer never matches two cells', () => {
  [...FootballLists, ...GeneralLists].forEach(({ question, answers }) => {
    answers.forEach(({ answer }) => {
      const matches = answers.filter(item => isRight(item, answer, true)).map(item => item.answer);
      expect([question, matches]).toEqual([question, [answer]]);
    });
  });
});

test('bee hive: each answer starts with its letter, with 3 questions or more per letter', () => {
  BeeQuestions.forEach(q => expect(normalizeString(q.answer)[0].toUpperCase()).toBe(q.letter));
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach(letter =>
    expect(BeeQuestions.filter(q => q.letter === letter).length).toBeGreaterThanOrEqual(3));
  BeeArabic.forEach(q => {
    expect(normalizeString(q.answer)[0]).toBe(normalizeString(q.letter));
    expect(BeeArabic.filter(({ letter }) => letter === q.letter).length).toBeGreaterThanOrEqual(3);
  });
  ['fr', 'ar'].forEach(lang =>
    expect(new Set(makeBoard(Object.keys(AgentBee(lang)), rareLetters(lang))).size).toBe(NB_CELLS));
});

test('bee hive: a full board always has exactly one winner', () => {
  for (let cell = 0; cell < NB_CELLS; cell++) {
    neighbours(cell).forEach(next => expect(neighbours(next)).toContain(cell));
  }
  for (let i = 0; i < 2000; i++) {
    const owners = Array.from({ length: NB_CELLS }, () => (Math.random() < 0.5 ? 1 : 2));
    expect(Boolean(winningPath(owners, 1))).not.toBe(Boolean(winningPath(owners, 2)));
  }
});

test('Arabic: every question is translated and every answer can be given in Arabic', () => {
  const arabic = /[\u0600-\u06ff]/;
  const listed = category => ['team', 'country', 'player', 'coach'].includes(category);
  const missing = [];
  const checkAnswer = (item, category) => {
    if (/^\d+$/.test(item.answer) || item.ar?.answer) return;
    if (listed(category) && hasArabic(item.answer) && Reponse(item.answer, nameIn(item.answer, 'ar')) === 'Correct') return;
    missing.push(item.answer);
  };
  [...Questions, ...General].forEach(q => {
    expect(q.ar.question).toMatch(arabic);
    checkAnswer(q, q.category);
  });
  [...FootballLists, ...GeneralLists].forEach(q => {
    expect(q.ar.question).toMatch(arabic);
    q.answers.forEach(a => checkAnswer(a, q.category));
  });
  Clues.forEach(q => expect([q.ar.clues.length, arabic.test(q.ar.answer)]).toEqual([4, true]));
  expect(missing).toEqual([]);
});

test('Arabic: questions, spelling, and lists without ambiguity', () => {
  ['football', 'general'].forEach(mode => {
    [...agent(mode, 'ar'), ...AgentCarrer(mode, 'ar')].forEach(q => expect(isRight(q, q.answer)).toBe(true));
    for (let i = 0; i < 100; i++) {
      AgentFamilly(mode, 'ar').forEach(({ question, answers }) => answers.forEach(({ answer }) => {
        const matches = answers.filter(item => isRight(item, answer, true)).map(item => item.answer);
        expect([question, matches]).toEqual([question, [answer]]);
      }));
    }
  });
  expect(isRight({ answer: 'النيل' }, 'نيل', true)).toBe(true);
  expect(isRight({ answer: 'أنقرة' }, 'انقره', true)).toBe(true);
  expect(isRight({ answer: '1956' }, '١٩٥٦', true)).toBe(true);
  expect(Reponse('Lionel Messi', 'ميسي')).toBe('Correct');
});

test('OpenQuizz: clean, translated answers are right, no question twice', () => {
  const arabic = /[\u0600-\u06ff]/;
  const all = [...OpenQuizz.general, ...OpenQuizz.football, ...Tunisia.general, ...Tunisia.football];
  const texts = [...all, ...Questions, ...General].map(q => normalizeString(q.question));
  expect(texts.filter((text, i) => texts.indexOf(text) !== i)).toEqual([]);
  all.forEach((q) => {
    expect(q.question).toMatch(/ \?$/);
    expect(q.question + q.answer).not.toMatch(/<|undefined/);
    expect(isRight(q, q.answer, true)).toBe(true);
    if (q.ar) expect([q.ar.question, arabic.test(q.ar.question + q.ar.answer), isRight(q.ar, q.ar.answer, true)]).toEqual([q.ar.question, true, true]);
  });
  [...OpenQuizz.football, ...Tunisia.general, ...Tunisia.football].forEach(q => expect(q.ar).toBeDefined());
});

test('bee hive: the added questions start with their letter and have a hint', () => {
  ['fr', 'ar'].forEach((lang) => {
    const all = Object.entries(AgentBee(lang)).flatMap(([letter, list]) => list.map(q => ({ ...q, letter })));
    all.forEach((q) => {
      const first = normalizeString(q.answer).replace(/^(le|la|les|l|the) /, '').replace(/^ال(?=..)/, '')[0];
      expect([q.answer, first]).toEqual([q.answer, normalizeString(q.letter)]);
      expect(q.hint).toBeTruthy();
    });
  });
});

test('about 1 question in 5 is about Tunisia', () => {
  const local = new Set([...Tunisia.general, ...Tunisia.football].flatMap(q => [q.question, q.ar.question]));
  const near = (share) => { expect(share).toBeGreaterThan(0.14); expect(share).toBeLessThan(0.28); };
  ['fr', 'ar'].forEach((lang) => {
    ['football', 'general'].forEach((mode) => {
      const asked = Array.from({ length: 500 }).flatMap(() => agent(mode, lang));
      near(asked.filter(q => local.has(q.question)).length / asked.length);
      expect(asked.length).toBe(3000);
    });
    const first = Array.from({ length: 200 }).flatMap(() => {
      const byLetter = AgentBee(lang);
      return makeBoard(Object.keys(byLetter), rareLetters(lang)).map(letter => byLetter[letter][0]);
    });
    near(first.filter(q => local.has(q.question)).length / first.length);
  });
});

test('logic: 150 to 200 questions, 8 levels, in both languages', () => {
  const same = q => normalizeString(q.question) + (q.visual || []).join();
  expect(Logic.length).toBeGreaterThanOrEqual(150);
  expect(Logic.length).toBeLessThanOrEqual(200);
  expect(new Set(Logic.map(same)).size).toBe(Logic.length);
  Logic.flatMap(q => [q, ...(q.ar ? [q.ar] : [])]).forEach((q) => {
    expect(isRight(q, q.answer, true)).toBe(true);
    expect(isRight(q, '', true)).toBe(false);
    expect(isRight(q, '99999', true)).toBe(false);
  });
  ['fr', 'ar'].forEach(lang => AgentLogic(lang).forEach((questions, i) => {
    expect(new Set(questions.map(same)).size).toBe(4);
    questions.forEach(q => expect(q.level).toBe(i + 1));
  }));
  expect(AgentLogic('fr').length).toBe(NB_LEVELS);
});

const logicQuestion = () => Logic.find(q => screen.queryByText(q.question)
  && (q.visual || []).join('') === (document.querySelector('.visual')?.textContent || ''));

test('logic: points of the level, joker once, end of the match', () => {
  startMatch('Logique');
  const first = logicQuestion();
  fireEvent.click(screen.getByText(/Joker : changer/));
  expect(logicQuestion()).not.toBe(first);
  expect(screen.getByText(/Joker déjà utilisé/).disabled).toBe(true);
  for (let i = 0; i < 16; i++) {
    const q = logicQuestion();
    expect(q.level).toBe(Math.floor(i / 2) + 1);
    answer(i % 2 ? 'zzz' : q.answer);
    wait(9000);
  }
  expect(screen.getByText(/Ali.*gagne le match/)).toBeInTheDocument();
  expect(document.querySelector('h1:last-of-type').textContent).toMatch(/36 - 0/);
});

test('both languages have the same texts', () => {
  const shape = value => (value && typeof value === 'object'
    ? Object.fromEntries(Object.entries(value).map(([key, inside]) => [key, shape(inside)]))
    : typeof value);
  expect(shape(TEXTS.ar)).toEqual(shape(TEXTS.fr));
});
