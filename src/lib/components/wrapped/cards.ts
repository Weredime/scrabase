// Turns a Wrapped response into the story's cards: one stat per card, with
// copy that adapts to how much (or how little) someone did.
import { compact, num, plural } from '$lib/format';
import { forumHref, postHref, projectHref, studioHref, topicHref, userHref } from '$lib/links';
import type { Wrapped } from '$lib/wrapped';

export interface Link {
	href: string;
	label: string;
}
export interface Card {
	id: string;
	tone: 'a' | 'b' | 'c' | 'paper';
	kicker: string;
	big?: string;
	/** A word or name rather than a number: drawn a little smaller so long ones fit. */
	bigText?: boolean;
	unit?: string;
	lines?: string[];
	quote?: string;
	links?: Link[];
	chart?: { title: string; data: { label: string; long: string; value: number }[]; valueName: string; labelHeader: string };
	bars?: { label: string; value: number; href?: string }[];
	image?: { src: string; href: string };
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const day = (iso: string) => dayFmt.format(new Date(iso));

const CLOCK: Record<string, [string, string]> = {
	night_owl: ['Night owl', 'You posted most between midnight and 5am (UTC).'],
	early_bird: ['Early bird', 'You posted most in the early morning (UTC).'],
	daytime: ['Daytime regular', 'You posted most in the middle of the day (UTC).'],
	evening: ['Evening poster', 'You posted most in the evening (UTC).']
};

function postsCopy(n: number, days: number, year: number, partial: boolean): string[] {
	const span = partial ? 'so far this year' : `in ${year}`;
	if (n === 1) return [`Just one ${span}.`];
	const perDay = n / 365;
	const lines = [`You posted on ${plural(days, 'different day')} ${span}.`];
	if (perDay >= 5) lines.push(`That's about ${Math.round(perDay)} a day.`);
	else if (perDay >= 1) lines.push('More than one a day, on average.');
	else if (n >= 50) lines.push(`About one every ${Math.round(365 / n)} days.`);
	
	return lines;
}

function percentText(p: number) {
	return p < 1 ? p.toFixed(1).replace(/\.0$/, '') : String(Math.round(p));
}

export function buildCards(w: Wrapped): Card[] {
	const name = w.user.username;
	const cards: Card[] = [];
	const f = w.forum;
	const tones: Card['tone'][] = ['a', 'b', 'c'];
	let t = 0;
	const tone = () => tones[t++ % tones.length];
	const span = w.partial ? `${w.year} (so far)` : String(w.year);

	cards.push({
		id: 'intro',
		tone: tone(),
		kicker: 'Scratch Wrapped',
		big: String(w.year),
		lines: [
			`${name}'s year on Scratch${w.partial ? ', so far' : ''}, as the archive saw it.`,
			'Use the arrow keys, swipe, or tap the sides to move through it.'
		]
	});

	if (f) {
		cards.push({
			id: 'posts',
			tone: tone(),
			kicker: 'Forum posts',
			big: num(f.posts),
			unit: f.posts === 1 ? 'forum post' : 'forum posts',
			lines: postsCopy(f.posts, f.active_days, w.year, w.partial)
		});
		if (f.rank) {
			const p = f.rank.top_percent;
			cards.push({
				id: 'rank',
				tone: tone(),
				kicker: 'Leaderboard',
				big: f.rank.rank <= 10 ? `#${f.rank.rank}` : `Top ${percentText(p)}%`,
				unit: f.rank.rank <= 10 ? `of everyone who posted in ${w.year}` : `of ${w.year}'s forum posters`,
				lines: [
					`You were #${num(f.rank.rank)} of ${num(f.rank.posters)} people who posted that year.`,
					p <= 1 ? 'Rarefied air.' : p <= 10 ? 'Well ahead of the crowd.' : 'Every post counts.'
				]
			});
		}
		if (f.topics_started > 0) {
			cards.push({
				id: 'topics',
				tone: tone(),
				kicker: 'Conversation starter',
				big: num(f.topics_started),
				unit: f.topics_started === 1 ? 'topic started' : 'topics started',
				lines: []
			});
		}
		if (f.favourite_forum) {
			const share = Math.round((100 * f.favourite_forum.posts) / f.posts);
			cards.push({
				id: 'forum',
				tone: tone(),
				kicker: 'Your home base',
				big: f.favourite_forum.forum.name,
				bigText: true,
				lines: [`${share}% of your posts went here (${num(f.favourite_forum.posts)}).`],
				bars:
					f.forums.length > 1
						? f.forums.map((x) => ({ label: x.forum.name, value: x.posts, href: forumHref(x.forum.id) }))
						: undefined,
				links: [{ href: forumHref(f.favourite_forum.forum.id), label: `Open ${f.favourite_forum.forum.name}` }]
			});
		}
		cards.push({
			id: 'months',
			tone: 'paper',
			kicker: 'Busiest month',
			big: f.busiest_month.label,
			bigText: true,
			unit: `${plural(f.busiest_month.posts, 'post')}`,
			chart: {
				title: `Forum posts per month, ${span}`,
				valueName: 'Posts',
				labelHeader: 'Month',
				data: f.months.map((m, i) => ({ label: SHORT_MONTHS[i], long: m.label, value: m.posts }))
			}
		});
		const clock = w.fun?.clock;
		if (clock && f.posts >= 5) {
			const [label, copy] = CLOCK[clock.label];
			cards.push({
				id: 'clock',
				tone: tone(),
				kicker: 'Posting clock (UTC)',
				big: label,
				bigText: true,
				lines: [
					copy,
					`Busiest hour: ${f.busiest_hour.label} UTC. Busiest day: ${f.busiest_weekday.label}s.`,
					`${percentText(clock.night_share)}% of your posts were between midnight and 5am UTC.`
				]
			});
		}
		cards.push({
			id: 'first',
			tone: tone(),
			kicker: 'Where it started',
			big: day(f.first_post.posted_at),
			bigText: true,
			unit: f.first_post.topic?.title ? `in “${f.first_post.topic.title}”` : 'your first post of the year',
			quote: f.first_post.excerpt,
			links: [
				{ href: postHref(f.first_post.id), label: 'Read the post' },
				...(f.first_post.topic ? [{ href: topicHref(f.first_post.topic.id), label: 'Open the topic' }] : [])
			]
		});
		if (f.posts > 1) {
			cards.push({
				id: 'last',
				tone: tone(),
				kicker: w.partial ? 'Latest post' : 'And the last word',
				big: day(f.last_post.posted_at),
				bigText: true,
				unit: f.last_post.topic?.title ? `in “${f.last_post.topic.title}”` : 'your last post of the year',
				quote: f.last_post.excerpt,
				links: [
					{ href: postHref(f.last_post.id), label: 'Read the post' },
					...(f.last_post.topic ? [{ href: topicHref(f.last_post.topic.id), label: 'Open the topic' }] : [])
				]
			});
			const chars = f.longest_post.characters ?? 0;
			if (chars >= 200) {
				cards.push({
					id: 'longest',
					tone: tone(),
					kicker: 'Longest post',
					big: num(chars),
					unit: 'characters',
					lines: [
						chars > 5000 ? `Roughly ${num(Math.round(chars / 6))} words.` : `Roughly ${num(Math.round(chars / 6))} words.`,
						`Posted ${day(f.longest_post.posted_at)}${f.longest_post.topic?.title ? ` in “${f.longest_post.topic.title}”` : ''}. Counts any text you quoted, too.`
					],
					links: [{ href: postHref(f.longest_post.id), label: 'Read it' }]
				});
			}
		}
		if (f.busiest_topic && f.busiest_topic.reply_count > 0) {
			const bt = f.busiest_topic;
			cards.push({
				id: 'busiest-topic',
				tone: tone(),
				kicker: 'Biggest conversation',
				big: bt.topic.title ?? `Topic ${bt.topic.id}`,
				bigText: true,
				lines: [
					`The busiest topic you posted in: ${plural(bt.reply_count, 'reply', 'replies')} in all.`,
					`${plural(bt.their_posts, 'post')} of those were yours this year.`
				],
				links: [{ href: topicHref(bt.topic.id), label: 'Open the topic' }]
			});
		}
		const pv = f.previous_year;
		if (pv && pv.change_percent != null) {
			const up = pv.change_percent >= 0;
			cards.push({
				id: 'change',
				tone: tone(),
				kicker: `Compared with ${pv.year}`,
				big: `${up ? '+' : '−'}${percentText(Math.abs(pv.change_percent))}%`,
				unit: up ? 'more posts' : 'fewer posts',
				lines: [
					`${num(pv.posts)} in ${pv.year}, ${num(f.posts)} in ${w.year}${w.partial ? ' so far' : ''}.`,
					
				]
			});
		} else if (pv && pv.posts === 0 && w.year > 2007) {
			cards.push({
				id: 'change',
				tone: tone(),
				kicker: `Compared with ${pv.year}`,
				big: 'New!',
				bigText: true,
				lines: [`You didn't post at all in ${pv.year}. Welcome to the forums.`]
			});
		}
	}

	const word = w.fun?.word_of_the_year;
	if (word) {
		cards.push({
			id: 'word',
			tone: tone(),
			kicker: 'Word of the year',
			big: `“${word.word}”`,
			bigText: true,
			lines: [
				word.method === 'distinctive'
					? `You used it far more than the forums at large: it's in ${word.posts} of the ${word.sampled_posts} posts we read.`
					: `Your most-used word: it's in ${word.posts} of the ${word.sampled_posts} posts we read.`,
				'Quotes, code and filler words are left out.'
			]
		});
	}

	const pr = w.projects;
	if (pr) {
		cards.push({
			id: 'projects',
			tone: tone(),
			kicker: 'Projects shared',
			big: num(pr.shared),
			unit: pr.shared === 1 ? 'project shared' : 'projects shared',
			lines: [
				`Together they have ${compact(pr.views)} views, ${compact(pr.loves)} loves and ${compact(pr.favorites)} favorites.`,
				'All-time totals, not just that year.'
			]
		});
		if (pr.top_project && pr.shared > 1) {
			const tp = pr.top_project;
			cards.push({
				id: 'top-project',
				tone: tone(),
				kicker: 'Most-loved project',
				big: tp.title ?? `Project ${tp.id}`,
				bigText: true,
				lines: [`${plural(tp.loves, 'love')} and ${plural(tp.views, 'view')}.`],
				image: { src: `https://cdn2.scratch.mit.edu/get_image/project/${tp.id}_480x360.png`, href: projectHref(tp.id) },
				links: [{ href: projectHref(tp.id), label: 'Open the project' }]
			});
		}
	}

	const c = w.comments;
	if (c && c.written > 0) {
		const parts = [
			c.on_projects && plural(c.on_projects, 'on a project', 'on projects'),
			c.on_studios && plural(c.on_studios, 'on a studio', 'on studios'),
			c.on_profiles && plural(c.on_profiles, 'on a profile', 'on profiles')
		].filter(Boolean);
		cards.push({
			id: 'comments',
			tone: tone(),
			kicker: 'Comments',
			big: num(c.written),
			unit: c.written === 1 ? 'comment written' : 'comments written',
			lines: [parts.join(', ') + '.']
		});
		const s = c.favourite_spot;
		if (s && s.comments > 1) {
			const href = s.type === 'project' ? projectHref(s.id) : s.type === 'studio' ? studioHref(s.id) : s.name ? userHref(s.name) : undefined;
			const what = s.type === 'profile' ? `${s.name ?? 'someone'}'s profile` : (s.name ?? `that ${s.type}`);
			cards.push({
				id: 'spot',
				tone: tone(),
				kicker: 'Favourite hangout',
				big: what,
				bigText: true,
				lines: [`You left ${plural(s.comments, 'comment')} there.`],
				links: href ? [{ href, label: `Open the ${s.type}` }] : undefined
			});
		}
	}
	if (c && c.profile_received > 0) {
		cards.push({
			id: 'received',
			tone: tone(),
			kicker: 'Fan mail',
			big: num(c.profile_received),
			unit: c.profile_received === 1 ? 'comment on your profile' : 'comments on your profile',
			lines: c.top_visitor?.user.username
				? [`Your most frequent visitor: ${c.top_visitor.user.username}, with ${plural(c.top_visitor.comments, 'comment')}.`]
				: ['From other Scratchers, that year.'],
			links: c.top_visitor?.user.username ? [{ href: userHref(c.top_visitor.user.username), label: `Visit ${c.top_visitor.user.username}` }] : undefined
		});
	}

	const any = f || pr || c;
	cards.push({
		id: 'outro',
		tone: tone(),
		kicker: any ? "That's a wrap" : 'A quiet year',
		big: any ? name : String(w.year),
		bigText: true,
		lines: any
			? [summary(w)]
			: [
					`We have no forum posts, projects or comments from ${name} in ${w.year}.`
				],
		links: [{ href: userHref(name), label: `${name}'s profile` }]
	});
	return cards;
}

function summary(w: Wrapped): string {
	const bits: string[] = [];
	if (w.forum) bits.push(plural(w.forum.posts, 'forum post'));
	if (w.projects) bits.push(plural(w.projects.shared, 'project'));
	if (w.comments?.written) bits.push(plural(w.comments.written, 'comment'));
	const last = bits.pop();
	return `${w.year}${w.partial ? ' so far' : ''}: ${bits.length ? bits.join(', ') + ' and ' : ''}${last}.`;
}
