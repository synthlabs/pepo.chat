import { m as msgs } from '$lib/paraglide/messages';

export type FeatureId = 'chat' | 'channels' | 'app' | 'events' | 'translation' | 'themes';
export type FeatureTriggerId = 'emotes' | 'channels' | 'app' | 'translation' | 'replies' | 'events' | 'notifications' | 'themes';

export interface FeatureDetails {
	side: 'left' | 'right';
	title: () => string;
	intro: () => string;
	available: readonly (() => string)[];
	planned: readonly (() => string)[];
}

export interface FeatureTrigger {
	id: FeatureTriggerId;
	feature: FeatureId;
	label: () => string;
	n?: number;
}

export const FEATURES: Record<FeatureId, FeatureDetails> = {
	chat: {
		side: 'right',
		title: msgs.feature_group_chat_label,
		intro: msgs.feature_group_chat_blurb,
		available: [msgs.hero_feature_emotes, msgs.feature_chat_emote_tools, msgs.feature_chat_session_history],
		planned: [msgs.feature_chat_reply_threads, msgs.feature_chat_history, msgs.feature_chat_decorations, msgs.feature_chat_user_cards, msgs.feature_chat_modes]
	},
	channels: {
		side: 'left',
		title: msgs.feature_group_channels_label,
		intro: msgs.feature_group_channels_blurb,
		available: [msgs.feature_channels_following, msgs.feature_channels_filter, msgs.feature_channels_live_sorting],
		planned: [msgs.feature_channels_favorites, msgs.feature_channels_live_notifications, msgs.feature_channels_groups]
	},
	app: {
		side: 'left',
		title: msgs.feature_group_app_label,
		intro: msgs.feature_group_app_blurb,
		available: [msgs.feature_app_platforms, msgs.hero_feature_open_source, msgs.feature_app_autoupdater, msgs.feature_app_preferences],
		planned: [msgs.feature_app_mentions, msgs.feature_app_accounts, msgs.feature_app_youtube]
	},
	events: {
		side: 'right',
		title: msgs.feature_group_events_label,
		intro: msgs.feature_group_events_blurb,
		available: [],
		planned: [msgs.feature_events_activity, msgs.feature_events_moderation, msgs.feature_events_deleted_messages, msgs.feature_events_support_activity]
	},
	translation: {
		side: 'right',
		title: msgs.feature_group_translation_label,
		intro: msgs.feature_group_translation_blurb,
		available: [msgs.feature_translation_automatic],
		planned: [msgs.feature_translation_on_demand, msgs.feature_translation_more_languages]
	},
	themes: {
		side: 'left',
		title: msgs.feature_group_themes_label,
		intro: msgs.feature_group_themes_blurb,
		available: [msgs.feature_themes_modes],
		planned: [msgs.feature_themes_custom, msgs.feature_themes_import_export, msgs.feature_themes_presets, msgs.feature_themes_editor]
	}
};

export const SHIPPED_CALLOUTS: readonly FeatureTrigger[] = [
	{ id: 'emotes', feature: 'chat', n: 1, label: msgs.demo_callout_emotes },
	{ id: 'channels', feature: 'channels', n: 2, label: msgs.demo_callout_channels },
	{ id: 'app', feature: 'app', n: 3, label: msgs.demo_callout_app },
	{ id: 'translation', feature: 'translation', n: 4, label: msgs.feature_group_translation_label }
];

export const PLANNED_CALLOUTS: readonly FeatureTrigger[] = [
	{ id: 'replies', feature: 'chat', label: msgs.demo_planned_replies },
	{ id: 'events', feature: 'events', label: msgs.demo_planned_events },
	{ id: 'notifications', feature: 'app', label: msgs.demo_planned_notifications },
	{ id: 'themes', feature: 'themes', label: msgs.demo_planned_themes }
];

export const FEATURE_CALLOUTS = [...SHIPPED_CALLOUTS, ...PLANNED_CALLOUTS];
