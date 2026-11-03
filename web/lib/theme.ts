/**
 * Light (white) theme, user request 2026-11-03. Dark stays the default; the choice
 * is kept per device. A plain module so the root layout can inline the script.
 */
export const THEME_KEY = 'gen5:theme';

/** Runs once in <head> before first paint: puts the saved theme on <html data-theme>. */
export const THEME_SCRIPT = `try{if(localStorage.getItem('${THEME_KEY}')==='light')document.documentElement.dataset.theme='light'}catch(e){}`;
