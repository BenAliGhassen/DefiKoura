// The four games of the home page (their texts are in Texts.js, their colours in Themes.css)
export const MODES = [
  { id: 'football', icon: '⚽', first: '/RoundOne' },
  { id: 'general', icon: '📚', first: '/RoundOne' },
  { id: 'bee', icon: '🐝', first: '/BeeHive' },
  { id: 'logic', icon: '🧠', first: '/Logic' },
];

export const getMode = () => MODES.find(mode => mode.id === localStorage.getItem('mode')) || MODES[0];
