// Parse the home page "jump to" box: a username, a numeric ID, or a pasted
// scratch.mit.edu URL. There is no search endpoint, so this is exact-match only.

export type JumpKind = 'user' | 'project' | 'studio' | 'topic' | 'post' | 'forum';
export interface Jump {
	kind: JumpKind;
	value: string;
}
export type JumpResult =
	| { type: 'empty' }
	| { type: 'invalid'; reason: string }
	| { type: 'exact'; jump: Jump }
	/** A bare number: could be any of these. The first is the default. */
	| { type: 'number'; value: string };

const USERNAME = /^[A-Za-z0-9_-]{1,20}$/;

export function parseJump(raw: string): JumpResult {
	const s = raw.trim();
	if (!s) return { type: 'empty' };

	if (/^(https?:\/\/)?([a-z0-9-]+\.)*scratch\.mit\.edu(\/|$)/i.test(s)) {
		let url: URL;
		try {
			url = new URL(/^https?:/i.test(s) ? s : `https://${s}`);
		} catch {
			return { type: 'invalid', reason: "That doesn't look like a valid link." };
		}
		const parts = url.pathname.split('/').filter(Boolean);
		const [a, b, c] = parts;
		if (a === 'users' && b && USERNAME.test(b)) return { type: 'exact', jump: { kind: 'user', value: b } };
		if (a === 'projects' && /^\d+$/.test(b ?? '')) return { type: 'exact', jump: { kind: 'project', value: b } };
		if (a === 'studios' && /^\d+$/.test(b ?? '')) return { type: 'exact', jump: { kind: 'studio', value: b } };
		if (a === 'discuss') {
			if (b === 'topic' && /^\d+$/.test(c ?? '')) return { type: 'exact', jump: { kind: 'topic', value: c } };
			if (b === 'post' && /^\d+$/.test(c ?? '')) return { type: 'exact', jump: { kind: 'post', value: c } };
			if (b && /^\d+$/.test(b)) return { type: 'exact', jump: { kind: 'forum', value: b } };
		}
		return {
			type: 'invalid',
			reason: 'Paste a link to a user, project, studio or forum topic on scratch.mit.edu.'
		};
	}

	const bare = s.replace(/^@/, '');
	if (/^#?\d+$/.test(bare)) return { type: 'number', value: bare.replace('#', '') };
	if (USERNAME.test(bare)) return { type: 'exact', jump: { kind: 'user', value: bare } };
	return {
		type: 'invalid',
		reason: 'Usernames are 1–20 letters, numbers, - or _. Or paste a scratch.mit.edu link.'
	};
}
