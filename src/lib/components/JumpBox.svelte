<script lang="ts">
	import { goto } from '$app/navigation';
	import { parseJump, type Jump, type JumpKind } from '$lib/jump';
	import { forumHref, postHref, projectHref, studioHref, topicHref, userHref } from '$lib/links';

	let { autofocus = false }: { autofocus?: boolean } = $props();
	let value = $state('');
	const res = $derived(parseJump(value));

	const NAMES: Record<JumpKind, string> = {
		user: 'user',
		project: 'project',
		studio: 'studio',
		topic: 'forum topic',
		post: 'forum post',
		forum: 'forum'
	};
	function href(j: Jump) {
		switch (j.kind) {
			case 'user':
				return userHref(j.value);
			case 'project':
				return projectHref(j.value);
			case 'studio':
				return studioHref(j.value);
			case 'topic':
				return topicHref(j.value);
			case 'post':
				return postHref(j.value);
			case 'forum':
				return forumHref(j.value);
		}
	}
	const numberChoices = (v: string): Jump[] => [
		{ kind: 'project', value: v },
		{ kind: 'studio', value: v },
		{ kind: 'topic', value: v },
		{ kind: 'user', value: v }
	];
	const label = (j: Jump) => (j.kind === 'user' ? `User “${j.value}”` : `${NAMES[j.kind][0].toUpperCase()}${NAMES[j.kind].slice(1)} #${j.value}`);

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (res.type === 'exact') goto(href(res.jump));
		else if (res.type === 'number') goto(href({ kind: 'project', value: res.value }));
	}
</script>

<form class="jump" onsubmit={submit} role="search" aria-label="Jump to a user, project, studio or topic">
	<label for="jump-input" class="visually-hidden">Username, ID, or scratch.mit.edu link</label>
	<div class="row">
		<!-- svelte-ignore a11y_autofocus -->
		<input
			id="jump-input"
			type="text"
			bind:value
			{autofocus}
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			placeholder="griffpatch, 10128407, or a scratch.mit.edu link"
			aria-describedby="jump-hint"
		/>
		<button class="btn" type="submit" disabled={res.type !== 'exact' && res.type !== 'number'}>Go</button>
	</div>
	<div id="jump-hint" class="hint" aria-live="polite">
		{#if res.type === 'empty'}
			<!-- the placeholder already says what to type -->
		{:else if res.type === 'invalid'}
			{res.reason}
		{:else if res.type === 'exact'}
			Press Enter to open <strong>{label(res.jump)}</strong>.
		{:else}
			<span>Open it as:</span>
			<span class="choices">
				{#each numberChoices(res.value) as j (j.kind)}
					<a class="btn ghost small" href={href(j)}>{label(j)}</a>
				{/each}
			</span>
		{/if}
	</div>
</form>

<style>
	.jump {
		width: 100%;
		max-width: 640px;
	}
	.row {
		display: flex;
		gap: 8px;
		background: var(--surface);
		border: 3px solid var(--border-strong);
		border-bottom-width: 6px;
		border-radius: 999px;
		padding: 5px 5px 5px 22px;
		transition: border-color 0.15s;
	}
	.row:focus-within {
		border-color: var(--c-users);
		border-bottom-color: var(--c-users-edge);
	}
	input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 1.12rem;
		outline: none;
	}
	input::placeholder {
		color: var(--muted);
	}
	.btn {
		min-height: 48px;
		padding: 6px 28px;
		font-size: 1.1rem;
	}
	.hint {
		margin-top: 10px;
		font-size: 0.9rem;
		color: var(--ink-2);
		min-height: 2.6em;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 6px;
	}
</style>
