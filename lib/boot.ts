// Tiny scripts that run in <head> before the first paint, so the saved theme and
// lesson view are in place before anything draws. Kept out of client files so the
// server layout can inline them as text.

export const THEME_KEY = "mylearnings-theme";
export const VIEW_KEY = "mylearnings-view";

export const restoreTheme = `try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;
export const restoreView = `try{var v=localStorage.getItem("${VIEW_KEY}");if(v==="list"||v==="pack")document.documentElement.dataset.view=v}catch(e){}`;

/** Both, for the layout's <head>. */
export const boot = restoreTheme + restoreView;
