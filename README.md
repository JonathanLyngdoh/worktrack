# NEAU WorkTrack

**Student Work Hours Management System** for North East Adventist University (NEAU).

NEAU WorkTrack is a React, TypeScript and Vite single-page application backed by Firebase Authentication and Cloud Firestore. It is designed for the Firebase Spark (free) plan and Firebase Hosting. It uses no Cloud Functions, Cloud Storage, paid APIs, image hosting, or billing-dependent backend services.

## Features

- Email/password sign-in with role-based student and administrator routes.
- Student GPS-validated check-in and check-out, live elapsed time, monthly totals and attendance history.
- Administrator student profile management, attendance review, corrections and immutable audit logs.
- Monthly individual printable timesheets and all-student summaries.
- Installable PWA shell. Attendance actions require an internet connection and attendance data is never cached by the service worker.

## Technology stack

- **React 18** and **TypeScript**
- **Vite 5** build tooling
- **Tailwind CSS** with custom application styles
- **Firebase Authentication** (Email/Password)
- **Cloud Firestore** (client SDK)
- **Firebase Hosting** for static deployment
- **lucide-react** icons
- Web APIs: Geolocation, Service Worker, Print

## Project architecture

The application is a client-rendered SPA. Vite serves `index.html`, and all routes are rewritten to the app shell by Firebase Hosting.

Key files:

```text
index.html                 App shell and Vite entry point
src/main.tsx               React bootstrap and service-worker registration
src/App.tsx                Authentication, routing, student/admin screens and Firebase actions
src/firebase.ts            Firebase client initialization from VITE_* environment variables
src/types.ts               Profile, Attendance, Geo and Settings types
src/utils.ts               Timezone, date, duration and Haversine helpers
src/styles.css             Application and print styles
firestore.rules            Firestore Security Rules
firestore.indexes.json     Required composite indexes
firebase.json              Firebase Hosting configuration
public/                    PWA manifest, service worker and icon
```

Firestore collections:

- `users/{uid}` — user profile linked by Firebase Authentication UID, including `role` (`student` or `admin`) and `active`.
- `attendance/{id}` — check-in/check-out sessions, timestamps, duration, status and optional GPS data.
- `settings/general` — institution name, campus coordinates, radius, accuracy limit and location restriction switch.
- `auditLogs/{id}` — immutable administrator correction audit entries.

Role checks read the `users/{uid}` document. Administrators may read and manage all student profiles and attendance. Students may read only their own profile and attendance. Timestamps are written with Firestore `serverTimestamp()` transforms, and displayed dates use `Asia/Kolkata`.

## Firebase setup

1. Create a Firebase project and keep it on the **Spark** plan. Do not attach billing.
2. In Firebase Authentication, enable the **Email/Password** provider.
3. Create a Cloud Firestore database. This application uses the default database.
4. Copy `.env.example` to `.env` and set the Firebase web app values from **Project settings → Your apps**:

   ```env
   VITE_FIREBASE_API_KEY=your-firebase-web-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_APP_ID=your-firebase-app-id
   ```

   These are Firebase web client configuration values, not server credentials. Do not put service-account keys in this app.

5. Deploy the Firestore rules and indexes using the Firebase CLI:

   ```sh
   firebase use --add
   firebase deploy --only firestore:rules,firestore:indexes
   ```

   `.firebaserc` is intentionally excluded from Git because it contains a developer's local Firebase project association. Running `firebase use --add` creates it locally.

6. Build and deploy Hosting:

   ```sh
   npm run build
   firebase deploy --only hosting
   ```

   `firebase.json` serves the `dist` directory and rewrites app routes to `index.html`. It also declares a Hosting target named `neau-worktrack`. If you are deploying to a single default Hosting site, either configure that target with `firebase target:apply hosting neau-worktrack YOUR_SITE_ID` or remove the `"target"` field from `firebase.json`. Do not deploy to a shared project until you have confirmed which Hosting site will receive the build.

## Required environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web API key | `your-firebase-web-api-key` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Authentication domain | `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | `your-project-id` |
| `VITE_FIREBASE_APP_ID` | Firebase web app ID | `your-firebase-app-id` |

Only variables prefixed with `VITE_` are exposed to the browser. Never place service-account private keys, Admin SDK credentials or other server secrets in frontend environment variables.

## Install and run locally

```sh
npm install
npm run dev
```

The development server listens on `0.0.0.0` by default. Geolocation requires a secure context: use `localhost` or HTTPS.

## Production build

```sh
npm run build
npm run preview
```

`npm run build` runs TypeScript project compilation followed by the Vite production build. Output is written to `dist/`.

## Firestore setup and security rules

Enable Cloud Firestore and deploy `firestore.rules` before using the application. The rules:

