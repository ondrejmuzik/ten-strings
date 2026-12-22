import type { FirebaseOptions } from 'firebase/app';

/**
 * The web app config from the Firebase console (see SETUP.md).
 * These values identify the project and are not secrets; firestore.rules protects the data.
 * With null instead, progress is saved on the device only.
 */
export const firebaseConfig: FirebaseOptions | null = {
	apiKey: 'AIzaSyCn5h8OFujccEJS5mvu0p7K4aP02J-6_lA',
	authDomain: 'ten-strings.firebaseapp.com',
	projectId: 'ten-strings',
	storageBucket: 'ten-strings.firebasestorage.app',
	messagingSenderId: '847598182553',
	appId: '1:847598182553:web:03e181c0e09f79f2edd808'
};
