export const DINING_HALL_CLOSING_TIME = '19:00';

export function makeTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 12; hour < 19; hour++) {
    slots.push(`${hour}:00`);
    slots.push(`${hour}:30`);
  }
  return slots;
}