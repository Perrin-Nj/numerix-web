import type { components } from './schema';

type S = components['schemas'];

export type WorldId = S['WorldId'];
export type SkillId = S['SkillId'];
export type AnswerValue = S['AnswerValue'];
export type NodeState = S['NodeState'];
export type Outcome = S['Outcome'];
export type Reward = S['Reward'];
export type Child = S['Child'];
/** `kid_can_change_language` is BE-28: absent means allowed. */
export type ChildSettings = S['ChildSettings'] & { kid_can_change_language?: boolean };
export type World = S['World'];
export type Skill = S['Skill'];
export type Journey = S['Journey'];
export type JourneyNode = S['JourneyNode'];
export type Session = S['Session'];
export type Beat = S['Beat'];
export type Question = S['Question'];
export type QuestionKind = S['QuestionKind'];
export type QuestionItem = S['QuestionItem'];
export type QuestionVisual = S['QuestionVisual'];
export type MediaRef = S['MediaRef'];
/** `hero_fallback`: no asset matched the question, the server sent the generic world hero. Never shown as scene content. */
export type QuestionMedia = S['QuestionMedia'] & { hero_fallback?: boolean };
export type CreditItem = S['CreditItem'];
export type Narration = S['Narration'];
/**
 * The contract now leaves `correct_answer` out of a withheld first answer (`retry_available`). No web code sends
 * `attempt` yet, so every result still carries it; T046 (retry UX) drops this narrowing and reads `retry_available`.
 */
export type AnswerResult = Omit<S['AnswerResult'], 'correct_answer'> & { correct_answer: AnswerValue };
export type AnswerResultRaw = S['AnswerResult'];
export type MethodVisual = S['MethodVisual'];
export type SessionSummary = S['SessionSummary'];
export type Progress = S['Progress'];
export type Misconception = S['Misconception'];
export type Growth = S['Growth'];
export type WeeklyReport = S['WeeklyReport'];
export type Engagement = S['Engagement'];
export type StoryCard = S['StoryCard'];
export type DailyQuest = S['DailyQuest'];
export type Problem = S['Problem'];
export type ReviewDue = S['ReviewDue'];
export type AnswerRequest = S['AnswerRequest'];
/** 1 opts in to the second try, 2 is the second try; absent is the legacy full verdict. */
export type Attempt = NonNullable<AnswerRequest['attempt']>;
/** The hint endpoint tags its text: `retry_hint` in the second-try window, never the answer. */
export type HintResult = { hint: string; kind?: 'hint' | 'retry_hint' };

/**
 * All story worlds in display order. Screens that list worlds (settings, journey) iterate this.
 */
export const WORLD_IDS: WorldId[] = [
  'nature', 'espace', 'cuisine', 'sport', 'construction', 'medecine', 'science', 'echecs',
  'ocean', 'dinosaures', 'animaux', 'musique', 'transport', 'pirates', 'marche', 'meteo', 'robots', 'arts', 'hiver', 'jeux',
  'histoires', 'english', 'francais',
];

export type FeedItem = S['FeedItem'];
export type FeedPage = S['FeedPage'];
export type MediaItem = S['MediaItem'];
export type DiscoverItem = S['DiscoverItem'];
export type DiscoverPage = S['DiscoverPage'];
