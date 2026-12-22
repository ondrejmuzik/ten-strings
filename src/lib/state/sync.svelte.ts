import { firebaseConfig } from '../firebase-config.ts';
import { newer, type Entries } from './merge.ts';
import { store } from './store.svelte.ts';

export const sync = $state({
	configured: firebaseConfig !== null,
	email: null as string | null,
	error: null as string | null
});

let actions: { signIn: () => Promise<void>; signOut: () => Promise<void> } | undefined;

export async function initSync() {
	if (!firebaseConfig || actions) return;
	// Loaded on demand so that the app starts without waiting for Firebase.
	const [{ initializeApp }, auth, db] = await Promise.all([
		import('firebase/app'),
		import('firebase/auth'),
		import('firebase/firestore')
	]);
	const app = initializeApp(firebaseConfig);
	const session = auth.getAuth(app);
	const firestore = db.getFirestore(app);
	const provider = new auth.GoogleAuthProvider();

	actions = {
		async signIn() {
			sync.error = null;
			try {
				await auth.signInWithPopup(session, provider);
			} catch (error) {
				sync.error = `Sign-in failed: ${(error as Error).message}`;
			}
		},
		signOut: () => auth.signOut(session)
	};

	let stop: (() => void) | undefined;

	auth.onAuthStateChanged(session, (user) => {
		stop?.();
		store.subscribe(undefined);
		sync.email = user?.email ?? null;
		if (!user) return;

		const ref = db.doc(firestore, 'users', user.uid);
		const fail = (error: Error) => {
			sync.error = error.message.includes('permission')
				? 'This Google account is not allowed to sync.'
				: `Sync failed: ${error.message}`;
		};
		const push = (entries: Entries) => {
			if (Object.keys(entries).length) db.setDoc(ref, { entries }, { merge: true }).catch(fail);
		};

		stop = db.onSnapshot(
			ref,
			(snapshot) => {
				const remote: Entries = snapshot.data()?.entries ?? {};
				sync.error = null;
				store.receive(remote);
				// Sends whatever changed here while signed out or before a reload.
				push(newer(store.entries, remote));
			},
			fail
		);
		store.subscribe(push);
	});
}

export const signIn = () => actions?.signIn();
export const signOut = () => actions?.signOut();
