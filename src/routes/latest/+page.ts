import { redirect } from '@sveltejs/kit';
import { latestHref } from '$lib/links';

// The Latest page is gone: each kind's newest now lives in its own section.
export const load = ({ url }) => {
	redirect(301, latestHref(url.searchParams.get('tab') ?? undefined));
};
