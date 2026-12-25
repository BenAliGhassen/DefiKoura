import { useLayoutEffect } from 'react';

// theme: home, football, general or bee. The colours are in src/Themes.css
export function useTheme(theme) {
  useLayoutEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);
}
