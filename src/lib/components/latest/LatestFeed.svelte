<script lang="ts" module>
	export const KINDS = [
		{ id: 'forum-posts', label: 'Forum posts', path: '/latest/forum-posts' },
		{ id: 'forum-topics', label: 'Forum topics', path: '/latest/forum-topics' },
		{ id: 'project-comments', label: 'Project comments', path: '/latest/comments/project' },
		{ id: 'studio-comments', label: 'Studio comments', path: '/latest/comments/studio' },
		{ id: 'profile-comments', label: 'Profile comments', path: '/latest/comments/profile' },
		{ id: 'projects', label: 'Projects', path: '/latest/projects' },
		{ id: 'studios', label: 'Studios', path: '/latest/studios' },
		{ id: 'users', label: 'New Scratchers', path: '/latest/users' }
	] as const;
	export type Kind = (typeof KINDS)[number]['id'];
</script>

<script lang="ts">
	import StickyPin from '$components/forum/StickyPin.svelte';
	// The newest of one kind of thing. `compact` is a short list for the
	// homepage; otherwise it's a full, paged list for the Latest page.
	import Avatar from '$components/Avatar.svelte';
	import CommentItem from '$components/CommentItem.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import PagedList from '$components/PagedList.svelte';
	import ProjectCard from '$components/ProjectCard.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import StudioCard from '$components/StudioCard.svelte';
	import UserCard from '$components/UserCard.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { ago, avatarOf, dateTime } from '$lib/format';
	import { forumHref, postHref, projectHref, studioHref, topicHref, userHref } from '$lib/links';
	import { Paged } from '$lib/resource.svelte';
	import type { Comment, LatestPost, LatestTopic, Project, Studio, UserSummary } from '$lib/types';

	let { kind, compact = false }: { kind: Kind; compact?: boolean } = $props();
	// svelte-ignore state_referenced_locally
	const def = KINDS.find((k) => k.id === kind)!;
	// svelte-ignore state_referenced_locally
	const list = new Paged<unknown>(def.path, {}, compact ? 6 : 24);

	const snippet = (t: string | null | undefined, n = 140) => {
		const s = (t ?? '').replace(/\s+/g, ' ').trim();
		return s.length > n ? s.slice(0, n - 1) + '…' : s;
	};
	const isComment = $derived(kind.endsWith('-comments'));
	const asPost = (x: unknown) => x as LatestPost;
	const asTopic = (x: unknown) => x as LatestTopic;
	const asComment = (x: unknown) => x as Comment;
	const target = (c: Comment) =>
		c.on.type === 'project'
			? { href: projectHref(c.on.id), label: c.on.name ?? `project ${c.on.id}` }
			: c.on.type === 'studio'
				? { href: studioHref(c.on.id), label: c.on.name ?? `studio ${c.on.id}` }
				: c.on.name
					? { href: userHref(c.on.name), label: `${c.on.name}'s profile` }
					: null;
</script>

