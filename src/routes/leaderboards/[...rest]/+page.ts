import { redirect } from '@sveltejs/kit';
import { base } from '$app/paths';

// Leaderboards moved to /scratchers (same paths underneath), so old links keep working.
export const load = ({ params, url }) => {
	redirect(301, `${base}/scratchers${params.rest ? '/' + params.rest : ''}${url.search}`);
};
