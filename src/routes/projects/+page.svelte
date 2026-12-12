<script lang="ts">
	import SectionPage from '$components/sections/SectionPage.svelte';
	import { projectsHref } from '$lib/links';
</script>

<SectionPage
	cat="projects"
	eyebrow="Projects"
	title="Projects"
	href={projectsHref}
	tabs={[
		{ id: 'new', label: 'New', feed: 'projects' },
		{ id: 'most-viewed', label: 'Most viewed', board: 'top_projects_views', unit: 'Views' },
		{ id: 'most-loved', label: 'Most loved', board: 'top_projects_loves', unit: 'Loves' },
		{ id: 'rising', label: 'Rising this month', board: 'rising_projects', unit: 'Views gained' },
		{ id: 'comments', label: 'New comments', feed: 'project-comments' }
	]}
/>
