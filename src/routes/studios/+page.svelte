<script lang="ts">
	import SectionPage from '$components/sections/SectionPage.svelte';
	import { studiosHref } from '$lib/links';
</script>

<SectionPage
	cat="studios"
	eyebrow="Studios"
	title="Studios"
	href={studiosHref}
	tabs={[
		{ id: 'new', label: 'New', feed: 'studios' },
		{ id: 'most-followed', label: 'Most followed', board: 'top_studios_followers', unit: 'Followers' },
		{ id: 'comments', label: 'New comments', feed: 'studio-comments' }
	]}
/>
