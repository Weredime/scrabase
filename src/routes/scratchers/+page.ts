import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';

// Old links used ?forum=10; forum leaderboards now live at /scratchers/forums/10.
export const load = ({ url }) => {
	const forum = url.searchParams.get('forum');
	if (forum) redirect(307, resolve('/scratchers/forums/[forumId]', { forumId: forum }));
};
