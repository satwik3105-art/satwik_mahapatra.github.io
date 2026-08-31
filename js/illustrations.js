// Small library of monochrome line-art illustrations, one per science topic,
// picked automatically from an entry's tags so Projects/Blog cards get an
// image relevant to what's actually written, without needing external assets.
const PS_ILLUSTRATIONS = {
  oncology: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="58" cy="46" r="25" stroke="currentColor" stroke-width="2"/>
    <circle cx="58" cy="46" r="7" fill="currentColor" opacity=".55"/>
    <circle cx="27" cy="22" r="9" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="96" cy="64" r="6" stroke="currentColor" stroke-width="1.5"/>
    <path d="M40 26 C48 15, 62 15, 68 24" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3 3"/>
  </svg>`,
  "stem cell biology": `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="17" r="7" stroke="currentColor" stroke-width="2"/>
    <path d="M60 24 V36" stroke="currentColor" stroke-width="1.5"/>
    <path d="M60 36 L28 60 M60 36 L60 60 M60 36 L92 60" stroke="currentColor" stroke-width="1.4"/>
    <circle cx="28" cy="67" r="6" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="60" cy="67" r="6" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="92" cy="67" r="6" stroke="currentColor" stroke-width="1.5"/>
  </svg>`,
  neuroscience: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="42" cy="46" r="12" stroke="currentColor" stroke-width="2"/>
    <path d="M42 34 L27 16 M42 34 L54 14 M32 40 L10 32 M32 53 L10 62" stroke="currentColor" stroke-width="1.2"/>
    <path d="M54 46 H100" stroke="currentColor" stroke-width="1.5"/>
    <path d="M100 46 L90 36 M100 46 L90 56 M100 46 L110 40 M100 46 L110 53" stroke="currentColor" stroke-width="1.2"/>
  </svg>`,
  immunology: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M38 14 V34 M24 4 L38 18 M52 4 L38 18 M38 34 V48" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="80" cy="56" r="19" stroke="currentColor" stroke-width="2"/>
    <path d="M66 42 L76 50" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  microscopy: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M48 78 H82" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M60 78 V67" stroke="currentColor" stroke-width="2"/>
    <path d="M44 67 H76" stroke="currentColor" stroke-width="2"/>
    <path d="M55 67 L66 28" stroke="currentColor" stroke-width="2"/>
    <circle cx="68" cy="22" r="7" stroke="currentColor" stroke-width="2"/>
    <path d="M50 46 H38" stroke="currentColor" stroke-width="1.6"/>
  </svg>`,
  "lab skills": `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 12 H70" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M55 12 V38 L34 74 C31 80, 35 84, 41 84 H79 C85 84, 89 80, 86 74 L65 38 V12" stroke="currentColor" stroke-width="1.8"/>
    <path d="M40 66 H80" stroke="currentColor" stroke-width="1.6"/>
  </svg>`,
  computational: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="26" r="5" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="82" cy="20" r="5" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="60" cy="50" r="5" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="25" cy="66" r="5" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="92" cy="66" r="5" stroke="currentColor" stroke-width="1.5"/>
    <path d="M30 26 L60 50 M82 20 L60 50 M60 50 L25 66 M60 50 L92 66 M30 26 L82 20" stroke="currentColor" stroke-width="1"/>
  </svg>`,
  reading: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M60 26 C50 19, 30 19, 20 26 V66 C30 59, 50 59, 60 66 C70 59, 90 59, 100 66 V26 C90 19, 70 19, 60 26 Z" stroke="currentColor" stroke-width="1.5"/>
    <path d="M60 26 V66" stroke="currentColor" stroke-width="1.5"/>
  </svg>`,
  campus: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 80 H102" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M30 80 V42 L60 22 L90 42 V80" stroke="currentColor" stroke-width="1.6"/>
    <path d="M46 80 V56 H74 V80" stroke="currentColor" stroke-width="1.4"/>
    <path d="M60 22 V9" stroke="currentColor" stroke-width="1.4"/>
  </svg>`,
  dna: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M35 5 C55 20, 55 35, 35 45 C15 55, 15 70, 35 85" stroke="currentColor" stroke-width="1.5"/>
    <path d="M85 5 C65 20, 65 35, 85 45 C105 55, 105 70, 85 85" stroke="currentColor" stroke-width="1.5"/>
    <path d="M38 14 H82 M35 30 H85 M35 45 H85 M38 60 H82 M42 76 H78" stroke="currentColor" stroke-width="1.1"/>
  </svg>`
};

// Multiple tag spellings can point at the same illustration.
const PS_TAG_ALIASES = {
  "reading notes": "reading",
  "literature review": "reading",
  seminar: "reading",
  coursework: "reading",
  reflections: "reading",
  "campus life": "campus",
  iisc: "campus",
  "organ-on-chip": "lab skills",
  bioengineering: "lab skills",
  "tissue engineering": "lab skills",
  organoids: "stem cell biology",
  "developmental biology": "stem cell biology",
  "cancer stem cells": "oncology",
  epigenetics: "dna",
  genomics: "computational",
  "single-cell biology": "computational",
  "systems biology": "computational",
  crispr: "lab skills",
  aging: "dna",
  microbiome: "immunology",
  virology: "immunology"
};

function getIllustration(tags){
  const list = (tags || []).map(t => String(t).toLowerCase());
  for (const t of list){
    const key = PS_TAG_ALIASES[t] || t;
    if (PS_ILLUSTRATIONS[key]) return PS_ILLUSTRATIONS[key];
  }
  return PS_ILLUSTRATIONS.dna;
}

// Makes a freshly-inserted illustration "draw itself in" with a stroke
// animation the first time it scrolls into view, instead of just fading in
// with the rest of the card. Call this once after inserting new
// .card-illustration markup into the page (cards.js, detail.js).
const __iconDrawObserver = ('IntersectionObserver' in window)
  ? new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if (entry.isIntersecting){
          entry.target.classList.add('draw-in');
          __iconDrawObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 })
  : null;

function prepareIllustrationDraw(root){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const shapes = (root || document).querySelectorAll('.card-illustration svg [stroke="currentColor"]:not([data-draw-ready])');
  shapes.forEach(el=>{
    el.setAttribute('data-draw-ready', '1');
    let len = 220;
    try{ len = el.getTotalLength(); }catch(e){ /* not a geometry element */ }
    el.style.setProperty('--len', len);
    if (__iconDrawObserver) __iconDrawObserver.observe(el);
    else el.classList.add('draw-in');
  });
}
