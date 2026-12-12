// Types for /v1/users/{u}/wrapped and /v1/records. Fields the API has
// nothing for are left out of the JSON, hence the many optionals.
import type { UserRef } from './types';

export interface TopicRef {
	id: number;
	title?: string;
}
export interface PostMoment {
	id: number;
	posted_at: string;
	topic?: TopicRef;
	excerpt?: string;
	characters?: number;
}
export interface Bucket {
	label: string;
	posts: number;
}
export interface ForumShare {
	forum: { id: number; name: string };
	posts: number;
}
export interface ForumWrapped {
	posts: number;
	topics_started: number;
	active_days: number;
	favourite_forum?: ForumShare;
	forums: ForumShare[];
	months: Bucket[];
	busiest_month: Bucket;
	weekdays: Bucket[];
	busiest_weekday: Bucket;
	hours: Bucket[];
	busiest_hour: Bucket;
	first_post: PostMoment;
	last_post: PostMoment;
	longest_post: PostMoment;
	busiest_topic?: { topic: TopicRef; reply_count: number; their_posts: number };
	rank?: { rank: number; posters: number; top_percent: number; as_of?: string };
	previous_year?: { year: number; posts: number; change_percent?: number };
}
export interface ProjectsWrapped {
	shared: number;
	views: number;
	loves: number;
	favorites: number;
	top_project?: { id: number; title?: string; loves: number; views: number };
}
export interface CommentsWrapped {
	written: number;
	on_projects: number;
	on_studios: number;
	on_profiles: number;
	favourite_spot?: { type: 'project' | 'studio' | 'profile'; id: number; name?: string; comments: number };
	profile_received: number;
	top_visitor?: { user: UserRef; comments: number };
}
export interface FunWrapped {
	word_of_the_year?: { word: string; posts: number; sampled_posts: number; method: 'distinctive' | 'frequent' };
	clock?: { label: 'night_owl' | 'early_bird' | 'daytime' | 'evening'; peak_hour: number; night_share: number };
}
export interface Wrapped {
	user: { id?: number; username: string };
	year: number;
	partial: boolean;
	forum?: ForumWrapped;
	projects?: ProjectsWrapped;
	comments?: CommentsWrapped;
	fun?: FunWrapped;
}
export interface YearActivity {
	year: number;
	forum_posts: number;
	projects: number;
	comments: number;
}
export interface WrappedYears {
	user: { id?: number; username: string };
	years: YearActivity[];
}

export type RecordGroup = 'users' | 'forums' | 'projects' | 'studios' | 'comments' | 'time';
export interface RecordItem {
	label: string;
	value?: number;
	detail?: string;
	at?: string;
	user?: { id?: number; username?: string };
	project_id?: number;
	studio_id?: number;
	topic_id?: number;
	post_id?: number;
	last_post_id?: number;
	forum_id?: number;
}
export interface RecordOut {
	key: string;
	group: RecordGroup;
	title: string;
	description: string;
	caveat?: string;
	kind: 'ranking' | 'columns' | 'stat';
	unit?: string;
	headline?: { value: number | string; label: string; versus?: number; versus_label?: string; total?: number };
	items: RecordItem[];
	series?: Record<string, RecordItem[]>;
	computed_at: string;
	took_ms: number;
	cost: 'fast' | 'scan' | 'heavy';
}
export interface RecordList {
	data: RecordOut[];
	computed_at?: string;
}
