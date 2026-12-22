# Firebase setup

Do steps 1–5 once. After that, publishing a change is one command (step 6).

## 1. Create the project

1. Open <https://console.firebase.google.com> and sign in with the Google account you want to use in the app.
2. **Create a project**. Pick a name, for example `ten-strings`. The project ID shown under the name becomes your address: `https://<project-id>.web.app`.
3. Google Analytics is not needed; switch it off.
4. Stay on the free **Spark** plan.

## 2. Turn on Google sign-in

**Build → Authentication → Get started → Sign-in method → Google → Enable**, choose your support email, **Save**.

## 3. Create the database

**Build → Firestore Database → Create database**

- Edition: **Standard**
- Location: a European one, such as `eur3` or `europe-west3`. It cannot be changed later.
- Start in **production mode** (step 6 uploads the rules from `firestore.rules`).

`firestore.rules` lets only one account read and write its data, identified by its Firebase user ID. You don't have an ID until you first sign in, so the rules start with the placeholder `YOUR_UID`, which allows no one. Step 7 fills it in.

## 4. Connect the app

1. **Project settings** (gear icon) → **General** → **Your apps** → the web icon `</>`.
2. Give it a nickname and register. You can skip the "Firebase Hosting" checkbox.
3. Copy the `firebaseConfig` object into `src/lib/firebase-config.ts`, replacing `null`:

```ts
export const firebaseConfig: FirebaseOptions | null = {
	apiKey: '…',
	authDomain: '…',
	projectId: '…',
	appId: '…'
};
```

These values are not secrets. Access to your data is controlled by `firestore.rules`.

## 5. Sign in from the terminal

In the project folder:

```bash
npx firebase-tools login
```

```bash
npx firebase-tools use --add
```

Choose your project and give it the alias `default`.

## 6. Publish

```bash
npm run deploy
```

This runs the tests, builds the app and uploads it together with the database rules.

## 7. On your devices

- Open `https://<project-id>.web.app`, go to **Settings → Sign in with Google**.
- Allow your account to sync (once, after your first sign-in):
  1. In the Firebase console, open **Build → Authentication → Users** and copy the **User UID** of your account.
  2. In `firestore.rules`, replace `YOUR_UID` with it. The UID is a random ID, not personal data, so it is fine to commit.
  3. Upload the rules: `npx firebase-tools deploy --only firestore:rules`

  Until then, signing in works but nothing syncs.
- OnePlus: Chrome menu → **Add to Home screen** (or **Install app**).
- MacBook: in Chrome, use the install icon in the address bar; in Safari, **File → Add to Dock**.

## Check once on the real devices

- **Screen:** leave the Practice screen untouched for longer than your auto-lock time. **Settings** shows whether the screen lock is active.
- **Sound:** start the metronome and check the volume.
- **Sync:** tick something on one device and watch it appear on the other.
