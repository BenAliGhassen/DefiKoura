import '@testing-library/jest-dom/vitest';

// Missing in the test browser (jsdom)
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
