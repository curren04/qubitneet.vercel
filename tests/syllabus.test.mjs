import assert from "node:assert/strict";
import test from "node:test";
import { ALL_CHAPTERS } from "../src/lib/syllabus.js";

test("the full Base44 NEET checklist stays complete", () => {
  assert.equal(ALL_CHAPTERS.length, 87);
  assert.equal(ALL_CHAPTERS.reduce((sum, chapter) => sum + chapter.topics.length, 0), 1561);
  assert.deepEqual(
    Object.fromEntries(["Physics", "Chemistry", "Botany", "Zoology"].map((subject) => [subject, ALL_CHAPTERS.filter((chapter) => chapter.subject === subject).reduce((sum, chapter) => sum + chapter.topics.length, 0)])),
    { Physics: 511, Chemistry: 380, Botany: 342, Zoology: 328 },
  );
  assert.equal(new Set(ALL_CHAPTERS.map((chapter) => chapter.key)).size, 87);
  for (const chapter of ALL_CHAPTERS) {
    assert.ok(chapter.topics.length > 0, chapter.key);
    assert.equal(new Set(chapter.topics).size, chapter.topics.length, chapter.key);
  }
});
