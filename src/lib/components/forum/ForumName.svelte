<script lang="ts">
	// Breadcrumb for a topic: Forums › <forum name> › <topic title>
	import { forumHref, forumsHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Forum } from '$lib/types';
	import Crumbs from './Crumbs.svelte';

	let { forumId, extra }: { forumId: number; extra: { href?: string; label: string }[] } = $props();
	// svelte-ignore state_referenced_locally
	const forum = get<Forum>(`/forums/forum/${forumId}`);
</script>

<Crumbs
	items={[
		{ href: forumsHref(), label: 'Forums' },
		{ href: forumHref(forumId), label: forum.data?.name ?? `Forum ${forumId}` },
		...extra
	]}
/>
