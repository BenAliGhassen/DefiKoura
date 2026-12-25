import { useLayoutEffect } from 'react';

// theme: home, football, general, bee or logic. The colours are in src/Themes.css
export function useTheme(theme) {
  useLayoutEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);
}
