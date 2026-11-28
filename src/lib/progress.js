import { SUBJECT_ORDER, topicId } from "@/lib/chapterSeed";

export function computeStats(chapters, progress) {
  const bySubject = {};
  const byChapter = {};
  let total = 0;
  let done = 0;
  let chaptersComplete = 0;

  for (const chapter of chapters) {
    let chapterDone = 0;
    chapter.topics.forEach((_, index) => {
      if (progress[topicId(chapter.key, index)]) chapterDone += 1;
    });
    const count = chapter.topics.length;
    total += count;
    done += chapterDone;
    if (chapterDone === count) chaptersComplete += 1;
    byChapter[chapter.key] = { done: chapterDone, total: count };

    if (!bySubject[chapter.subject]) bySubject[chapter.subject] = { done: 0, total: 0 };
    bySubject[chapter.subject].done += chapterDone;
    bySubject[chapter.subject].total += count;
  }

  const subjects = [...SUBJECT_ORDER, ...Object.keys(bySubject).filter((s) => !SUBJECT_ORDER.includes(s))]
    .filter((subject) => bySubject[subject]?.total)
    .map((subject) => ({
      subject,
      ...bySubject[subject],
      percent: Math.round((bySubject[subject].done / bySubject[subject].total) * 100),
    }));

  return {
    total,
    done,
    remaining: total - done,
    percent: total ? Math.round((done / total) * 100) : 0,
    chaptersComplete,
    chapterCount: chapters.length,
    subjects,
    byChapter,
  };
}

export const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);