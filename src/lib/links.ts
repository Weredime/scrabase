// Every internal URL goes through resolve(), which prefixes the /app base path.
import { resolve } from '$app/paths';

const qs = (q: Record<string, string | number | undefined>) => {
	const p = new URLSearchParams();
	for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== '') p.set(k, String(v));
	const s = p.toString();
	return s ? `?${s}` : '';
};

export const homeHref = () => resolve('/');
export const userHref = (username: string, tab?: string) =>
	resolve('/users/[username]', { username: encodeURIComponent(username) }) + qs({ tab });
export const projectHref = (id: number | string, tab?: string) =>
	resolve('/projects/[id]', { id: String(id) }) + qs({ tab });
export const studioHref = (id: number | string, tab?: string) =>
	resolve('/studios/[id]', { id: String(id) }) + qs({ tab });
/** The forums; tab is 'posts' or 'topics' for the newest, or empty for the categories. */
export const forumsHref = (tab?: string) => resolve('/forums') + qs({ tab });
export const forumHref = (id: number | string, page?: number) =>
	resolve('/forums/[forumId]', { forumId: String(id) }) + qs({ page: page && page > 1 ? page : undefined });
export const topicHref = (id: number | string, page?: number) =>
	resolve('/forums/topic/[topicId]', { topicId: String(id) }) +
	qs({ page: page && page > 1 ? page : undefined });
export const postHref = (id: number | string) => resolve('/forums/post/[postId]', { postId: String(id) });
/** Scratchers ranked by forum posts, optionally in one forum (the Scratchers section's first tab). */
export const leaderboardsHref = (forum?: number | string) =>
	forum === undefined || forum === '' ? resolve('/scratchers') : resolve('/scratchers/forums/[forumId]', { forumId: String(forum) });
export const scratchersHref = () => resolve('/scratchers');
export const countryBoardHref = (country: string) =>
	resolve('/scratchers/countries/[country]', { country: encodeURIComponent(country) });
/** The forum-posts leaderboard narrowed to a forum, a country, or both. */
export const postsBoardHref = (forum?: number | string, country?: string) =>
	forum && country
		? resolve('/scratchers/forums/[forumId]/countries/[country]', {
				forumId: String(forum),
				country: encodeURIComponent(country)
			})
		: country
			? countryBoardHref(country)
			: leaderboardsHref(forum || undefined);
/** A tab of the Scratchers section: a daily board's key, 'new' or 'profile-comments'. */
export const boardHref = (key: string) => resolve('/scratchers/[board]', { board: key });
export const projectsHref = (tab?: string) => resolve('/projects') + qs({ tab });
export const studiosHref = (tab?: string) => resolve('/studios') + qs({ tab });
export const insightsHref = (tab?: string) => resolve('/insights') + qs({ tab });
export const searchHref = (q?: string) => resolve('/search') + qs({ q });
export const forumSearchHref = (q: { q?: string; sort?: string; author?: string; forum?: number | string } = {}) =>
	resolve('/forums/search') + qs(q);
export const statsHref = () => insightsHref();
/** Where the newest of each kind lives now that there's no separate Latest page. */
export const latestHref = (kind?: string) => {
	switch (kind) {
		case 'forum-topics':
			return forumsHref('topics');
		case 'project-comments':
			return projectsHref('comments');
		case 'studio-comments':
			return studiosHref('comments');
		case 'profile-comments':
			return boardHref('profile-comments');
		case 'projects':
			return projectsHref();
		case 'studios':
			return studiosHref();
		case 'users':
			return boardHref('new');
		default:
			return forumsHref('posts');
	}
};
export const creditsHref = () => resolve('/credits');
export const privacyHref = () => resolve('/privacy');
export const termsHref = () => resolve('/terms');
export const recordsHref = () => insightsHref('records');
export const wrappedHref = (username: string, year?: number | string) =>
	year === undefined
		? resolve('/users/[username]/wrapped', { username: encodeURIComponent(username) })
		: resolve('/users/[username]/wrapped/[year]', { username: encodeURIComponent(username), year: String(year) });

export const scratchUser = (u: string) => `https://scratch.mit.edu/users/${encodeURIComponent(u)}/`;
export const scratchProject = (id: number) => `https://scratch.mit.edu/projects/${id}/`;
/** A comment on Scratch, scrolled to; null for a profile comment whose owner we don't know. */
export const scratchComment = (c: { id: number; on: { type: string; id: number; name?: string | null } }) =>
	c.on.type === 'project'
		? `https://scratch.mit.edu/projects/${c.on.id}/#comments-${c.id}`
		: c.on.type === 'studio'
			? `https://scratch.mit.edu/studios/${c.on.id}/comments/#comments-${c.id}`
			: c.on.name
				? `https://scratch.mit.edu/users/${encodeURIComponent(c.on.name)}/#comments-${c.id}`
				: null;
export const scratchStudio = (id: number) => `https://scratch.mit.edu/studios/${id}/`;
export const scratchTopic = (id: number) => `https://scratch.mit.edu/discuss/topic/${id}/`;
export const scratchPost = (id: number) => `https://scratch.mit.edu/discuss/post/${id}/`;
