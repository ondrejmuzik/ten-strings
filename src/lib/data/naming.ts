export type Naming = 'B' | 'H';

/** English B / B♭ are written H / B in Czech notation. Expects a name that starts with its root note. */
export function noteName(name: string, naming: Naming): string {
	if (naming === 'B' || !name.startsWith('B')) return name;
	return name.startsWith('Bb') ? 'B' + name.slice(2) : 'H' + name.slice(1);
}

/** Replaces every {name} in a text with the name in the chosen notation. */
export function formatText(text: string, naming: Naming): string {
	return text.replace(/\{([^}]+)\}/g, (_, name: string) => noteName(name, naming));
}
