import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns zero for an on-time return', () => {
    const due = new Date('2026-12-10T12:00:00.000Z');
    expect(calculateFine(due, new Date('2026-12-10T12:00:00.000Z'), 2)).toBe(0);
  });

  it('charges for each late day', () => {
    const due = new Date('2026-12-10T12:00:00.000Z');
    const returned = new Date('2026-12-13T12:00:00.000Z');
    expect(calculateFine(due, returned, 2)).toBe(6);
  });
});
