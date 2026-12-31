import type { TopicDay } from './types';

/** A finished single lesson stays as day 1 of its plan, and the later days repeat its parts. */
export function isOverviewDay(day: TopicDay, days: readonly TopicDay[]): boolean {
  const [firstDay, ...laterDays] = days;
  const laterTitles = laterDays.flatMap(getTitles);
  return day === firstDay && laterTitles.length > 0 && isSameList(getTitles(day), laterTitles);
}

function getTitles(day: TopicDay): string[] {
  return day.subtopics.map((subtopic) => subtopic.title);
}

function isSameList(first: readonly string[], second: readonly string[]): boolean {
  return first.length === second.length && first.every((title, index) => title === second[index]);
}
