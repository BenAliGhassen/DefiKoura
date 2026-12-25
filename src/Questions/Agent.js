// The only file that reads the questions: when the API is ready, only this file changes.
import footballQuestions from './Questions.json';
import footballLists from './FootballLists.json';
import generalQuestions from './General.json';
import generalClues from './GeneralClues.json';
import generalLists from './GeneralLists.json';
import beeQuestions from './BeeHive.json';
import beeArabic from './BeeHiveArabic.json';
import openQuizz from './OpenQuizz.json'; // OpenQuizzDB, CC BY-SA 4.0
import tunisia from './Tunisia.json';
import { normalizeString } from '../Functions/normalize';
import { withoutArticle } from './CheckAnswer';
import logicQuestions from './Logic.json';
import { hasArabic, nameIn } from '../Data/Names';
import carrers from '../Data/Carrers.json';

export const NB_ROUND_ONE = 6
export const NB_ROUND_TWO = 6   // even, so that both players get the same number of questions
export const NB_ROUND_THREE = 3
const TUNISIAN = 0.2       // about 1 question in 5 is about Tunisia
const TUNISIAN_BEE = 0.3   // more here, because some letters have no Tunisian question

const shuffle = (list) => {
  const mixed = [...list]
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]]
  }
  return mixed
}

// Takes n different elements at random
const pick = (list, n) => shuffle(list).slice(0, n)

// Several players can have exactly the same career: all of them are accepted.
// Grouping them also means the same career is never asked twice.
const careers = new Map()
carrers.forEach(({ name, teams }) => {
  const key = teams.join('|')
  if (careers.has(key)) careers.get(key).aliases.push(name)
  else careers.set(key, { answer: name, aliases: [], teams })
})

const MODES = {
  football: {
    one: [...footballQuestions, ...openQuizz.football],
    two: [...careers.values()], // { answer, aliases, teams }
    three: footballLists,
  },
  general: {
    one: [...generalQuestions, ...openQuizz.general],
    two: generalClues,          // { answer, aliases, clues }
    three: generalLists,
  },
}
const of = mode => MODES[mode] || MODES.football

// Each question has its Arabic version in "ar". The French answer stays accepted.
const translate = (item, lang) => {
  if (lang !== 'ar') return item
  const { ar = {}, answers } = item
  const translated = { ...item, ...ar }
  if (item.answer) {
    translated.answer = ar.answer || nameIn(item.answer, 'ar')
    translated.aliases = [...(ar.aliases || []), item.answer, ...(item.aliases || [])]
  }
  if (answers) translated.answers = answers.map(answer => translate(answer, lang))
  return translated
}

// In Arabic, the questions that are not translated yet are left out
const inLang = (list, lang) => (lang === 'ar' ? list.filter(item => item.ar) : list)

const ask = (list, n, lang) => pick(list, n).map(item => translate(item, lang))

export const agent = (mode, lang) => {
  const local = Array.from({ length: NB_ROUND_ONE }).filter(() => Math.random() < TUNISIAN).length
  return shuffle([
    ...ask(tunisia[mode] || tunisia.football, local, lang),
    ...ask(inLang(of(mode).one, lang), NB_ROUND_ONE - local, lang),
  ])
}
export const AgentFamilly = (mode, lang) => ask(of(mode).three, NB_ROUND_THREE, lang)

export const AgentCarrer = (mode, lang) => {
  const all = of(mode).two
  // In Arabic, only the players whose name we have in Arabic
  const list = lang === 'ar' ? all.filter(item => item.ar || hasArabic(item.answer)) : all
  return ask(list, NB_ROUND_TWO, lang)
}

// Logic: for each level, one question per player, then one spare question per player (joker)
export const NB_LEVELS = 8
export const AgentLogic = (lang) =>
  Array.from({ length: NB_LEVELS }, (_, i) =>
    ask(inLang(logicQuestions, lang).filter(({ level }) => level === i + 1), 4, lang))

// "Tour Eiffel" -> "T _ _ _   E _ _ _ _ L": the first letter of each word and the last letter
const hintOf = answer => {
  const words = answer.split(/[\s'’-]+/).filter(Boolean)
  return words.map((word, w) => [...word].map((letter, i) =>
    (i === 0 || (w === words.length - 1 && i === word.length - 1) ? letter : '_')).join(' ')).join('   ')
}

const LATIN = /^[a-z]$/
const ARABIC = /^[ء-ي]$/

// The general questions also work in La Ruche when every accepted answer starts with the same letter
const forBee = (list, lang) => {
  const letterOf = answer => normalizeString(withoutArticle(answer))[0] || ''
  const known = {}
  beeArabic.forEach(({ letter }) => { known[normalizeString(letter)] = letter }) // ا -> أ
  return list.filter(item => item.bee !== false && (lang !== 'ar' || item.ar)).flatMap(item => {
    const { question, answer, aliases = [] } = lang === 'ar' ? item.ar : item
    const first = letterOf(answer)
    const good = (lang === 'ar' ? ARABIC : LATIN).test(first) && aliases.every(name => letterOf(name) === first)
    if (!good) return []
    const letter = lang === 'ar' ? known[first] : first.toUpperCase()
    return letter ? [{ letter, question, answer, aliases, hint: hintOf(withoutArticle(answer)) }] : []
  })
}

// Bee hive: { A: [question, question...], B: [...] }, in a random order
export const AgentBee = (lang) => {
  const byLetter = {}
  shuffle([...(lang === 'ar' ? beeArabic : beeQuestions), ...forBee(openQuizz.general, lang)]).forEach(question => {
    byLetter[question.letter] = [...(byLetter[question.letter] || []), question]
  })
  // The Tunisian questions come first from time to time, otherwise after the others
  shuffle(forBee(tunisia.general, lang)).forEach(question => {
    byLetter[question.letter] = [...(byLetter[question.letter] || []), { ...question, tunisian: true }]
  })
  Object.values(byLetter).forEach(list => {
    if (list[list.length - 1].tunisian && Math.random() < TUNISIAN_BEE) list.unshift(list.pop())
  })
  return byLetter
}

// The letters that are left out first, because good answers are rare
export const rareLetters = lang => [...(lang === 'ar' ? 'ثذضظغ' : 'KQUWXYZ')]
