export type ReservationEvent = {
  id: string;
  name: string;
  amountHellers: number;
  unit: 'team' | 'person';
  isDefault: boolean;
  remainingPlaces?: number | null;
  registrationOpen?: boolean;
  showFee?: boolean;
  requiresEmail?: boolean;
  startsAt?: string | null;
  venue?: string | null;
  privacyNoticeUrl?: string | null;
};

const api = (import.meta.env.PUBLIC_RESERVATIONS_API ?? 'https://nuc.tail35ef60.ts.net:10000').replace(/\/$/, '');

export const paymentsEndpoint = `${api}/api/v1/payments`;
export const reservationMoney = new Intl.NumberFormat('cs-CZ', {
  style: 'currency', currency: 'CZK', minimumFractionDigits: 0,
});
export const pragueDate = new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeZone: 'Europe/Prague' });
export const pragueTime = new Intl.DateTimeFormat('cs-CZ', { timeStyle: 'short', timeZone: 'Europe/Prague' });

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
