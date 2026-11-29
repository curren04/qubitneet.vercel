import { ALL_CHAPTERS } from "@/lib/syllabus";

// The original six chapters keep their keys so saved progress (key#index) stays valid.
export const SUBJECT_ORDER = ["Physics", "Chemistry", "Botany", "Zoology"];

export const SUBJECT_COLORS = {
  Physics: "#8ab4f8",
  Chemistry: "#c7c8cb",
  Botany: "#b9e986",
  Zoology: "#d9a7ff",
};

export const topicId = (chapterKey, index) => `${chapterKey}#${index}`;

const ORDER = Object.fromEntries(SUBJECT_ORDER.map((subject, i) => [subject, i]));

export const CHAPTER_SEED = ALL_CHAPTERS
  .map((chapter, index) => ({ ...chapter, position: index }))
  .sort((a, b) => a.srt - b.srt || ORDER[a.subject] - ORDER[b.subject] || a.position - b.position);

export const subjectOfChapter = (key) => CHAPTER_SEED.find((chapter) => chapter.key === key)?.subject || "Other";
