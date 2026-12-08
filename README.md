# StudyDate local recording package

## Start on your Mac

Install Node.js 24 if you do not already have it. No npm install is required: the browser application is already bundled.

1. Extract StudyDate_Local.zip.
2. Open Terminal and type `cd ` with a trailing space. Drag the extracted StudyDate_Local folder into Terminal, then press Return.
3. Run `node server.mjs`.
4. Open http://localhost:3000.
5. Leave Terminal open during the recording. Press Control+C to stop afterward.

The server listens only on your computer. Local SQLite data is stored in `.data/studydate.sqlite` and survives restarts. Do not expose this local sign-in on the public internet: it is an account selector for local use, not production authentication.

## Two accounts

Open one normal browser window and one incognito window. Create account Nicole in the normal window, and account Alex in incognito. Both sessions share the local database while retaining different account cookies. You may use different names. No external sign-in is required.

Publish a profile for both accounts using the same course and identical future date/time. Make both Friendship only and Quiet focus. Add two time slots if you want to show multiple sessions. Availability is displayed in the device timezone and must begin on an hour or half hour. Sessions last one hour.

## Team workspace

Create aligned in the first account. Copy its invite code and join from the second account. Make real demonstration tasks with owners and due dates. During a recording, an interaction demonstrates software functionality; it does not establish that a historical meeting or real study session happened.

## Recording

Read Recording_Guide.md for the shot order and narration. Log in before recording so you can start at the profile page. Keep both windows ready. Use the Refresh button immediately after switching accounts rather than waiting for polling.

## Files

server.mjs: loopback HTTP server and local account sessions.
runtime.mjs: persistent SQLite adapter and local request identity.
route.mjs: the shared app's actual API handlers compiled for local use.
app.js and style.css: bundled interface.
migrations/: the shared data schema, applied locally once.

The local and hosted databases are separate. Local recordings do not create data in the hosted app.
