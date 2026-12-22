# Ten Strings

Guitar and ukulele practice: the two 12-week plans with progress, chord diagrams, a metronome, and a screen that stays on. Built with SvelteKit as a static app; Firebase for hosting, sign-in and sync.

```bash
npm run dev      # local development
npm test         # unit tests
npm run check    # type check
npm run deploy   # test, build and publish (see SETUP.md first)
```

## Where things are

- `src/lib/data/` – plans, songs and chord shapes. Edit these to change the content. Item ids hold your progress, so don't rename or reuse them.
- `src/lib/state/` – storage and sync, metronome, screen lock.
- `src/routes/` – the Plan, Practice, Chords and Settings screens.

## Ideas for later

- One-minute chord change counter with history
- Strum pattern display in time with the metronome
- Tuner using the microphone
