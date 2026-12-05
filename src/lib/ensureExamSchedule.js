import { localClient } from "@/api/localClient";
import { REVISION_EXAMS } from "@/lib/revisionSchedule";

const SOURCE_PDF = "PROJECT 21 - Sheet1.pdf";
const SOURCE_PDF_URL = "https://media.base44.com/files/public/6af36de9bcf5a57169697dbc/b26318f94bf408c75e2799cbb660263d_PROJECT_21_-_Sheet1.pdf";

let seedInFlight;

function recordFromExam(exam) {
  return {
    schedule_id: exam.id,
    date: exam.date,
    subject: exam.subject,
    chapters: exam.lessons,
    scope: exam.scope,
    note: exam.note || "",
    timezone: "Asia/Kolkata",
    source_pdf_name: SOURCE_PDF,
    source_pdf_url: SOURCE_PDF_URL,
  };
}

export function ensureExamSchedule() {
  if (!seedInFlight) {
    seedInFlight = (async () => {
      const { items = [] } = await localClient.entities.ExamSchedule.list({ limit: 5000 });
      const existing = new Map(items.map((row) => [row.schedule_id, row]));
      const create = [];
      const update = [];
      for (const exam of REVISION_EXAMS) {
        const row = recordFromExam(exam);
        const found = existing.get(row.schedule_id);
        if (!found) create.push(row);
        else if (JSON.stringify({ ...found, id: undefined, created_by_id: undefined, created_date: undefined, updated_date: undefined, is_sample: undefined }) !== JSON.stringify(row)) {
          update.push({ id: found.id, ...row });
        }
      }
      if (create.length) await localClient.entities.ExamSchedule.bulkCreate(create);
      for (const row of update) {
        const { id, ...values } = row;
        await localClient.entities.ExamSchedule.update(id, values);
      }
      const refreshed = await localClient.entities.ExamSchedule.list({ limit: 5000 });
      if (refreshed.items?.length) return refreshed.items;
      return REVISION_EXAMS.map((exam) => ({ ...recordFromExam(exam), is_seed_fallback: true }));
    })().finally(() => { seedInFlight = undefined; });
  }
  return seedInFlight;
}

