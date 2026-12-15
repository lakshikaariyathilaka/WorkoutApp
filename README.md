# Workout App (Group 7)

A mobile app for logging workouts: create a workout, add movements (type, weight, sets, reps), and edit them later.

- `WorkoutApp/frontend`: Expo (SDK 58) + Expo Router app written in TypeScript
- `WorkoutApp/backend`: Express + Prisma API backed by PostgreSQL (run in Docker)

## Assessment criteria: where to find them

Same order as the table in section 5 of our group report. Every link opens the file at the lines that implement the criterion.

-1- Application runs without errors Shown live in the demo. How to run it: [Backend setup](#backend-setup), [Frontend setup](#frontend-setup)

-2- FlatList or ScrollView [Home: `ScrollView` listing workouts](WorkoutApp/frontend/src/app/%28tabs%29/home/index.tsx#L59-100)

-3- Images inside the application [`AppLogo` component loads `logo.png` into `<Image>`](WorkoutApp/frontend/src/components/app-logo.tsx#L5-27) · [used on Home](WorkoutApp/frontend/src/app/%28tabs%29/home/index.tsx#L72-77) · [used on Login](WorkoutApp/frontend/src/app/%28auth%29/login.tsx#L50) · [image assets folder](WorkoutApp/frontend/assets/images)

-4- At least four custom components [`components/` folder](WorkoutApp/frontend/src/components)

-5- StyleSheet or NativeWind `StyleSheet.create()` in every screen/component [Home](WorkoutApp/frontend/src/app/%28tabs%29/home/index.tsx#L141) |

-6- Centralized styles [`theme/colors.ts`: all app colors, light + dark](WorkoutApp/frontend/src/theme/colors.ts#L1-60)

-7- Themes [Theme provider + `toggleTheme`](WorkoutApp/frontend/src/context/theme-context.tsx#L28-56)

-8- Platform incompatibilities managed [Date picker differs per iOS / Android / web](WorkoutApp/frontend/src/components/date-field.tsx#L34-110)

-9- Events handled with event handlers [`handleLogin`](WorkoutApp/frontend/src/app/%28auth%29/login.tsx#L22-41) wired to [`onChangeText` / `onPress`](WorkoutApp/frontend/src/app/%28auth%29/login.tsx#L57-80)

-10- Expo route-based navigation [`src/app/` (file-based routes)](WorkoutApp/frontend/src/app)

-11- Route parameters [Home sends `workoutId`, `name`, `date`](WorkoutApp/frontend/src/app/%28tabs%29/home/index.tsx#L89-98) → [Edit workout reads them with `useLocalSearchParams`](WorkoutApp/frontend/src/app/%28tabs%29/home/edit-workout.tsx#L37-41) · [Edit workout sends movement params](WorkoutApp/frontend/src/app/%28tabs%29/home/edit-workout.tsx#L86-98) → [Edit movement reads them](WorkoutApp/frontend/src/app/%28tabs%29/home/edit-movement.tsx#L37) |

-12- App-wide state management [Providers wrap the whole app](WorkoutApp/frontend/src/app/_layout.tsx#L17-24) · [`ThemeContext`](WorkoutApp/frontend/src/context/theme-context.tsx#L24-65)

-13- HTTP GET requests Frontend: [`getWorkouts` / `getWorkoutById`](WorkoutApp/frontend/src/services/api.ts#L101-113) · [`getMovementTypes`](WorkoutApp/frontend/src/services/api.ts#L201-205) — Backend: [`GET /api/workouts`](WorkoutApp/backend/src/routes/workouts.ts#L196) · [`GET /movement-types`](WorkoutApp/backend/src/routes/workouts.ts#L138) |

-14- HTTP POST, PUT or DELETE requests Frontend: [create / update / delete workouts and movements](WorkoutApp/frontend/src/services/api.ts#L115-218) — Backend: [POST](WorkoutApp/backend/src/routes/workouts.ts#L223) · [PUT](WorkoutApp/backend/src/routes/workouts.ts#L304) · [DELETE](WorkoutApp/backend/src/routes/workouts.ts#L384) · [POST movement](WorkoutApp/backend/src/routes/workouts.ts#L435) · [PUT movement](WorkoutApp/backend/src/routes/workouts.ts#L494) · [DELETE movement](WorkoutApp/backend/src/routes/workouts.ts#L563) |

-15- Authentication and login [Login screen handler](WorkoutApp/frontend/src/app/%28auth%29/login.tsx#L22-41) · [Register + password validation](WorkoutApp/frontend/src/app/%28auth%29/register.tsx#L24-46)

-16- Good architectural principles [Project structure overview](#project-structure)

-17- Prepared for publishing [`app.json`: icon, app ID, version, splash screen](WorkoutApp/frontend/app.json#L1-38) · [`eas.json` build profiles](WorkoutApp/frontend/eas.json) · [How the APK is built](#building-an-android-apk) |

-18- Adaptive and responsive UI [`SafeAreaView` + `KeyboardAvoidingView` on Login](WorkoutApp/frontend/src/app/%28auth%29/login.tsx#L43-50) · [Safe area insets on Account](WorkoutApp/frontend/src/app/%28tabs%29/account.tsx#L12-30) · system light/dark follow in [theme provider](WorkoutApp/frontend/src/context/theme-context.tsx#L28-41) |

-19- Native device features [`biometrics.ts`: Face ID / fingerprint via `expo-local-authentication`](WorkoutApp/frontend/src/services/biometrics.ts) · [Biometric unlock on app start](WorkoutApp/frontend/src/app/index.tsx#L35-73) · [Toggle in Settings](WorkoutApp/frontend/src/app/%28tabs%29/settings.tsx#L112-130)

-20- Secure package conventions [`.env` ignored in root `.gitignore`](.gitignore#L3) · [and in backend `.gitignore`](WorkoutApp/backend/.gitignore#L4-7) · [`.env.example` committed instead](WorkoutApp/backend/.env.example) · [`package.json`](WorkoutApp/frontend/package.json) + [`package-lock.json`](WorkoutApp/frontend/package-lock.json) · [tokens in SecureStore](WorkoutApp/frontend/src/services/auth.ts#L36-58) |

-21- Localization [English texts](WorkoutApp/frontend/src/i18n/en.ts) · [Finnish texts](WorkoutApp/frontend/src/i18n/fi.ts) · [`LanguageProvider` (saves choice, defaults to device language)](WorkoutApp/frontend/src/context/language-context.tsx#L61-110) · [Language dropdown in Settings](WorkoutApp/frontend/src/app/%28tabs%29/settings.tsx#L81-88) 


## Requirements

- Node.js 20+
- Docker (for the database)
- Expo Go on your phone, or an Android/iOS simulator

## Users and login

Users, passwords and login are handled by the shared **auth API**: https://fip-86-50-230-178.kaj.poutavm.fi/docs (see the Student Guide there).

- Every request to the auth API needs the **project key** (`pk_...`). It goes in both `backend/.env` (`AUTH_PROJECT_KEY`) and `frontend/.env` (`EXPO_PUBLIC_PROJECT_KEY`).

## Already had the project? Do this after pulling `dev`

Pulling updates all the code, but a few things on your own computer are not in Git and must be done by hand. Do these steps once, in order.

**0. Before pulling:** commit or stash your own unfinished changes (`git stash -u`), otherwise Git may refuse the pull. Then run `git pull` on `dev`.

**1. Fix your `backend/.env`.** This file is not in Git, so pulling never changes it. Open `WorkoutApp/backend/.env` and make sure it matches `WorkoutApp/backend/.env.example`:

- [ ] `AUTH_PROJECT_KEY` has the team's project key. **Without it the backend will not start** ("AUTH_PROJECT_KEY is missing from the environment").
- [ ] `AUTH_API_URL` is `https://fip-86-50-230-178.kaj.poutavm.fi`.
- [ ] `DATABASE_URL` is `postgresql://user:password@localhost:5434/workout-app` and `PORT` is `3000`.
- [ ] Delete the `JWT_SECRET` and `DEV_USER_ID` lines. They are no longer used.

**2. Create `frontend/.env`:** copy `WorkoutApp/frontend/.env.example` to `WorkoutApp/frontend/.env` and put the project key in `EXPO_PUBLIC_PROJECT_KEY`.

**3. Reinstall dependencies and update the database:**

```bash
cd WorkoutApp/backend
npm install                 # also regenerates the Prisma client
docker compose up -d
npx prisma migrate deploy   # removes email/password columns from the User table
cd ../frontend
npm install
```

**4. Start both parts** (two terminals; see the setup sections below):

- `WorkoutApp/backend`: `npm run dev`, then check that http://localhost:3000/api/health shows `"status":"ok"`
- `WorkoutApp/frontend`: `npm start` (restart it if it was running, so it reads the new `.env`)

**5. Sign up again in the app.** Old accounts were stored in our own database and don't exist in the auth API, so workouts created with them will not show up. That is expected.

**If login/register fails on your phone:** the phone and computer must be on the same network, and Windows Firewall must allow Node.js on port 3000. Test by opening `http://<your computer's IP>:3000/api/health` in the phone's browser. On web (`w` in Expo) it uses `localhost` and needs no extra setup. If login itself fails with an error about the server, check the project key in both `.env` files.

## Backend setup

```bash
cd WorkoutApp/backend
./setup.sh        # installs packages, creates .env, starts Postgres, runs migrations
# now put the project key in AUTH_PROJECT_KEY in .env
npm run dev       # starts the API on http://localhost:3000
```

All `/api/workouts` routes require the `Authorization: Bearer <accessToken>` header from the auth API's login/signup. The backend checks the token with the auth API's `GET /v1/users/me`. Each user only sees their own workouts.

Useful scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the API and restart on changes |
| `npm run db:migrate` | Create/apply a migration after editing `prisma/schema/*.prisma` |
| `npm run typecheck` | Type-check the backend |

## Frontend setup

```bash
cd WorkoutApp/frontend
npm install
cp .env.example .env   # then put the project key in EXPO_PUBLIC_PROJECT_KEY
npm start
```

Scan the QR code with Expo Go. The app automatically calls the backend on port 3000 of the computer running `npm start`, so the phone and computer must be on the same network. To use a different backend, add this to `frontend/.env`:

```
EXPO_PUBLIC_API_URL=http://<host>:3000/api
```

Run `npm run lint` and `npx tsc --noEmit` before pushing.

## Building an Android APK

The app icon, splash screen, app ID (`com.group7.workoutapp`) and version are configured in `frontend/app.json`, and build profiles are in `frontend/eas.json`.

A standalone APK has no Expo dev server, so it needs to know where the backend is. The `preview` profile uses `http://10.0.2.2:3000/api`, which is your computer as seen from the **Android emulator**. To install the APK on a **real phone**, change `EXPO_PUBLIC_API_URL` in `eas.json` to `http://<your computer's IP>:3000/api` first. Plain `http://` is allowed for Android builds in `app.json` (`usesCleartextTraffic`) because the backend runs without HTTPS.

The build also needs the project key. `frontend/.env` is not uploaded to EAS, so add `EXPO_PUBLIC_PROJECT_KEY` to the `env` of the build profile in `eas.json` on your own computer (don't commit it), or set it as an EAS environment variable.

**With EAS (cloud build, needs a free Expo account):**

```bash
cd WorkoutApp/frontend
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

When the build finishes, open the link it prints, download the `.apk`, and drag it onto the emulator (or open it on the phone) to install. Keep the backend running (`npm run dev`) while using the app.

**Locally (needs Android Studio / the Android SDK and Java):**

```bash
cd WorkoutApp/frontend
echo EXPO_PUBLIC_API_URL=http://10.0.2.2:3000/api >> .env
npx expo run:android --variant release
```

This generates the `android/` folder (ignored by Git), builds a release APK and installs it on the running emulator.

**Remove the `EXPO_PUBLIC_API_URL` line from `frontend/.env` again afterwards** (keep the project key). Expo also reads it during normal development, so with it in place Expo Go on a real phone would try to reach `10.0.2.2` and fail to load workouts.

## Project structure

```
WorkoutApp/
  backend/
    prisma/schema/      Database models (one file per model)
    prisma/migrations/  SQL migrations
    src/routes/         workouts.ts
    src/middleware/     requireAuth (checks the login token)
    src/lib/            Prisma client, auth-api.ts (asks the auth API who the user is)
  frontend/
    src/app/            Screens (file-based routing)
      (auth)/           Login and register
      (tabs)/home/      Workout list, new/edit workout, new/edit movement
      (tabs)/           Account (log out) and Settings tabs
    src/components/     Reusable UI components
    src/services/       api.ts (backend calls), auth.ts (login/signup/refresh with the auth API + token storage), config.ts (API URLs, project key)
    src/theme/          colors.ts (all app colors, light + dark), form-styles.ts (shared form layout)
    src/utils/          Shared helpers (dates, movement validation, alerts)
```
