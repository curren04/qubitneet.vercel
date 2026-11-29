import { MORE_CHAPTERS } from "@/lib/syllabus";

// The original six chapters keep their keys so saved progress (key#index) stays valid.
export const SUBJECT_ORDER = ["Physics", "Chemistry", "Botany", "Zoology"];

export const SUBJECT_COLORS = {
  Physics: "#8ab4f8",
  Chemistry: "#c7c8cb",
  Botany: "#b9e986",
  Zoology: "#d9a7ff",
};

export const topicId = (chapterKey, index) => `${chapterKey}#${index}`;

const EXISTING_CHAPTERS = [
  {
    key: "phy-units",
    srt: 7,
    subject: "Physics",
    title: "Units & Measurements",
    topics: [
      "Physical quantities, units and systems of units",
      "Fundamental and derived quantities; SI base units",
      "SI prefixes, scientific notation and unit conversion",
      "Dimensions of physical quantities and dimensional formulae",
      "Dimensional analysis and checking equations",
      "Applications of dimensional analysis: conversion of units",
      "Limitations of dimensional analysis",
      "Significant figures and rules for arithmetic operations",
      "Accuracy, precision and errors in measurement",
      "Absolute, relative and percentage errors",
      "Propagation of errors in sums, differences, products and quotients",
      "Rounding off and order of magnitude",
      "Measuring instruments: vernier callipers and screw gauge",
      "Least count, zero error and zero correction",
    ],
  },
  {
    key: "phy-motion",
    srt: 7,
    subject: "Physics",
    title: "Motion in a Straight Line",
    topics: [
      "Frame of reference, position, path length and displacement",
      "Average speed and average velocity",
      "Instantaneous speed and instantaneous velocity",
      "Acceleration: average and instantaneous",
      "Uniform and non-uniform motion",
      "Position-time, velocity-time and acceleration-time graphs",
      "Interpreting slope and area under motion graphs",
      "Equations of uniformly accelerated motion",
      "Motion under gravity and sign conventions",
      "Relative velocity in one dimension",
      "Free-fall problems and motion from a height",
      "Special cases: rest, uniform velocity and uniform acceleration",
    ],
  },
  {
    key: "chem-basic",
    srt: 7,
    subject: "Chemistry",
    title: "Some Basic Concepts of Chemistry",
    topics: [
      "Nature of matter: elements, compounds and mixtures",
      "Laws of chemical combination",
      "Dalton's atomic theory and its postulates",
      "Atomic mass, molecular mass and formula mass",
      "Mole concept and Avogadro constant",
      "Relationship between number of moles, particles and mass",
      "Molar mass and percentage composition",
      "Empirical formula and molecular formula",
      "Stoichiometry and balancing chemical equations",
      "Limiting reagent and excess reagent",
      "Calculations involving reactants and products",
      "Concentration terms: mass percentage and volume percentage",
      "Molarity, molality and mole fraction",
      "Significant figures in chemical calculations",
    ],
  },
  {
    key: "bot-cell",
    srt: 7,
    subject: "Botany",
    title: "Cell: The Unit of Life",
    topics: [
      "Cell theory and contributions to cell biology",
      "Prokaryotic and eukaryotic cells",
      "Plant cells and animal cells: key differences",
      "Cell envelope: cell wall, plasma membrane and glycocalyx",
      "Fluid mosaic model and membrane transport",
      "Endomembrane system: ER, Golgi apparatus, lysosomes and vacuoles",
      "Mitochondria: structure, cristae and functions",
      "Plastids: chloroplasts, chromoplasts and leucoplasts",
      "Ribosomes: structure and types",
      "Microbodies, peroxisomes and glyoxysomes",
      "Cytoskeleton: microtubules, microfilaments and intermediate filaments",
      "Cilia, flagella and centrosome",
      "Nucleus: nuclear envelope, pores, nucleoplasm and nucleolus",
      "Chromatin, chromosomes and nucleosomes",
    ],
  },
  {
    key: "zoo-tissues",
    srt: 7,
    subject: "Zoology",
    title: "Structural Organisation in Animals-Animal Tissues",
    topics: [
      "Levels of organisation in animals and overview of tissues",
      "Epithelial tissue: general features, polarity and basement membrane",
      "Simple epithelium: squamous, cuboidal and columnar",
      "Ciliated and glandular epithelium",
      "Compound epithelium and its locations",
      "Cell junctions: tight, adhering and gap junctions",
      "Connective tissue: cells, fibres and matrix",
      "Loose connective tissue: areolar and adipose",
      "Dense connective tissue: tendons and ligaments",
      "Specialised connective tissue: cartilage and bone",
      "Fluid connective tissue: blood and lymph",
      "Muscular tissue: skeletal, smooth and cardiac",
      "Nervous tissue: neuron structure and neuroglia",
      "Comparison, locations and functions of the four basic tissue types",
    ],
  },
  {
    key: "bot-biomol",
    srt: 7,
    subject: "Zoology",
    title: "Biomolecules-l: (Upto polysaccharides)",
    topics: [
      "Chemical composition of living tissue and biomolecular analysis",
      "Primary and secondary metabolites",
      "Biomacromolecules and micromolecules",
      "Carbohydrates: monosaccharides and their properties",
      "Glucose and fructose: basic structures and forms",
      "Disaccharides: sucrose, maltose and lactose",
      "Polysaccharides: starch, cellulose and glycogen",
      "Storage and structural roles of polysaccharides",
      "Reducing and non-reducing sugars",
      "Basic chemical bonds linking carbohydrate units",
      "How to distinguish mono-, di- and polysaccharides",
    ],
  },
];

const ORDER = Object.fromEntries(SUBJECT_ORDER.map((subject, i) => [subject, i]));

export const CHAPTER_SEED = [...EXISTING_CHAPTERS, ...MORE_CHAPTERS]
  .map((chapter, index) => ({ ...chapter, position: index }))
  .sort((a, b) => a.srt - b.srt || ORDER[a.subject] - ORDER[b.subject] || a.position - b.position);

export const subjectOfChapter = (key) => CHAPTER_SEED.find((chapter) => chapter.key === key)?.subject || "Other";
