# Make Claude the Main Student Portal

## Goal
Replace the current student homepage at `/` with Claude’s React portal, connect its real student workflows to the existing account and assignment services, and keep the original portal available as a fallback.

## Work
1. **Main page and fallback**
   - Render the Claude portal at `/` as the student’s primary experience.
   - Preserve `public/student.html` unchanged and available at `/student.html` as the fallback.
   - Keep `/claude-preview` as a disconnected, isolated comparison page; only the main portal receives live-service access.

2. **Real sign-in and account data**
   - Connect sign-up, username/phone sign-in, username availability, and password recovery to the existing student account service.
   - Establish the authenticated student session after sign-in; use it for profile, wallet, transactions, assignments, and live updates.
   - Apply the existing 30-day Remember Me rule, and remove local-only passwords/accounts as sources of truth.

3. **Assignments and wallet**
   - Connect assignment lists/details, current status, progress, cancellation, and wallet refunds to the existing database-backed student services.
   - Preserve the required academic-profile gate, mandatory description, optional existing attachment picker (10 MB limit), and current pricing rules.
   - The existing order service does not currently accept or persist the selected attachment, so wire that existing picker to a secure student-owned upload path and save its file reference with the assignment.
   - Keep wallet funding in its current clearly labelled demo mode. Do not enable Paystack or change payment prices.

4. **No fake activity**
   - Remove local storage and sample records as sources for real accounts, assignments, wallet balances, or specialists.
   - For Claude screens without an existing live data service, show truthful empty/unavailable states and leave the larger specialist, chat, ratings, and notification work for their approved sequential sprints.
   - Keep the existing student progress-bar implementation untouched; display progress from actual assignment data.

5. **Verification**
   - Verify the public homepage, sign-in/session, assignment and wallet reads, order submission, and cancellation/refund using a real student session.
   - Confirm `/student.html` still opens, `/claude-preview` remains isolated, and no fabricated names, balances, or assignments appear.

## Technical details
Reuse the existing Claude React screens and account/assignment services rather than rebuilding the portal. The main entry will render Claude without the preview-only network/storage block; the separate preview keeps that block. Any required attachment-storage permissions will be checked and implemented narrowly for the signed-in student, without exposing other students’ files.

## Not included
Live Paystack activation, the future specialist/chat/ratings sprint, broader admin changes, redesigning Claude’s visual style, or modifying the legacy student progress bar.
