# Add a new NEET Pulse source PDF here

Place the next syllabus or test-plan PDF in this folder, then commit it to the repository. Keep the original file name and date in the commit so the source can be traced later.

The current app does not scan or parse PDFs automatically. For now, a new PDF must be reviewed and its confirmed syllabus or exam dates entered into `src/lib/chapterSeed.js` or `src/lib/examSchedule.js`. Once those changes are deployed, exam countdowns and “upcoming/past” labels update automatically each day using India time.

The website deployment guide PDF describes deployment steps; it does not contain the exam timetable. Adding that guide here will not change the test schedule.
