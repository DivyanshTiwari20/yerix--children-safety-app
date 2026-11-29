# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

The root layout wraps all routes in `AppProvider`, which supplies shared app state to screens that use `useAppState`.

## Android testing and APK notes

The current `development` profile in `eas.json` creates an internal **development-client APK**, not a standalone APK. A development client needs Metro running to load the JavaScript bundle. After installing it, start Metro from `yerix` with `npx expo start --dev-client` and keep the phone and PC on the same Wi-Fi.

To build that development APK, run these from `yerix`:

```powershell
eas login
eas build --profile development --platform android
```

Foreground-service, Vosk model packaging, and full-screen emergency notification changes require a new development APK and reinstall; restarting Metro alone does not update the installed Android manifest or model assets. On Android 14+, enable YERIX's full-screen notification access in Special app access if the system has not granted it. While the phone is unlocked, Android may show a heads-up notification instead of forcing the app over the current screen.

For local phone testing, the configured API URL is `http://192.168.1.34:3000`. The server listens on port 3000; start it from `yerix-server` with `npx tsx src/index.ts`. If the PC's LAN IP changes, update `yerix/.env`, `yerix/eas.json`, and `yerix-server/.env` together. The PC and phone must be able to reach each other over the LAN.

## Google sign-in and first launch

The app opens with **Continue with Google**. After the first successful sign-in, users complete a short profile form (name and optional phone number); returning users go directly to the app. User IDs come from verified Supabase Auth sessions, not a shared development ID.

Configure these values in `yerix-server/.env` (copy from `.env.example`):

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (public Supabase key, kept on the server for auth token exchange)
- `SUPABASE_SERVICE_KEY` (server-only secret; never put this in the app)
- `AUTH_REDIRECT_URL=yerix://auth/callback`

In the Supabase Dashboard, enable Google under **Authentication → Providers → Google**. In Google Cloud, create a **Web application** OAuth client and enter its client ID and secret in the Supabase Google provider settings. Add the Supabase callback URL shown on that provider page to the Google OAuth client's authorized redirect URIs. Add `yerix://auth/callback` to Supabase **Authentication → URL Configuration → Redirect URLs**. Do not put the Google client secret in the app or any `EXPO_PUBLIC_*` variable.

Apply `yerix-server/schema.sql` to the Supabase project to create the app tables, enable row-level security, and grant server access. The API uses the server-only Supabase service role; never put that key in the app.

For Render, set the service root directory to `yerix-server`, build command to `npm ci --include=dev && npm run build`, start command to `npm start`, and health check path to `/health`. Configure `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and either `SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY` in Render's environment settings. Set `AUTH_REDIRECT_URL` to `yerix://auth/callback`; the Supabase redirect URL allowlist must also include this URI. Set `PUBLIC_BASE_URL` to the Render HTTPS service URL so emergency tracking links are reachable.

The production EAS profile creates an APK. After Render is deployed, set `EXPO_PUBLIC_API_URL` to the Render HTTPS service URL in the EAS `production` environment before building. Production builds now fail fast if this value is missing rather than using the local development address. For Twilio SMS/calls, configure `TWILIO_ACCOUNT_SID`, `TWILIO_FROM_NUMBER`, and either `TWILIO_AUTH_TOKEN` or both `TWILIO_API_KEY_SID` and `TWILIO_API_KEY_SECRET`; without them the server intentionally logs dry-run notifications and does not send SMS or calls. Never put the Supabase service key or Twilio secrets in the app or commit them. WhatsApp uses the saved Alert message and opens a draft for the user to send; it does not send automatically. Emergency alerts on this phone are local notifications, not remote push notifications. Do not use the app as an emergency service until the backend and notification paths have been configured and tested.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
