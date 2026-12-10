# Beyond the Words — PRISM Reading Lab

A Netlify + Neon lesson platform for B2+ macro-level IELTS reading training. This is the deployable source package, not a live hosted site.

## Deploy (GitHub → Netlify → Neon)
1. Unzip the archive. Create a **private** GitHub repository and upload the contents of the extracted folder (not a nested folder). `package.json`, `netlify.toml`, `public/` and `netlify/` must be in the repository root.
2. In Neon, create a new project or choose a dedicated database for this lesson. Copy its pooled PostgreSQL connection string. Do not put it in GitHub or share it in chat.
3. In Netlify, import the repository. The included `netlify.toml` specifies the publish directory and serverless functions. Netlify installs the `pg` dependency during its build.
4. In the Netlify site's environment variables, add `DATABASE_URL` (Neon connection string) and `TEACHER_PASSWORD` (a strong, private password of at least 12 characters). Both must be available to Functions. Deploy again after setting them. The API creates its own `prism_` tables on first use; no manual SQL is needed. Do not use the student code as the teacher password.
5. Open the HTTPS Netlify URL. Sign in as teacher with the configured password. In a private/incognito window, register a test student with a full name and a four-character code (first two name letters + two digits). Approve the student in the teacher dashboard. Complete a paragraph, check the submission, raise a hand, sign out, then sign in and verify saved progress. Test the final assessment, teacher view switch, timer extension, and CSV export before inviting the class.

**Do not use drag-and-drop static-only hosting** for the full platform: it requires the Netlify function and database connection. Keep the database credential and teacher password out of the front-end source.

## Version 1.0.1 — registration requests
A prominent orange Registration requests tab at the top of the teacher dashboard opens a dedicated approval panel. The pending counter refreshes with the dashboard polling; the Awaiting approval statistics card also opens the panel. Existing database tables and environment variables are unchanged. To upgrade an existing GitHub deployment, replace `public/app.js`, `public/style.css`, and `public/index.html` with the updated versions and redeploy.

## Learning content
- 5 guided modules including 13 organisational-pattern mini tasks and additional cohesion, main-idea, purpose and tone tasks.
- 12 original passages, all 12 patterns represented, 48 MCQs with evidence-based feedback, fixed five-layer PRISM visual palette, separate accent for each activity. Practice order deliberately differs from pattern-reference order.
- 12 post-reading interactive tasks: matching, ordering, topic/treatment, evidence selection, multi-selection. Question answers use paraphrasing rather than distinctive copied phrases.
- One eight-paragraph coherent assessment: eight matching headings, eight patterns, eight purposes and one overall stance. 25 marks. 
- 10-minute suggested paragraph timing; teacher can extend or pause individual practice timers. Practice time expiry warns without locking students out. Final timer defaults to 45 minutes; server enforces cutoff and incomplete answers at expiry score zero. If a learner closes the browser, the final timer keeps running; the result is committed when they return and submit or attempt another final answer.
- Separate teacher and student access, approval, first-attempt scoring, live dashboard polling every eight seconds, ranking (70% attempted-answer accuracy + 30% activity completion; speed excluded), raised hands, printable report/PDF via browser, Excel-compatible CSV. The teacher preview is separate from student records. Students see first names on leaderboard.
- Server-confirmed answers persist in Neon. Unconfirmed operations are queued on the device and retried. On shared devices, students should log out only once all changes are confirmed. Draft choices and last visited activity/question are recorded. Short access codes are convenient but low entropy, so use this only for supervised low-stakes educational activity; do not store sensitive information. Teacher authentication uses a private password, hashed session tokens and rate limiting. The client is not a secure examination environment: answer keys are present in JavaScript for instant feedback, so technical users could inspect them. No external AI service is used.

## Checks performed
`npm test` runs the dependency-free content and server-logic checks using a stub database driver: answer counts, textual evidence, score calculations, post-reading tasks, duplicate-submission protection, deadline logic and 100% completion. A browser walkthrough with a mock API verified signup, approval, login, practice submission, feedback, raised-hand workflow and switching teacher/student views. Real Neon connectivity, Netlify dependency installation, HTTPS cookies, simultaneous classroom load and production persistence **must still be tested after deployment**. The build environment did not permit installing npm packages from the registry, so there is no package lock or local dependency install. No live deployment has been made.
