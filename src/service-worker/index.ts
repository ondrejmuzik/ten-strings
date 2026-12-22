/** Keeps a copy of the app on the device so it opens without a connection. */
import { version } from '$app/env';
import { assets, immutable } from '$app/manifest';
import { self } from '$app/service-worker';

const CACHE = `strum-${version}`;
const SHELL = '/';
const FILES = [...immutable, ...assets].map(({ path }) => `/${path.replace(/^\//, '')}`);

self.addEventListener('install', (event) => {
	event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([SHELL, ...FILES])));
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
	);
});

self.addEventListener('fetch', (event) => {
	const { request } = event;
	const url = new URL(request.url);
	// Sign-in and sync requests go straight to the network.
	if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__/')) return;

	event.respondWith(
		(async () => {
			const cache = await caches.open(CACHE);
			if (request.mode === 'navigate') {
				// Newest version when online, the saved copy otherwise.
				return fetch(request).catch(async () => (await cache.match(SHELL)) ?? Response.error());
			}
			return (await cache.match(url.pathname)) ?? fetch(request);
		})()
	);
});
