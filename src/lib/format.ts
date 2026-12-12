const nf = new Intl.NumberFormat('en-US');
const cf = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const df = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const dtf = new Intl.DateTimeFormat('en-GB', {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit'
});
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export const num = (n: number | null | undefined) => (n == null ? '–' : nf.format(n));
export const compact = (n: number | null | undefined) => (n == null ? '–' : cf.format(n));

export function date(iso: string | null | undefined) {
	if (!iso) return '–';
	const d = new Date(iso);
	return isNaN(+d) ? '–' : df.format(d);
}

export function dateTime(iso: string | null | undefined) {
	if (!iso) return '–';
	const d = new Date(iso);
	return isNaN(+d) ? '–' : dtf.format(d);
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	['year', 365 * 24 * 3600],
	['month', 30 * 24 * 3600],
	['week', 7 * 24 * 3600],
	['day', 24 * 3600],
	['hour', 3600],
	['minute', 60]
];

export function ago(iso: string | null | undefined, now = Date.now()) {
	if (!iso) return '–';
	const secs = (new Date(iso).getTime() - now) / 1000;
	for (const [unit, s] of UNITS) {
		if (Math.abs(secs) >= s) return rtf.format(Math.round(secs / s), unit);
	}
	return 'just now';
}

export function plural(n: number, one: string, many = one + 's') {
	return `${num(n)} ${n === 1 ? one : many}`;
}

/** Scratch's CDN avatar for a user we only have a {id, username} reference for. */
export function avatarFor(id: number | null | undefined, size = 60) {
	return id ? `https://cdn2.scratch.mit.edu/get_image/user/${id}_${size}x${size}.png` : '';
}

/** Like avatarFor, but for someone whose profile we haven't archived yet (so no
 * user ID) it asks TurboWarp's proxy, which looks the avatar up by username. */
export function avatarOf(user: { id: number | null; username: string | null } | null | undefined, size = 60) {
	if (user?.id) return avatarFor(user.id, size);
	return user?.username ? `https://trampoline.turbowarp.org/avatars/by-username/${encodeURIComponent(user.username)}` : '';
}
