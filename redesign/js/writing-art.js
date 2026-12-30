/* Art direction for the writing pages: which processed image goes with which tag, and its credit.
   Shared by writing.js and post.js. Images live in img/writing/ (made by prep_writing.py). */
(function () {
  const W = "img/writing/";
  // e_* = monochrome ink on transparent (pale ink at night); p_* = colour plate on transparent; f_* = toned photo
  const ART = {
    e_purkinje: { src: W + "e_purkinje.webp", ink: true, cap: "Purkinje cells of the pigeon cerebellum, drawn by Santiago Ramón y Cajal, 1899. Public domain." },
    e_cortex: { src: W + "e_cortex.webp", ink: true, cap: "Layers of the human cerebral cortex, drawn by Santiago Ramón y Cajal. Public domain." },
    e_wandel: { src: W + "e_wandel.webp", ink: true, cap: "The nervous system of the human body, engraving by J. Wandel. Wellcome Collection, CC BY 4.0." },
    e_skeleton: { src: W + "e_skeleton.webp", ink: true, cap: "Skeleton from Andreas Vesalius, De humani corporis fabrica, 1543. Public domain." },
    e_finches: { src: W + "e_finches.webp", ink: true, cap: "Four Galápagos finches, drawn by John Gould for Darwin's Journal of Researches, 1845. Public domain." },
    e_elms: { src: W + "e_elms.webp", ink: true, cap: "Hilltop Elms, etching by Luigi Lucioni, 1955. Public domain." },
    e_angler: { src: W + "e_angler.webp", ink: true, cap: "Murray's abyssal anglerfish, Melanocetus murrayi, drawn by R. Mintern. Public domain." },
    e_nautilus: { src: W + "e_nautilus.webp", ink: true, cap: "Shell of Nautilus pompilius, engraving. Rijksmuseum, CC0." },
    e_radiolarian: { src: W + "e_radiolarian.webp", ink: true, cap: "A radiolarian skeleton, drawn by Ernst Haeckel. Public domain." },
    e_spumellaria: { src: W + "e_spumellaria.webp", ink: true, cap: "Spumellaria, Ernst Haeckel, Kunstformen der Natur, 1904. Public domain." },
    e_haeckel_white: { src: W + "e_haeckel_white.webp", ink: true, cap: "Florideae (Chondrus crispus), Ernst Haeckel, Kunstformen der Natur, 1904. Public domain." },
    e_fish: { src: W + "e_fish.webp", ink: true, cap: "Fish plate from Marcus Bloch, Allgemeine Naturgeschichte der Fische, plate 39. Public domain." },
    p_jelly: { src: W + "p_jelly.webp", cap: "Discomedusae, Ernst Haeckel, Kunstformen der Natur, 1904. Public domain." },
    p_nepenthes: { src: W + "p_nepenthes.webp", cap: "Nepenthaceae, Ernst Haeckel, Kunstformen der Natur, 1904. Public domain." },
    p_besler: { src: W + "p_besler.webp", cap: "Plate from Basilius Besler, Hortus Eystettensis, 1613. Public domain." },
    p_fitch2: { src: W + "p_fitch2.webp", cap: "Botanical plate by Walter Hood Fitch. Public domain." },
    p_poppy: { src: W + "p_poppy.webp", cap: "Papaver, from Köhler's Medizinal-Pflanzen, 1887. Public domain." },
    p_rose: { src: W + "p_rose.webp", cap: "Rose, Pierre-Joseph Redouté, Les Roses. Public domain." },
    f_cell1: { src: W + "f_cell1.jpg", photo: true, cap: "Stamen hair cells of Tradescantia, by Heiti Paves. CC BY-SA 4.0." },
    f_cell2: { src: W + "f_cell2.jpg", photo: true, cap: "Mouse kidney section under a fluorescence microscope, by ZEISS Microscopy. CC BY 2.0." },
    f_cell3: { src: W + "f_cell3.jpg", photo: true, cap: "Leaf cells of a moss, by KarlGaff. CC BY-SA 4.0." },
    f_pollen_sem: { src: W + "f_pollen_sem.jpg", photo: true, cap: "Sage pollen under a scanning electron microscope, by Judyta Dulnik. CC BY-SA 4.0." },
    f_diatoms: { src: W + "f_diatoms.jpg", photo: true, cap: "Diatoms through the microscope, by Gordon T. Taylor, Stony Brook University. Public domain." },
    f_protists: { src: W + "f_protists.jpg", photo: true, cap: "The microscopic diversity of unicellular eukaryotes, compiled by Oliversvedman. Public domain." },
    f_micro3: { src: W + "f_micro3.jpg", photo: true, cap: "Objective lenses of a microscope, by Shixart1985. CC BY 2.0." },
    f_dew_web: { src: W + "f_dew_web.jpg", photo: true, cap: "Dew on a spider web, by Luc Viatour. CC BY-SA 3.0." },
    f_frost_tree: { src: W + "f_frost_tree.jpg", photo: true, cap: "Frosted tree near Dülmen, by Dietmar Rabich. CC BY-SA 4.0." },
    f_seedhead: { src: W + "f_seedhead.jpg", photo: true, cap: "Seed heads of Verbena hastata, by Dominicus Johannes Bergsma. CC BY-SA 4.0." },
    f_fern: { src: W + "f_fern.jpg", photo: true, cap: "Lady fern, by W. Carter. CC0." },
    f_leaf_skeleton: { src: W + "f_leaf_skeleton.jpg", photo: true, cap: "Vein skeleton of a leaf, by Brocken Inaglory. CC BY-SA 3.0." },
  };

  // per tag: hero plate for the header, then figures to float into the body
  // per tag: [header plate, two inks that float in the text, two photos for the side column / inline]
  const BY_TAG = {
    "Neuroscience": ["e_purkinje", "e_cortex", "e_wandel", "f_micro3", "f_dew_web"],
    "Oncology": ["e_radiolarian", "e_spumellaria", "e_haeckel_white", "f_cell2", "f_protists"],
    "Stem Cell Biology": ["p_jelly", "e_nautilus", "p_besler", "f_cell1", "f_seedhead"],
    "Immunology": ["e_spumellaria", "e_radiolarian", "e_angler", "f_pollen_sem", "f_cell2"],
    "Epigenetics": ["p_besler", "e_haeckel_white", "e_nautilus", "f_cell3", "f_leaf_skeleton"],
    "Developmental Biology": ["e_nautilus", "p_fitch2", "e_finches", "f_seedhead", "f_fern"],
    "CRISPR": ["e_haeckel_white", "e_radiolarian", "e_spumellaria", "f_protists", "f_diatoms"],
    "Genomics": ["e_finches", "e_fish", "e_nautilus", "f_cell2", "f_dew_web"],
    "Aging": ["e_elms", "e_skeleton", "p_rose", "f_frost_tree", "f_leaf_skeleton"],
    "Microbiome": ["p_nepenthes", "e_spumellaria", "e_haeckel_white", "f_diatoms", "f_protists"],
    "Systems Biology": ["e_cortex", "e_haeckel_white", "e_purkinje", "f_dew_web", "f_leaf_skeleton"],
    "Organoids": ["e_purkinje", "e_cortex", "p_jelly", "f_cell1", "f_micro3"],
    "Organ-on-Chip": ["e_skeleton", "e_wandel", "e_fish", "f_micro3", "f_cell2"],
    "Bioengineering": ["e_skeleton", "e_wandel", "e_fish", "f_micro3", "f_cell2"],
    "Campus Life": ["e_angler", "e_nautilus", "e_fish", "f_dew_web", "f_fern"],
  };
  const FALLBACK = ["e_angler", "e_nautilus", "e_fish", "f_diatoms", "f_fern"];

  // essays: painting or nature photo for the pill frame
  const PILL = {
    "Oncology": "pill_martin", "Stem Cell Biology": "pill_magnolia_bud", "Neuroscience": "pill_canopy_up",
    "Immunology": "pill_dandelion_dark", "Campus Life": "pill_lone_tree", "Reflections": "pill_adam",
  };
  const PILL_CAP = {
    pill_martin: "John Martin, The Great Day of His Wrath, 1851–53. Public domain.",
    pill_magnolia_bud: "Magnolia bud, by Rhododendrites. CC BY-SA 4.0.",
    pill_canopy_up: "Common lime at sunset, Christchurch, by Michal Klajban. CC BY-SA 4.0.",
    pill_dandelion_dark: "Dandelion clock, by che. CC BY-SA 2.5.",
    pill_lone_tree: "Oak tree, Sunol Regional Wilderness, by Daniel Lu. CC BY-SA 4.0.",
    pill_adam: "Michelangelo, The Creation of Adam (detail), c. 1512. Public domain.",
    pill_ophelia_detail: "John Everett Millais, Ophelia (detail), 1851–52. Public domain.",
    pill_lotus_dark: "Lotus flower, by Hong Zhang. CC0.",
    pill_cherry_dark: "Cherry blossoms, Nagai Botanical Garden, by Laitche. CC BY-SA 4.0.",
  };

  function shapeOf(a) { return a.photo ? null : a.src.replace(".webp", "_shape.png"); }
  function artFor(post) {
    for (const t of post.tags || []) if (BY_TAG[t]) return BY_TAG[t].map((k) => Object.assign({ key: k }, ART[k]));
    return FALLBACK.map((k) => Object.assign({ key: k }, ART[k]));
  }
  function pillFor(post) {
    let k = null;
    for (const t of post.tags || []) if (PILL[t]) { k = PILL[t]; break; }
    if (!k) { const pool = ["pill_lotus_dark", "pill_cherry_dark", "pill_ophelia_detail", "pill_adam"]; k = pool[(post.id || "").length % pool.length]; }
    return { src: W + k + ".jpg", cap: PILL_CAP[k] };
  }
  window.WritingArt = { ART, artFor, pillFor, shapeOf, W };
})();
