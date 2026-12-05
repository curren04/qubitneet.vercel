// Source: "12TH STD INTEGRATED PROGRAM - NEET REVISION TEST PLAN (2026-27 BATCH)" PDF (3 pages).
// The dashboard dates below follow the corrected progression: SRT-7 on Nov 15,
// SRT-8 on Nov 16, SRT-9 on Nov 21, and SCRT-3 on Nov 26. pdfDate/day/pdfTime
// retain the original PDF values for source traceability; date/start/end drive the app.
import { istToMs } from "@/lib/istTime";
import { REVISION_EXAMS } from "@/lib/revisionSchedule";

const e = (id, name, date, pdfDate, day, pdfTime, start, end, kind, syllabus, srtRange) => ({
  id, name, date, pdfDate, day, pdfTime, start, end, kind, syllabus, srtRange,
});

const M = "NCERT MATHS(40 MARKS)";
const B = "NCERT BIOLOGY (35 MARKS)";
const P = "NCERT PHYSICS (35 MARKS)";
const C = "NCERT CHEMISTRY";
const EN = "NCERT ENGLISH TEST";

const LEGACY_EXAMS = [
  e("12SRT-1", "12SRT-1", "2026-09-23", "23/9/2026", "WED", "8:30 A.m-11:30 A.m", "08:30", "11:30", "main", "Physics: Gravitation, Mechanical Properties of Solids, Mechanical Properties of Fluids · Chemistry: Equilibrium, Redox Reactions, Electrochemistry · Botany: Anatomy of Flowering Plants, Plant Kingdom · Zoology: Excretory Products & their Elimination, Locomotion & Movement", [1, 1]),
  e("ncert-maths-2026-09-24", M, "2026-09-24", "24/9/2026", "THUR", "10A.m - 11:30A.m", "10:00", "11:30", "ncert", "Chapter 12: Linear Programming , Chapter 13: Probability"),
  e("ncert-english-2026-09-26", EN, "2026-09-26", "26/9/2026", "SAT", "9:30 A.m-12:30 P.m", "09:30", "12:30", "ncert", "English Revision Test 1"),
  e("12SRT-2", "12SRT-2", "2026-09-30", "30/9/2026", "WED", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Thermal Properties of Matter, Thermodynamics, Kinetic Theory, Oscillations, Waves · Chemistry: Solutions, Chemical Kinetics, Organic Chemistry: Some Basic Principle & Techniques · Botany: Photosynthesis in Higher Plants, Respiration in Plants · Zoology: Neural Control & Coordination, Chemical Coordination & Integration", [2, 2]),
  e("ncert-maths-2026-10-01", M, "2026-10-01", "1/10/2026", "THURS", "10A.m - 11:30A.m", "10:00", "11:30", "ncert", "Chapter 10: Vector Algebra"),
  e("ncert-biology-2026-10-01", B, "2026-10-01", "1/10/2026", "THURS", "2:30P.m - 4:00P.m", "14:30", "16:00", "ncert", "Chapter 11:Organisms and Populations, Chapter 12: Ecosystem, Chapter 13: Biodiversity and its Conservation"),
  e("12SRT-3", "12SRT-3", "2026-10-06", "6/10/2026", "TUE", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Electric Charges & Fields, Electrostatic Potential and Capacitance, Current Electricity · Chemistry: Hydrocarbons, Haloalkanes and Haloarenes · Botany: Plant Growth and Development, Sexual Reproduction in Flowering Plants · Zoology: Animal Kingdom, Structural Organisation in Animals-Animal Morphology (Cockroach & Frog)", [3, 3]),
  e("ncert-maths-2026-10-07", M, "2026-10-07", "7/10/2026", "WED", "10A.m - 11:30A.m", "10:00", "11:30", "ncert", "Chapter 11: Three dimensional Geometry"),
  e("ncert-biology-2026-10-07", B, "2026-10-07", "7/10/2026", "WED", "2:30P.m - 4:00P.m", "14:30", "16:00", "ncert", "Chapter 1:Sexual reproduction in flowering plants, Chapter 2: Human Reproduction , Chapter 3: Reproductive health"),
  e("ncert-physics-2026-10-08", "NCERT - PHYSICS (35 MARKS)", "2026-10-08", "8/10/2026", "THUR", "2:30 P.m to 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 1: Electric Charges & Fields, Chapter 2: Electrostatic Potential and Capacitance, Chapter 3:  Current Electricity."),
  e("ncert-chemistry-2026-10-09", "NCERT CHEMISTRY (40 MARKS)", "2026-10-09", "9/10/2026", "FRI", "2:30 P.m to 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 1: Solution, Chapter 2: Electrochemistry , Chapter 3: Chemical Kinetics,Chapter 6: Haloalkanes and Haloarenes"),
  e("ncert-english-2026-10-10", EN, "2026-10-10", "10/10/2026", "SAT", "9:30 A.m-12:30 P.m", "09:30", "12:30", "ncert", "English Revision Test 2"),
  e("12SCRT-1", "12SCRT-1", "2026-10-14", "14/10/2026", "WED", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "12SRT1+12SRT2+12SRT3 SYLLABUS", [1, 3]),
  e("ncert-maths-2026-10-15", M, "2026-10-15", "15/10/2026", "THURS", "2:30P.m - 4:00P.m", "14:30", "16:00", "ncert", "Chapter 1: Relation and Function , Chapter 7: Integration ( Indefinite Integration alone)"),
  e("ncert-english-2026-10-17", EN, "2026-10-17", "17/10/2026", "SAT", "9:30 A.m-12:30 P.m", "09:30", "12:30", "ncert", "English Revision Test 3"),
  e("12SRT-4", "12SRT-4", "2026-10-22", "22/10/2026", "THURS", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Moving Charges and Magnetism, Magnetism and Matter, Electromagnetic Induction · Chemistry: Alcohols, Phenols and Ethers, Aldehydes, Ketones and Carboxylic Acids · Botany: Principles of Inheritance & Variation, Molecular Basis of Inheritance I: From introduction to DNA replication · Zoology: Human Reproduction, Reproductive Health", [4, 4]),
  e("ncert-physics-2026-10-23", P, "2026-10-23", "23/10/2026", "FRI", "2:30 p.m - 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 4: Moving Charges and Magnetism, Chapter 5: Magnetism and Matter, Chapter 6: Electromagnetic induction"),
  e("12SRT-5", "12SRT-5", "2026-10-28", "28/10/2026", "WED", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Alternating Current, Electromagnetic Waves, Ray Optics & Optical Instruments, Wave Optics · Chemistry: Amines (Organic Compound containing Nitrogen), The d & f- Block Elements, Coordination Compounds · Botany: Molecular Basis of Inheritance II: From transcription to DNA fingerprinting, Microbes in Human Welfare, Organisms and Populations · Zoology: Evolution, Human Health & Diseases", [5, 5]),
  e("ncert-biology-2026-10-29", B, "2026-10-29", "29/10/2026", "WED", "10A.m - 11:30A.m", "10:00", "11:30", "ncert", "Chapter 5: Principle of inheritance and Variation, Chapter 6: Evolution, Chapter 7: Human Health and Diseases"),
  e("12SRT-6", "12SRT-6", "2026-11-02", "2/11/2026", "MON", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Dual Nature of Radiation and Matter, Atoms, Nuclei, Semiconductor, Experimental Skills · Chemistry: The p-Block Elements, Biomolecules, Principles Related to Practical Chemistry · Botany: Ecosystem, Biodiversity and Conservation · Zoology: Biotechnology: Principles & Processes, Biotechnology & Its Applications", [6, 6]),
  e("ncert-chemistry-2026-11-03", "NCERT - CHEMISTRY (35 MARKS)", "2026-11-03", "3/11/2026", "TUE", "2:30 P.m to 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 4: The d and f block elements, Chapter 5: Coordination compounds , Chapter 9: Amines, Chapter 10: Biomolecules"),
  e("ncert-physics-2026-11-04", "NCERT - PHYSICS (35 MARKS)", "2026-11-04", "4/11/2026", "WED", "2:30 P.m to 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 7: Alternating Current, Chapter 8: Electromagnetic waves , Chapter 9: Ray optics and optical instruments, Chapter 10: Wave optics"),
  e("ncert-chemistry-2026-11-05", "NCERT - CHEMISTRY (35 MARKS)", "2026-11-05", "5/11/2026", "THURS", "2:30 P.m to 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 7: Alcohols, Phenols and Ethers, Chapter 8: Aldehydes, Ketones and Carboxylic Acids"),
  e("ncert-physics-2026-11-06", "NCERT - PHYSICS (35 MARKS)", "2026-11-06", "6/11/2026", "FRI", "2:30 P.m to 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 11: Dual Nature of Radiation and Matter, Chapter 12: Atoms , Chapter 13: Nuclei, Chapter 14: Semiconductor"),
  e("12SCRT-2", "12SCRT-2", "2026-11-11", "11/11/2026", "WED", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "12SRT 1-6 SYLLABUS", [1, 6]),
  e("ncert-maths-2026-11-12", M, "2026-11-12", "12/11/2026", "THURS", "10A.m - 11:30A.m", "10:00", "11:30", "ncert", "Chapter 9: Differential Equations,Chapter 6: Application of Derivatives"),
  e("ncert-biology-2026-11-12", B, "2026-11-12", "12/11/2026", "THURS", "2:30P.m - 4:00P.m", "14:30", "16:00", "ncert", "Chapter 5: Molecular Basis of Inheritance, Chapter 8: Microbes in Human welfare"),
  e("12SRT-7", "12SRT-7", "2026-11-15", "16/11/26", "MON", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Units & Measurements, Motion in a Straight Line · Chemistry: Some Basic Concepts of Chemistry · Botany: Cell: The Unit of Life · Zoology: Structural Organisation in Animals-Animal Tissues, Biomolecules-l: (Upto polysaccharides)", [7, 7]),
  e("ncert-maths-2026-11-17", M, "2026-11-17", "17/11/2026", "TUE", "10A.m - 11:30A.m", "10:00", "11:30", "ncert", "Chapter 2: Inverse Trigonometric Function, Chapter 5: Continuity and Differentiability"),
  e("12SRT-8", "12SRT-8", "2026-11-16", "21/11/2026", "SAT", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Motion in a Plane, Laws of Motion · Chemistry: Structure of Atom, Classification of Elements and Periodicity in Properties · Botany: Cell Cycle & Cell Division, The Living World, Biological Classification-I (up to thermoacidophiles) · Zoology: Biomolecules-II (proteins, lipids, nucleic acids, enzymes and cofactors), Breathing & Exchange of Gases-I (up to mechanism of breathing)", [8, 8]),
  e("12SRT-9", "12SRT-9", "2026-11-21", "26/11/2026", "THUR", "9:30 A.m-12:30 P.m", "09:30", "12:30", "main", "Physics: Work, Energy & Power, System of Particles & Rotational Motion · Chemistry: Chemical Bonding and Molecular Structure, Thermodynamics · Botany: Biological Classification-II: (from Cyanobacteria to Lichens), Morphology of Flowering Plants · Zoology: Breathing & Exchange of Gases- II: (Upto disorders), Body Fluids & Circulation", [9, 9]),
  e("ncert-maths-2026-11-27", M, "2026-11-27", "27/11/2026", "FRI", "2:30 p.m - 4:00 P.m", "14:30", "16:00", "ncert", "Chapter 3: Matrices and Determinants"),
  e("12SCRT-3", "12SCRT-3", "2026-11-30", "30/11/2026", "MON", "2:30 p.m - 4:00 P.m", "14:30", "16:00", "main", "12SRT 1-12 SYLLABUS", [1, 12]),
];

const PROJECT_21_EXAMS = REVISION_EXAMS.map((item) => ({
  id: item.id,
  name: item.subject.replace(/-XI$/, "").replace(/\s*\(Evening\)$/, ""),
  date: item.date,
  pdfDate: item.date,
  day: new Date(`${item.date}T12:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short" }).toUpperCase(),
  pdfTime: "",
  start: "00:00",
  end: "23:59",
  kind: "main",
  syllabus: item.lessons.map((lesson) => lesson.title).join(", "),
  scheduleId: item.id,
  revisionLessons: item.lessons,
  revisionScope: item.scope,
  note: item.note || "",
  sourcePdf: "PROJECT 21 - Sheet1.pdf",
}));

export const EXAMS = [...LEGACY_EXAMS, ...PROJECT_21_EXAMS];

export const MAIN_EXAMS = EXAMS.filter((x) => x.kind === "main");

export const examStartMs = (exam) => istToMs(exam.date, exam.start);
export const examEndMs = (exam) => istToMs(exam.date, exam.end);

export const examPhase = (exam, today) => (exam.date < today ? "past" : exam.date === today ? "today" : "upcoming");

// Nearest main test whose date has not yet passed (Asia/Kolkata date).
export const currentExam = (today) => MAIN_EXAMS.find((x) => x.date >= today) || null;

export const pastExams = (today) => EXAMS.filter((x) => x.date < today).sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start));

export const upcomingOtherTests = (today) => EXAMS.filter((x) => x.kind !== "main" && x.date >= today);

export const chaptersForExam = (exam, chapters) => {
  const scheduledLessons = exam?.revisionLessons || (exam?.scheduleId && REVISION_EXAMS.find((item) => item.id === exam.scheduleId)?.lessons);
  if (scheduledLessons) {
    const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const lessonTitles = new Set(scheduledLessons.map((lesson) => normalize(lesson.title)));
    return chapters.filter((chapter) => lessonTitles.has(normalize(chapter.title)));
  }
  if (!exam?.srtRange) return [];
  const [from, to] = exam.srtRange;
  return chapters.filter((c) => c.srt >= from && c.srt <= to);
};

// The PDF names the cumulative tests by range; chapters are only printed for SRT-1 to SRT-9.
export const missingSyllabusNote = (exam) =>
  exam?.srtRange && exam.srtRange[1] > 9
    ? `The PDF lists this test as ${exam.syllabus}, but only prints chapters for 12SRT-1 to 12SRT-9. Chapters for 12SRT-10 to 12SRT-12 are not in the PDF, so none are shown.`
    : null;

