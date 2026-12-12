import { redirect } from '@sveltejs/kit';
import { insightsHref } from '$lib/links';

// Statistics and Records are now the two tabs of Insights.
export const load = () => redirect(301, insightsHref('records'));
