export type RegularActivity = {
  name: string;
  sectionSlug: string;
  audience?: string;
  day: string;
  time: string;
  venue: string;
  path?: string;
};

export type ClubEvent = {
  name: string;
  date: string;
  time?: string;
  venue?: string;
  summary?: string;
  path?: string;
};

export const regularActivities: RegularActivity[] = [];

export const clubEvents: ClubEvent[] = [];
