# StudyDate recording guide

## What changed

The app interface uses StudyDate branding. Extra provider copy and the old synthetic-demo footer link have been removed from the hosted app. Hosted sign-in still uses its existing provider and the hosted URL still identifies its hosting domain. The local version has no external login screen or provider branding in its page or bundled interface.

## Prepare before recording

1. Start the local server with `node server.mjs`. Open http://localhost:3000 in a normal and an incognito window.
2. Create two local accounts, such as Nicole and Alex.
3. In both accounts, save a visible profile with CS 343, Friendship only, Quiet focus, and the exact same two future one-hour time slots. Use half-hour increments. Save the profiles before switching windows.
4. Open Team workspace in account A. Create aligned, copy the invite code, and join from account B. This avoids showing the invite code in the recording.
5. Create two genuine demonstration tasks, such as 'Review booking flow' and 'Prepare user-test questions'. Assign one to each account. Add due dates.
6. Use a real meeting if you want to show historical process. If you log a new example entry solely to demonstrate the interface, describe it as an example entry.
7. Keep a text file ready with a short task result so you can paste it quickly. Close personal tabs and hide notifications.
8. Arrange the two browser windows side by side or prepare a quick switch between them. Keep the presentation in a separate tab. Rehearse once.

## Three-minute website segment inside a five-minute presentation

### 0:00–0:25 — Profile and matching

Show the profile. Point to course, goal, connection preference, study style, and availability. Click Save profile & find partners.

Say: 'The student creates a profile with a course, study goal, and available times. Matching requires a shared course, overlapping time, and compatible preferences. Study style helps rank the eligible partners.'

Point to the other account and its match explanation.

### 0:25–1:10 — Request and acceptance across accounts

From account A, select Plan a session, choose a shared time and DC Library, and send the request. Show the pending state. Switch to account B, open Sessions, refresh, and accept. Return to account A and refresh.

Say: 'The request appears in the other account. Only the receiver can accept. Both accounts then read the same confirmed session from shared storage. The backend reserves the hour and rejects overlapping bookings.'

Show the confirmed state. Do not describe acceptance if the interface did not actually reach it.

### 1:10–1:30 — Cancellation and persistence

Cancel the session, switch to the partner, and refresh. Show cancelled in both accounts. Refresh the browser page once to demonstrate persistence.

Say: 'Either participant can cancel. Cancellation releases the reserved time. The record survives a page refresh because it is stored in the database.'

### 1:30–2:05 — Shared task board

Open Team workspace in account A. Show task owners and due dates. Open a task, add a concrete evidence/result note, and move it to Done. Switch to account B, open the same workspace, and refresh.

Say: 'The team workspace is restricted to invited members. Tasks have an owner, due date, status, and evidence field. A change made by one member appears for the others.'

### 2:05–2:35 — Meeting records

Open Meetings. Show an actual meeting record or demonstrate creating a clearly described example. Select attendees and show decisions and next actions. Point out the two timestamps.

Say: 'Meeting entries capture attendees, decisions, and next actions. The reported meeting time is separate from the server timestamp recording when the entry was logged.'

A new example is evidence of functionality, not evidence of a sustained meeting cadence.

### 2:35–3:00 — Contributions and export

Open Activity & contributions. Point to the task update and its account/timestamp. Click Export records if useful, then return to the app.

Say: 'The activity feed records who changed a task or logged a meeting. We can export the shared record for review. Counts show recorded actions, so we do not interpret them as hours worked or contribution quality.'

## Fit the whole presentation into five minutes

- 0:00–0:25: problem, target audience, New Product category, reason for pivot.
- 0:25–0:50: product hypothesis and comparison with group chats.
- 0:50–3:50: the three-minute website segment above.
- 3:50–4:20: nineteen passing API checks, access restrictions, one bug caught and fixed.
- 4:20–4:40: AI use, actual contribution account, limits of the current evidence.
- 4:40–5:00: lessons and next validation experiment.

## Extra checks for the review, rather than squeezing them all into the video

- No shared time: select a different time in one account and show no match.
- Blocking: block the profile and show it disappears. Blocking also cancels active sessions with that account.
- Profile visibility: unpublish the partner profile and refresh discovery in the other account.
- Overlapping booking: request a second overlapping time and show it is unavailable or rejected.
- Attendance: Report session attended appears only after a confirmed session starts. Attendance remains self-reported.
- Team membership: a third account cannot read the workspace until it joins with the invite code.

For the hosted app, use two signed-in browser profiles and the same steps. Start recording after authentication if you do not want the provider's login page in the video.
