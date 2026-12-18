// Bölüm çizimleri. Renk, bulunduğu kutunun --c değişkeninden gelir.
const K = "#15131a", W = "#fff", S = "rgba(21,19,26,.16)";
const DRAWINGS = {
  "Yeni çıkanlar": `<circle cx="292" cy="104" r="96" fill="${W}" opacity=".45"/>
    <g transform="rotate(-9 200 170)"><rect x="148" y="36" width="150" height="300" rx="26" fill="${S}"/><rect x="132" y="22" width="150" height="300" rx="26" fill="${K}"/><rect x="142" y="32" width="130" height="280" rx="18" fill="${W}"/><rect x="184" y="40" width="46" height="11" rx="6" fill="${K}"/>
    <rect x="156" y="70" width="44" height="44" rx="12" fill="${K}"/><circle cx="236" cy="92" r="22" fill="${K}"/><rect x="156" y="182" width="44" height="44" rx="12" fill="var(--hot)"/><rect x="214" y="182" width="44" height="44" rx="12" fill="var(--art2, ${S})"/><rect x="156" y="128" width="102" height="40" rx="12" fill="var(--c)"/><path d="M168 148h52" stroke="${K}" stroke-width="7" stroke-linecap="round"/></g>
    <path d="M330 110c4 26 12 34 38 38-26 4-34 12-38 38-4-26-12-34-38-38 26-4 34-12 38-38z" fill="${K}"/><path d="M74 60c3 18 8 23 26 26-18 3-23 8-26 26-3-18-8-23-26-26 18-3 23-8 26-26z" fill="${K}"/>`,
  "Teknoloji": `<path d="M140 40v34M200 40v34M260 40v34M140 246v34M200 246v34M260 246v34M80 100h34M80 160h34M80 220h34M286 100h34M286 160h34M286 220h34" stroke="${K}" stroke-width="12" stroke-linecap="round"/>
    <rect x="108" y="72" width="184" height="176" rx="28" fill="${K}"/><rect x="128" y="92" width="144" height="136" rx="16" fill="${W}"/>
    <path d="M140 160c34-48 86-48 120 0-34 48-86 48-120 0z" fill="var(--c)"/><circle cx="200" cy="160" r="25" fill="${K}"/><circle cx="209" cy="151" r="8" fill="${W}"/>`,
  // Aynı gün ikinci teknoloji haberi için.
  "Teknoloji 2": `<rect x="74" y="56" width="268" height="172" rx="20" fill="${S}"/><rect x="60" y="44" width="268" height="172" rx="20" fill="${K}"/><rect x="76" y="60" width="236" height="140" rx="10" fill="${W}"/><path d="M76 160l62-52 48 40 40-30 86 70v12H76z" fill="var(--c)"/><circle cx="258" cy="94" r="18" fill="${K}"/><path d="M150 216h88l14 44H136z" fill="${K}"/><path d="M104 264h180" stroke="${K}" stroke-width="14" stroke-linecap="round"/>`,
  "Bilim": `<circle cx="200" cy="160" r="96" fill="${K}"/><path d="M200 64a96 96 0 0 1 0 192c44-30 60-62 60-96s-16-66-60-96z" fill="${W}" opacity=".16"/><g fill="var(--c)"><circle cx="166" cy="130" r="17"/><circle cx="216" cy="196" r="11"/><circle cx="150" cy="190" r="8"/></g>
    <path d="M112 196C56 226 34 250 46 266c20 26 124-16 210-76S376 74 356 52c-12-15-46-6-92 18" fill="none" stroke="${W}" stroke-width="15" stroke-linecap="round"/>
    <g fill="${K}"><circle cx="66" cy="76" r="8"/><circle cx="330" cy="236" r="11"/><circle cx="112" cy="36" r="5"/><circle cx="366" cy="166" r="6"/></g>`,
  "Türkiye": `<circle cx="200" cy="104" r="56" fill="${W}"/><path d="M0 228h400v72H0z" fill="${K}"/><g fill="none" stroke="${K}"><path d="M0 204h400" stroke-width="13"/><path d="M0 130Q50 206 112 74Q200 270 288 74Q350 206 400 130" stroke-width="7"/><path d="M62 160v44M86 130v74M138 126v78M164 156v48M200 170v34M236 156v48M262 126v78M314 130v74M338 160v44" stroke-width="4"/></g>
    <path d="M100 62h24v180h-24zM276 62h24v180h-24z" fill="${K}"/><path d="M40 260h70M150 280h90M280 258h84" stroke="var(--c)" stroke-width="6" stroke-linecap="round"/><path d="M168 238h68l-13 18h-42z" fill="${W}"/>`,
  "Ekonomi": `<g stroke="${K}" stroke-width="7" fill="${W}"><rect x="54" y="222" width="104" height="30" rx="15"/><rect x="62" y="192" width="104" height="30" rx="15"/><rect x="148" y="222" width="104" height="30" rx="15"/><rect x="154" y="192" width="104" height="30" rx="15"/><rect x="146" y="162" width="104" height="30" rx="15"/></g>
    <circle cx="300" cy="192" r="62" fill="${K}"/><circle cx="300" cy="192" r="44" fill="none" stroke="var(--c)" stroke-width="6"/><path d="M300 170v44M284 187l32-10M284 202l32-10" stroke="var(--c)" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 146l70-52 56 30L296 46" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M264 32l54-2-12 52z" fill="${K}"/>`,
  "Dünya": `<circle cx="214" cy="172" r="116" fill="${S}"/><circle cx="200" cy="158" r="116" fill="${W}"/><path d="M118 106c30-40 72-46 90-36 10 20-20 26-22 46-2 18-36 12-40 34-4 18-34 8-52-4 2-16 10-28 24-40zM226 134c20-16 60-10 84 4 6 40-8 74-30 94-18-4-10-30-26-42-18-12-44-34-28-56zM150 204c22-6 42 10 40 28-2 14-12 26-18 36-24-8-46-22-58-42 8-12 20-18 36-22z" fill="${K}"/><circle cx="200" cy="158" r="116" fill="none" stroke="${K}" stroke-width="8"/>`,
  "Tarih": `<circle cx="96" cy="66" r="34" fill="${W}"/><path d="M96 186a104 104 0 0 1 208 0z" fill="${K}"/><path d="M200 82V48" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M76 186h248v114H76zM34 300V96l14-30 14 30v204zM338 300V96l14-30 14 30v204z" fill="${K}"/><g fill="var(--c)"><path d="M172 300v-50a28 28 0 0 1 56 0v50zM104 270v-28a16 16 0 0 1 32 0v28zM264 270v-28a16 16 0 0 1 32 0v28z"/><circle cx="140" cy="168" r="7"/><circle cx="170" cy="168" r="7"/><circle cx="200" cy="168" r="7"/><circle cx="230" cy="168" r="7"/><circle cx="260" cy="168" r="7"/></g>`,
  "Kültür ve sanat": `<rect x="84" y="46" width="244" height="216" fill="${S}"/><rect x="70" y="32" width="244" height="216" fill="${K}"/><rect x="88" y="50" width="208" height="180" fill="${W}"/><circle cx="154" cy="112" r="38" fill="var(--c)"/><path d="M88 230l76-80 46 44 34-32 52 50v18z" fill="${K}"/>`,
  "Günlük hayat": `<ellipse cx="192" cy="264" rx="136" ry="18" fill="${K}"/><path d="M274 142h26a38 38 0 0 1 0 76h-38" fill="none" stroke="${K}" stroke-width="17"/><path d="M96 116h188v48a94 88 0 0 1-188 0z" fill="${W}"/><path d="M190 116h94v48c0 50-40 88-94 88 44-22 52-76 52-136z" fill="${S}"/><ellipse cx="190" cy="116" rx="94" ry="19" fill="${K}"/><path d="M152 80c-16-18 16-28 0-50M192 76c-16-20 16-30 0-56M232 80c-16-18 16-28 0-50" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/>`,
};

// İçerik bu dosyadaki sabit çizimlerdir; dışarıdan gelen metin buraya girmez.
export function art(category, order = 0) {
  const holder = document.createElement("div");
  holder.className = "art";
  holder.innerHTML = `<svg viewBox="0 0 400 300" aria-hidden="true">${(order % 2 && DRAWINGS[`${category} 2`]) || DRAWINGS[category] || DRAWINGS["Dünya"]}</svg>`;
  return holder;
}
