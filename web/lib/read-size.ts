/**
 * Reading text size (readability round 3), shared by the root layout's inline
 * script and the TextSize buttons. A plain module so the server can read the string.
 */
export const SIZE_KEY = 'gen5:read-size';

/** Runs once in <head> before first paint: puts the saved size on <html data-read-size>. */
export const SIZE_SCRIPT = `try{var s=localStorage.getItem('${SIZE_KEY}');if(s==='s'||s==='l')document.documentElement.dataset.readSize=s}catch(e){}`;