{#if compact}
	{#if list.items.length === 0 && list.loading}
		<Skeleton count={5} />
	{:else if list.items.length === 0 && list.error}
		<ErrorState error={list.error} retry={list.retry} what="the latest {def.label.toLowerCase()}" />
	{:else}
		<ul class="mini">
			{#each list.items as x, i (i)}
				<li>
					{#if kind === 'forum-posts'}
						{@const p = asPost(x)}
						<p class="line">
							<strong><UserLink user={p.author} tab="forum" /></strong>
							<span class="muted">in</span>
							<a href={postHref(p.id)}>{p.topic.title ?? `topic ${p.topic.id}`}</a>
						</p>
						<p class="snip muted">{snippet(p.content_text)}</p>
					{:else if kind === 'forum-topics'}
						{@const t = asTopic(x)}
						<p class="line"><a href={topicHref(t.id)}><strong>{t.title ?? `Topic ${t.id}`}</strong></a></p>
						<p class="snip muted">
							by <UserLink user={t.author} tab="forum" />{#if t.forum?.id}{' '}in <a href={forumHref(t.forum.id)}>{t.forum.name}</a>{/if}
						</p>
					{:else if isComment}
						{@const c = asComment(x)}
						{@const on = target(c)}
						<p class="line">
							<strong><UserLink user={c.author} /></strong>
							{#if on}<span class="muted">on</span> <a href={on.href}>{on.label}</a>{/if}
						</p>
						<p class="snip muted">{snippet(c.content)}</p>
					{:else if kind === 'projects'}
						{@const pr = x as Project}
						<p class="line">
							<a href={projectHref(pr.id)}><strong>{pr.title ?? `Project ${pr.id}`}</strong></a>
							<span class="muted">by</span> <UserLink user={pr.author} />
						</p>
					{/if}
				</li>
			{:else}
				<li class="muted">Nothing yet.</li>
			{/each}
		</ul>
	{/if}
{:else}
	<PagedList
		{list}
		layout={kind === 'projects' ? 'grid' : kind === 'studios' ? 'studios' : kind === 'users' ? 'users' : 'list'}
		what="the latest {def.label.toLowerCase()}"
		empty="Nothing yet."
		key={(x, i) => (x as { id?: number }).id ?? i}
	>
		{#snippet item(x)}
			{#if kind === 'forum-posts'}
				{@const p = asPost(x)}
				<p class="rhead">
					<strong><UserLink user={p.author} tab="forum" /></strong>
					<span class="muted small">in</span>
					<a href={postHref(p.id)}>{p.topic.title ?? `topic ${p.topic.id}`}</a>
					{#if p.forum?.id}<span class="muted small">· <a href={forumHref(p.forum.id)}>{p.forum.name}</a></span>{/if}
					<time class="muted small" datetime={p.posted_at} title={dateTime(p.posted_at)}>{ago(p.posted_at)}</time>
				</p>
				<p class="snip">{snippet(p.content_text, 300)}</p>
			{:else if kind === 'forum-topics'}
				{@const t = asTopic(x)}
				<div class="with-av play-avatars">
					<Avatar src={avatarOf(t.author)} name={t.author?.username} size={36} decorative still />
					<div>
						<p class="rhead">
							<a href={topicHref(t.id)}><strong>{t.title ?? `Topic ${t.id}`}</strong></a>
							{#if t.sticky}<StickyPin />{/if}
							{#if t.closed}<span class="badge neutral">Closed</span>{/if}
						</p>
						<p class="muted small">
							by <UserLink user={t.author} tab="forum" />{#if t.forum?.id}{' '}in <a href={forumHref(t.forum.id)}>{t.forum.name}</a>{/if}
							· {t.reply_count ?? 0} replies{#if t.last_post_at}{' '}· last post {ago(t.last_post_at)}{/if}
						</p>
					</div>
				</div>
			{:else if isComment}
				<CommentItem comment={asComment(x)} where />
			{:else if kind === 'projects'}
				<ProjectCard project={x as Project} />
			{:else if kind === 'studios'}
				<StudioCard studio={x as Studio} />
			{:else if kind === 'users'}
				<UserCard user={x as UserSummary} />
			{/if}
		{/snippet}
	</PagedList>
{/if}

<style>
	.mini {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.mini li {
		padding: 12px 0;
		border-top: 1px solid var(--border);
	}
	.mini li:first-child {
		padding-top: 2px;
		border-top: 0;
	}
	.mini .line {
		font-weight: 600;
		line-height: 1.4;
	}
	.mini .snip {
		margin-top: 4px;
	}
	.line,
	.snip {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.mini .snip {
		font-size: 0.85rem;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.with-av {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}
	.with-av > div {
		min-width: 0;
	}
	.with-av p {
		margin: 0;
	}
	.rhead {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 8px;
		margin: 0 0 4px;
	}
	.snip {
		overflow-wrap: anywhere;
	}
</style>
