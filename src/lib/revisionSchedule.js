// Project 21 - NEET Backlog Completion schedule (authoritative PDF).
// Rows with an empty subject are assigned by the syllabus content/adjacent
// subject grouping. Days with neither a subject nor syllabus are not exams.
const exam = (date, subject, lessons, scope = "part", note = "") => ({
  id: `${date}-${subject.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  date,
  subject,
  lessons: lessons.map((title, index) => ({ id: `${index + 1}`, title })),
  scope,
  note,
});

const PHYSICS_XI = ["Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work, Energy and Power", "System of Particles and Rotational Motion", "Gravitation", "Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties of Matter", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"];
const CHEMISTRY_XI = ["Some Basic Concepts of Chemistry", "Structure of Atom", "Classification of Elements and Periodicity in Properties", "Chemical Bonding and Molecular Structure", "States of Matter", "Thermodynamics", "Equilibrium", "Redox Reactions", "Hydrogen", "The s-Block Elements", "The p-Block Elements", "Organic Chemistry: Basic Principles and Techniques", "Hydrocarbons"];
const BIOLOGY_XI = ["The Living World", "Biological Classification", "Plant Kingdom", "Animal Kingdom", "Morphology of Flowering Plants", "Anatomy of Flowering Plants", "Structural Organisation in Animals", "Cell: The Unit of Life", "Cell Cycle and Cell Division", "Photosynthesis in Higher Plants", "Respiration in Plants", "Plant Growth and Development", "Breathing and Exchange of Gases", "Body Fluids and Circulation", "Excretory Products and their Elimination", "Locomotion and Movement", "Neural Control and Coordination", "Chemical Coordination and Integration"];
const PHYSICS_XII_VOL1 = ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves"];
const PHYSICS_XII_VOL2 = ["Ray optics", "Wave optics", "Dual nature of radiation and matter", "Atoms", "Nuclei", "Semiconductors"];
const MATHS_XII = ["Relations and Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity and Differentiability", "Application of Derivatives", "Integrals", "Application of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability"];
const ENGLISH_XII = ["Reading Comprehension", "Writing Skills", "Flamingo: Prose", "Flamingo: Poetry", "Vistas: Supplement"];

export const REVISION_ITEMS = ["Handbook", "Previous Year Questions", "Gemini Questions", "Allen Custom Practice"];

export const REVISION_EXAMS = [
  exam("2026-12-05", "Physics", ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity"]),
  exam("2026-12-07", "Physics-XI", ["Mechanical properties of solids", "Mechanical properties of fluids", "thermal properties of matter"]),
  exam("2026-12-09", "Physics-XI", PHYSICS_XI, "cumulative"),
  exam("2026-12-11", "Maths", ["Continuity and differentiability", "Application of derivatives"]),
  exam("2026-12-12", "Maths", ["Linear programming", "Relations and functions"]),
  exam("2026-12-14", "Maths", ["Integrals", "Application of integrals"]),
  exam("2026-12-16", "Maths", ["Inverse trigonometry", "Differential equations"]),
  exam("2026-12-17", "Chemistry", ["Aldehyde", "Ketone", "Carboxylic Acid", "Amines", "Biomolecules"]),
  exam("2026-12-18", "Chemistry-XI", ["Equilibrium", "Redox reactions"]),
  exam("2026-12-19", "Chemistry", ["Solutions", "Electrochemistry", "Chemical kinetics"]),
  exam("2026-12-21", "Chemistry-XI", ["Organic chemistry: Basic principles and techniques", "Hydrocarbons"]),
  exam("2026-12-22", "Chemistry", ["Haloalkanes and Haloarenes", "Alcohol", "Phenol and Ethers"]),
  exam("2026-12-24", "Chemistry-XI", CHEMISTRY_XI, "cumulative"),
  exam("2026-12-26", "English", ENGLISH_XII, "full"),
  exam("2026-12-28", "Biology-XI", ["Neural control and coordination", "Chemical coordination and integration"]),
  exam("2026-12-29", "Physics", ["Moving charges and magnetism", "Magnetism and matter", "Electromagnetic induction"]),
  exam("2026-12-30", "Physics", ["Alternating current", "Electromagnetic waves", "Wave optics"]),
  exam("2026-12-31", "Biology-XI", ["Photosynthesis in higher plants", "Respiration in plants"]),
  exam("2027-01-02", "Biology-XI", ["Excretory system", "Anatomy of flowering plants", "Cockroach and frog morphology"]),
  exam("2027-01-02", "Physics (Evening)", ["Dual nature of radiation and matter", "Atoms", "Nuclei"], "optional", "If possible"),
  exam("2027-01-04", "Biology-XI", BIOLOGY_XI, "cumulative"),
  exam("2027-01-14", "Physics", ["Electric charges and fields", "Electrostatic potential and capacitance", "Current electricity"]),
  exam("2027-01-16", "Physics", ["Moving charges and magnetism", "Magnetism and matter", "Electromagnetic induction"]),
  exam("2027-01-18", "Physics", ["Alternating current", "Electromagnetic waves", "Ray optics", "Wave optics"]),
  exam("2027-01-20", "Physics", ["Dual nature of radiation and matter", "Atoms", "Nuclei", "Semiconductors"]),
  exam("2027-01-22", "Physics", [...PHYSICS_XII_VOL1, ...PHYSICS_XII_VOL2], "full"),
  exam("2027-01-25", "Chemistry", ["Solutions", "Electrochemistry", "Chemical kinetics"]),
  exam("2027-01-27", "Chemistry", ["D and F block elements", "Coordination compounds"]),
  exam("2027-01-30", "Chemistry", ["XII Organic chemistry"], "full"),
  exam("2027-02-01", "Maths", ["Vector algebra", "3-D Geometry", "Probability"]),
  exam("2027-02-02", "Maths", MATHS_XII, "full"),
  exam("2027-02-04", "Biology", ["Reproduction unit fully", "Human health and disease", "Microbes in human welfare"]),
  exam("2027-02-06", "Biology", ["Inheritance and variation", "Molecular basis of inheritance", "Biotechnology unit"]),
  exam("2027-02-08", "Biology", ["Evolution", "Ecology unit"]),
];

export const formatRevisionDate = (date) => new Date(`${date}T12:00:00+05:30`).toLocaleDateString("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export const defaultRevisionExam = (today) => REVISION_EXAMS.find((item) => item.date >= today) || null;
