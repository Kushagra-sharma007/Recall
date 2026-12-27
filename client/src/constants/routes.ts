export const ROUTES = {
  TODAY: '/',
  LOGIN: '/login',
  SIGN_UP: '/signup',
  SETUP: '/setup',
  TOPICS: '/topics',
  ADD_TOPIC: '/topics/new',
  TOPIC: '/topics/:topicId',
  LESSON: '/topics/:topicId/days/:dayNumber',
  SESSION: '/session',
  STARRED: '/starred',
  SETTINGS: '/settings',
} as const;
