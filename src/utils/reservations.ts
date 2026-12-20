type EventInformation = {
  id: string;
  name: string;
  startsAt?: string | null;
  venue?: string | null;
};

export type OpenReservationEvent = EventInformation & {
  reservationType: 'capacity' | 'tables';
  amountHellers: number;
  unit: 'team' | 'person';
  remainingPlaces: number;
  registrationOpen: true;
  showFee: boolean;
};

export type ReservationEvent = OpenReservationEvent | (EventInformation & {
  registrationOpen: false;
});

const api = (import.meta.env.PUBLIC_RESERVATIONS_API ?? 'https://nuc.tail35ef60.ts.net:10000').replace(/\/$/, '');

export const paymentsEndpoint = `${api}/api/v1/payments`;
export const reservationMoney = new Intl.NumberFormat('cs-CZ', {
  style: 'currency', currency: 'CZK', minimumFractionDigits: 0,
});
export const pragueDate = new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeZone: 'Europe/Prague' });
export const pragueTime = new Intl.DateTimeFormat('cs-CZ', { timeStyle: 'short', timeZone: 'Europe/Prague' });

export function fetchReservationEvents(calendar?: false): Promise<OpenReservationEvent[]>;
export function fetchReservationEvents(calendar: true): Promise<ReservationEvent[]>;
export async function fetchReservationEvents(calendar = false): Promise<ReservationEvent[]> {
  const response = await fetch(`${api}/api/v1/events${calendar ? '?calendar=true' : ''}`, {
    cache: 'no-store', signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('Dostupnost akcí se nepodařilo načíst.');
  return response.json();
}

export function formatRemainingPlaces(remaining: number | null | undefined): string {
  if (remaining == null) return '';
  if (remaining === 0) return 'Obsazeno';
  if (remaining === 1) return 'Zbývá 1 místo.';
  return remaining <= 4 ? `Zbývají ${remaining} místa.` : `Zbývá ${remaining} míst.`;
}

export type TablePlan = {
  registrationOpen: boolean;
  layout: { areas: { row: number; column: number; rows: number; columns: number }[]; labels: { row: number; column: number; text: string }[] };
  tables: { id: string; label: string; row: number; column: number; capacity: number; remainingPlaces: number }[];
};
export async function fetchTablePlan(eventId: string): Promise<TablePlan> {
  const response = await fetch(`${api}/api/v1/events/${encodeURIComponent(eventId)}/tables`, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('Plánek se nepodařilo načíst.');
  return response.json();
}
