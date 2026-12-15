/* Public surface of the Awkward Age feature. Client component + pure helpers.
   Server-only loaders live in ./server (import them from server components and route handlers only). */
export { AwkwardAgeReader } from './components/AwkwardAgeReader';
export type { AwkwardAgeReaderProps } from './components/AwkwardAgeReader';
export { BookProgressCard } from './components/BookProgressCard';
export { BookBadges } from './components/BookBadges';
export { BookProfile } from './components/BookProfile';
export { summarizeBook, bookHref, sanitizeAt } from './summary';
export * from './catalog';
export type * from './types';
