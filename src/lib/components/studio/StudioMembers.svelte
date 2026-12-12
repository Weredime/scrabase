<script lang="ts">
	import RoleList from './RoleList.svelte';
	let { id }: { id: number } = $props();
</script>

<h2 class="h">Host</h2>
<RoleList {id} role="host" />
<h2 class="h">Managers</h2>
<RoleList {id} role="manager" />
<h2 class="h">Curators</h2>
<RoleList {id} role="curator" />

<style>
	.h {
		font-size: 1rem;
		margin: 22px 0 12px;
		padding-bottom: 6px;
		border-bottom: 1px solid var(--border);
	}
	.h:first-child {
		margin-top: 0;
	}
</style>
