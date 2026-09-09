export type VenueDetails = {
  equipment?: readonly string[];
  uses?: readonly string[];
  rental?: string;
};

export const venueDetailsBySlug: Record<string, VenueDetails> = {
  telocvicna: {},
  'antukove-hriste': {},
  'fotbalove-hriste': {},
};