- Require authentication for all reads and writes.
- Bind student profile reads and attendance access to the authenticated UID.
- Allow administrator operations only when the caller's `users/{uid}` document has `role == "admin"`.
- Require server timestamps for attendance creation and completion.
- Validate check-out duration against Firestore request time.
- Prevent deletion of attendance and audit records.
- Allow audit-log creation only by administrators with a non-empty reason.

Review the rules and test them in the Firebase Rules Playground or Emulator Suite before any production deployment. Firestore rules are the primary data-access control for this application; never deploy permissive rules.

### Firebase API keys and rules

The Firebase web API key is a public client identifier, not a service-account secret. However, you should still restrict it in Google Cloud Console (for example, HTTP referrer restrictions limited to your Hosting domains and `localhost` during development), keep Authentication providers limited to what you use, and protect Firestore with the supplied rules. Do not enable anonymous access unless you intentionally support it. Never commit service-account JSON files, Admin SDK private keys or OAuth refresh tokens.

## Initial administrator provisioning

Create the first administrator through the Firebase Console because the rules deny self-assigned admin roles:

1. Authentication → Users → Add user; create the administrator email and password.
2. Copy the resulting Authentication UID.
3. Firestore → create a `users` document whose document ID is that UID, with fields such as:

   ```json
   {
     "uid": "AUTH_UID",
     "fullName": "Administrator Name",
     "studentId": "STAFF-001",
     "email": "admin@example.edu",
     "department": "Administration",
     "role": "admin",
     "active": true
   }
   ```

The app reads this profile on sign-in. The `admin()` Firestore rule checks this document for every protected administrative operation. Provision additional administrators through the Firebase Console. The in-app profile workflow creates student-role profiles only; do not grant admin roles to student accounts.

## Student account and profile workflow

Authentication account creation is deliberately separate from profile creation:

1. In Firebase Console → Authentication → Users, add a user with Email/Password and share the initial password through the university's normal secure process.
2. Copy that user's UID.
3. Sign in to NEAU WorkTrack as an administrator → Students → Add student profile.
4. Enter the UID, full name, student ID, email and department. The profile is linked to the auth account by UID.

Student deactivation preserves attendance history and blocks new sessions in both the app and the Firestore rules.

## GPS geofencing configuration

Sign in as an administrator and open **Settings**. Set:

- Institution name
- Latitude and longitude in decimal degrees
- Permitted radius in metres (default `150`)
- Maximum accepted GPS accuracy in metres (default `100`)
- Whether location restriction is enabled for check-in and check-out

Check-in and check-out require a secure browser context (`localhost` or HTTPS) and user permission. The browser calculates the Haversine distance to the configured campus point. Location is requested only for those actions. Submitted coordinates and reported accuracy are stored with each attendance action.

## Monthly reports and printing

Admin → Reports supports month, department and individual student filters. Choose **Summary** for the all-student aggregate or select an individual and choose **Individual** for the daily timesheet. **Print / Save PDF** opens the browser print dialog; choose "Save as PDF." No PDF is uploaded or stored. The print stylesheet formats the report for A4 portrait and shows the university name and NEAU WorkTrack heading.

## Known limitations and security considerations

- Deploy `firestore.rules` before using the app. Rules require authentication, bind student reads/writes to their UID, and restrict admin-only data to a profile with `role: admin`.
- Firestore rules do not provide privileged server execution. Client-side administrator actions and audit-log creation are not as tamper-resistant as a trusted server implementation. This is unavoidable under the Spark-only / no-Functions constraint.
- Browser geolocation and Haversine validation are client-side. Submitted coordinates and accuracy are saved, but Firestore cannot authenticate physical location or independently calculate the geofence. This is a practical deterrent, not tamper-proof location verification.
- Rules enforce server timestamps and validate student check-out duration against request time. They cannot prevent every business-logic race, detect a student forgetting to check out in real time, or safely schedule automatic incomplete-session flags without trusted scheduled backend code. Administrators can identify active sessions and correct or mark them through attendance management.
- Offline attendance is not queued. The service worker caches only the app shell and static assets, never Firestore attendance data.
- This app has no public student registration. Provision accounts in Firebase Console.
- Client-side Firebase configuration is visible in the built application. Keep API key restrictions and Firestore rules current. Do not place secrets in the frontend.
- This repository contains no real student, staff or attendance data, no environment files, no service-account credentials and no `.firebaserc` project association.

## Emulator use

For local development, Firebase Emulator Suite can be used with a local Firebase project setup. Do not point production users to emulators. This repository does not include Functions and does not require the Functions emulator. The Firebase client can be extended with `connectAuthEmulator` and `connectFirestoreEmulator` when developing against local emulators.

## Validation

Run `npm run build` to type-check and produce the production bundle. Firestore rules should also be checked with the Firebase Rules Playground or Emulator Suite before production deployment.

## Screenshots

No screenshots are included in this repository.
