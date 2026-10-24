import { getWeekStartDate, getWeekDays, formatDisplayDate } from '../dateUtils';

describe('dateUtils', () => {
  describe('getWeekStartDate', () => {
    it('returns Monday as start of week', () => {
      // Wednesday Oct 21 2026
      const wed = new Date('2026-10-21T12:00:00');
      const start = getWeekStartDate(wed);
      expect(start).toBe('2026-10-19'); // Monday
    });

    it('returns same day if already Monday', () => {
      const mon = new Date('2026-10-19T12:00:00');
      const start = getWeekStartDate(mon);
      expect(start).toBe('2026-10-19');
    });

    it('returns previous Monday if Sunday', () => {
      const sun = new Date('2026-10-18T12:00:00');
      const start = getWeekStartDate(sun);
      expect(start).toBe('2026-10-12'); // previous Monday
    });
  });

  describe('getWeekDays', () => {
    it('returns 7 days starting Monday', () => {
      const weekStart = '2026-10-19';
      const days = getWeekDays(weekStart);
      expect(days).toHaveLength(7);
      expect(days[0].name).toBe('Monday');
      expect(days[0].dayOfWeek).toBe(1);
      expect(days[6].name).toBe('Sunday');
      expect(days[6].dayOfWeek).toBe(0); // Sunday maps to 0
    });

    it('maps dayOfWeek correctly for all days', () => {
      const weekStart = '2026-10-19';
      const days = getWeekDays(weekStart);
      // Mon(0) -> 1, Tue(1) -> 2, Wed(2) -> 3, Thu(3) -> 4, Fri(4) -> 5, Sat(5) -> 6, Sun(6) -> 0
      expect(days[0].dayOfWeek).toBe(1); // Monday
      expect(days[1].dayOfWeek).toBe(2); // Tuesday
      expect(days[2].dayOfWeek).toBe(3); // Wednesday
      expect(days[3].dayOfWeek).toBe(4); // Thursday
      expect(days[4].dayOfWeek).toBe(5); // Friday
      expect(days[5].dayOfWeek).toBe(6); // Saturday
      expect(days[6].dayOfWeek).toBe(0); // Sunday
    });
  });

  describe('formatDisplayDate', () => {
    it('formats date correctly', () => {
      const result = formatDisplayDate('2026-10-19');
      expect(result).toContain('Oct');
      expect(result).toContain('19');
    });
  });
});
