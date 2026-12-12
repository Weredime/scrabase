// Response shapes of the Scrabase /v1 API (see the OpenAPI spec at /docs).

export interface Meta {
	first_seen: string;
	/** null = only the ID is known so far; most other fields are null too. */
	last_scraped: string | null;
	deleted: boolean;
}

export interface Page<T> {
	data: T[];
	limit: number;
	offset: number;
	has_more: boolean;
}

export interface UserRef {
	id: number | null;
	username: string | null;
}

export interface UserSummary {
	id: number;
	username: string;
	scratch_team: boolean | null;
	rank: string | null;
	joined_at: string | null;
	country: string | null;
	avatar_url: string;
	_meta: Meta;
}

export interface User extends UserSummary {
	bio: string | null;
	status: string | null;
	featured_project: { id: number; title: string | null; label: string | null } | null;
	follower_count: number | null;
	following_count: number | null;
}

export interface Follower {
	user: UserSummary;
	since: string;
}

export interface ProjectStats {
	views: number | null;
	loves: number | null;
	favorites: number | null;
	remixes: number | null;
}

export interface Project {
	id: number;
	title: string | null;
	description: string | null;
	instructions: string | null;
	author: UserRef | null;
	image_url: string;
	visibility: string | null;
	public: boolean | null;
	is_published: boolean | null;
	comments_allowed: boolean | null;
	created_at: string | null;
	modified_at: string | null;
	shared_at: string | null;
	stats: ProjectStats;
	remix_parent_id: number | null;
	remix_root_id: number | null;
	_meta: Meta;
}

export interface Remix extends Project {
	depth: number;
}

export interface StatsSample {
	sampled_at: string;
	views: number;
	loves: number;
	favorites: number;
	remixes: number;
}

export interface Studio {
	id: number;
	title: string | null;
	description: string | null;
	host: UserRef | null;
	image_url: string;
	visibility: string | null;
	public: boolean | null;
	open_to_all: boolean | null;
	comments_allowed: boolean | null;
	created_at: string | null;
	modified_at: string | null;
	stats: { comments: number | null; followers: number | null; managers: number | null; projects: number | null };
	_meta: Meta;
}

export interface StudioProject {
	project: Project;
	added_by: UserRef | null;
	added_at: string;
}

export interface StudioMember {
	role: string;
	user: UserSummary;
	since: string;
}

export interface Comment {
	id: number;
	/** `name` (title or username) is only filled in on a user's written comments. */
	on: { type: string; id: number; name?: string | null };
	author: UserRef | null;
	content: string | null;
	created_at: string | null;
	modified_at: string | null;
	parent_id: number | null;
	reply_to: UserRef | null;
	reply_count: number | null;
	_meta: Meta;
}

export interface ForumRef {
	id: number;
	name: string;
}

export interface Forum {
	id: number;
	name: string | null;
	description: string | null;
	category_id: number | null;
	topic_count: number | null;
	post_count: number | null;
	_meta: Meta;
}

export interface Category {
	id: number;
	name: string | null;
	forums: Forum[];
}

export interface Topic {
	id: number;
	title: string | null;
	forum_id: number | null;
	author: UserRef | null;
	sticky: boolean | null;
	closed: boolean | null;
	reply_count: number | null;
	view_count: number | null;
	last_post_id: number | null;
	last_post_at: string | null;
	_meta: Meta;
}

export interface Post {
	id: number;
	topic_id: number | null;
	position: number | null;
	author: UserRef | null;
	posted_at: string | null;
	content_html: string | null;
	content_text: string | null;
	bbcode: string | null;
	last_edit: { editor: string | null; edited_at: string } | null;
	/** The author's status and archived post count. */
	poster?: { status: string | null; posts: number | null } | null;
	_meta: Meta;
}

export interface ForumCount {
	forum: ForumRef | null;
	posts: number;
	rank: number;
}

export interface ForumStats {
	user: UserRef;
	total: ForumCount;
	forums: ForumCount[];
	first_post: { id: number; posted_at: string | null };
	last_post: { id: number; posted_at: string | null };
	/** Their rank among forum posters from the same country, if their profile sets one. */
	country: { country: string; rank: number } | null;
	computed_at: string | null;
}

export interface ForumHistory {
	user: UserRef;
	forum: ForumRef | null;
	interval: string;
	points: { at: string; posts: number }[];
}

export interface LeaderboardEntry {
	rank: number;
	user: UserRef;
	posts: number;
}

export interface Snapshot {
	captured_at: string;
	data: Record<string, unknown>;
}

export interface Counts {
	forum_posts: number;
	forum_topics: number;
	users: number;
	studios: number;
	projects: number;
}

export interface Stats {
	counts: Counts;
	rates: Counts;
	updated_at: string;
}

export interface ActivityHistory {
	interval: string;
	metrics: Record<string, { period: string; count: number }[]>;
}

/** A daily leaderboard (comments, project views...), from GET /v1/leaderboards. */
export interface BoardInfo {
	key: string;
	title: string;
	description: string;
	unit: string;
	period: 'all' | '30d';
	caveat: string | null;
	entity: 'user' | 'project' | 'studio';
	computed_at: string | null;
}

export interface RankedThing {
	id: number;
	title: string | null;
	author?: UserRef | null;
	host?: UserRef | null;
}

/** One line of a daily board: a user, a project or a studio, by its `entity`. */
export interface BoardEntry {
	rank: number;
	user?: UserRef | null;
	project?: RankedThing | null;
	studio?: RankedThing | null;
	value: number;
}

/** GET /v1/forums/search */
export interface SearchHit {
	id: number;
	url: string;
	topic: { id: number; title: string | null };
	forum: { id: number | null; name: string | null } | null;
	author: UserRef;
	position: number | null;
	posted_at: string | null;
	last_edit: { edited_at: string | null; editor: string | null } | null;
	/** Escaped HTML with <mark> around the matches. */
	snippet: string;
	title_snippet: string | null;
}

/** GET /v1/users/{u}/counts */
export interface UserCounts {
	projects: number;
	favorites: number;
	studios: number;
	followers: number;
	following: number;
	comments_received: number;
	comments_written: number;
}

/** GET /v1/forums/leaderboard/countries */
export interface PosterCountry {
	country: string;
	posters: number;
}

/** GET /v1/latest/forum-posts */
export interface LatestPost extends Post {
	topic: { id: number | null; title: string | null };
	forum: { id: number | null; name: string | null } | null;
}

/** GET /v1/latest/forum-topics */
export interface LatestTopic extends Topic {
	forum: { id: number | null; name: string | null } | null;
}

/** GET /v1/search */
export interface SearchAll {
	query: string;
	users: UserSummary[];
	projects: Project[];
	studios: Studio[];
	topics: LatestTopic[];
	posts: SearchHit[];
}
