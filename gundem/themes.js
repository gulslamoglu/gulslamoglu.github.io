// Renk temaları. Sayfa çizilmeden önce yüklenir, böylece seçilen tema ilk anda görünür.
// Seçim yalnızca bu tarayıcıda (localStorage) saklanır, hiçbir yere gönderilmez.
(() => {
  // Bölüm renkleri sırası: Türkiye, Dünya, Ekonomi, Yeni çıkanlar, Teknoloji, Bilim, Tarih
  const one = (color) => Array(7).fill(color);
  const soft = { bw: "2px", dot: "var(--hot)" };
  const THEMES = {
    renkli: { name: "Renkli", paper: "#ffffff", ink: "#15131a", head: "#15131a", yellow: "#ffd02e", hot: "#ff7256", dots: "#d4d0dc", art2: "#6aa6ff",
      cats: ["#ff7256", "#6aa6ff", "#35d391", "#ffd02e", "#ff97cf", "#52d9ec", "#ffab4a"] },
    mercan: { name: "Mercan", ...soft, paper: "#ffffff", ink: "#1d1b1f", head: "#1d1b1f", yellow: "#ffe4da", hot: "#ff8a6e", dots: "#ebe7e5",
      frame: "#1d1b1f", shadow: "#e9d6cf", cats: one("#ffe4da") },
    yesil: { name: "Yeşil", ...soft, paper: "#f8f6f0", ink: "#1c2621", head: "#22402f", yellow: "#dcecdf", hot: "#8cc9a2", dots: "#e6e3da",
      frame: "#1c2621", shadow: "#cfdccf", cats: one("#dcecdf") },
    mavi: { name: "Mavi", ...soft, paper: "#f6f7f9", ink: "#1a2333", head: "#1c2c4a", yellow: "#dfe8f8", hot: "#9dbcf0", dots: "#e1e5ec",
      frame: "#1a2333", shadow: "#cdd8ea", cats: one("#dfe8f8") },
    sari: { name: "Sarı", ...soft, paper: "#ffffff", ink: "#15131a", head: "#15131a", yellow: "#fff1bf", hot: "#ffd02e", dots: "#e8e6ea",
      frame: "#15131a", shadow: "#e8dfb8", cats: one("#fff1bf") },
  };
  const VARS = ["paper", "ink", "head", "yellow", "hot", "dots", "frame", "shadow", "bw", "dot", "art2"];
  const KEY = "gundem-tema";

  function saved() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }

  function apply(id) {
    const theme = THEMES[id] ?? THEMES.renkli;
    const root = document.documentElement.style;
    for (const name of VARS) {
      if (theme[name]) root.setProperty("--" + name, theme[name]);
      else root.removeProperty("--" + name);
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.head);
    return theme;
  }

  function choose(id) {
    active = THEMES[id] ? id : "renkli";
    try { localStorage.setItem(KEY, id); } catch { /* Gizli pencerede kaydedilemeyebilir. */ }
    return apply(id);
  }

  let active = THEMES[saved()] ? saved() : "renkli";
  apply(active);
  window.gundemThemes = { THEMES, current: () => active, choose };
})();
