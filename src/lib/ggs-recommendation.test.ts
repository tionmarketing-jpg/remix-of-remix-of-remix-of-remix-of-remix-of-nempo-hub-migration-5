import { describe, expect, it } from 'vitest';
import { availableSlotsForService, buildRecommendationCatalog, cleanRecommendationText, eligibleStaffForService, recommendationDateAllowed, recommendationOrder, validateRecommendationResult, type RecommendationService } from '../../scripts/ggs-hair-studio/ggs-recommendation';
import { emptyOrderFields } from '../../scripts/ggs-hair-studio/order-message';
import { SCHEDULE_TEAM_GROUPS } from '../../scripts/ggs-hair-studio/team-data';
import type { GgsSchedule } from '../../scripts/ggs-hair-studio/jadwal';

const service = (over: Partial<RecommendationService> = {}): RecommendationService => ({
  id: 1, name: 'Kuku asli motif', category: 'Nail Art & Design', description: 'Motif sederhana',
  durationMinutes: 60, price: 75000, priceLabel: 'Rp75.000', audience: 'wanita', active: true, ...over,
});
const everyDay = [0, 1, 2, 3, 4, 5, 6];
const scheduleFor = (ids: string[], busy: string[] = []): GgsSchedule => ({
  stepMinutes: 60,
  staff: ids.map((id) => ({ id, weekdays: everyDay, from: '10:00', to: '20:00', busy })),
});
const now = new Date('2026-12-05T06:30:00Z');

describe('GGS treatment recommendation rules', () => {
  it('accepts real dates through day 30 and rejects past, impossible, or later dates', () => {
    expect(recommendationDateAllowed('2026-12-06', '2026-12-06')).toBe(true);
    expect(recommendationDateAllowed('2027-01-05', '2026-12-06')).toBe(true);
    expect(recommendationDateAllowed('2026-12-05', '2026-12-06')).toBe(false);
    expect(recommendationDateAllowed('2027-01-06', '2026-12-06')).toBe(false);
    expect(recommendationDateAllowed('2026-02-30', '2026-02-01')).toBe(false);
  });

  it('matches nail art to the Nailist, massage to therapists, and barber cuts to barbers', () => {
    expect(eligibleStaffForService('wanita', service()).map((member) => member.name)).toEqual(['Isma']);
    const massageStaff = eligibleStaffForService('wanita', service({ category: 'Massage Service', name: 'Full body massage 60 menit' }));
    expect(massageStaff.map((member) => member.name)).toEqual(['Anggi', 'Siti']);
    expect(massageStaff.map((member) => member.name)).not.toContain('Syifa');
    const barbers = eligibleStaffForService('pria', service({ audience: 'pria', category: 'Hair Cut', name: 'Dewasa (only cut)' }));
    expect(barbers.map((member) => member.name)).toEqual(['Sandi', 'Ahong', 'Arab', 'Risman']);
    expect(barbers.map((member) => member.name)).not.toContain('Deni');
  });

  it('requires consecutive free hours that cover the full treatment duration', () => {
    const schedule: GgsSchedule = { stepMinutes: 60, staff: [{ id: 'barber-1', weekdays: everyDay, from: '10:00', to: '14:00', busy: ['2026-12-06T11:00'] }] };
    expect(availableSlotsForService(schedule, 'barber-1', '2026-12-06', 60, now)).toEqual(['10:00', '12:00', '13:00']);
    expect(availableSlotsForService(schedule, 'barber-1', '2026-12-06', 90, now)).toEqual(['12:00']);
  });

  it('builds only bookable candidates and hides admin staff', () => {
    const ids = SCHEDULE_TEAM_GROUPS.flatMap((group) => group.members.map((member) => member.id));
    const catalog = buildRecommendationCatalog({
      studio: 'wanita', date: '2026-12-06', schedule: scheduleFor([...ids, 'hair-color', 'spa']), services: [service()], now,
    });
    expect(catalog.services).toHaveLength(1);
    expect(catalog.services[0]?.availability).toEqual([{ staffId: 'hair-styling', slots: Array.from({ length: 10 }, (_, index) => `${10 + index}:00`) }]);
    expect(catalog.staff.map((member) => member.name)).toEqual(['Isma']);
    expect(catalog.staff.map((member) => member.name)).not.toContain('Bela');
    expect(catalog.staff.map((member) => member.name)).not.toContain('Rosa');
  });

  it('rejects invented services, wrong employees, and occupied or unavailable hours', () => {
    const catalog = buildRecommendationCatalog({ studio: 'wanita', date: '2026-12-06', schedule: scheduleFor(['hair-styling', 'terapis']), services: [service()], now });
    const base = { serviceId: 1, staffId: 'hair-styling', time: '10:00', reason: 'Sesuai untuk motif kuku yang kamu inginkan.', preparation: 'Bawa referensi motif.' };
    expect(validateRecommendationResult({ recommendations: [
      base,
      { ...base, serviceId: 999 },
      { ...base, staffId: 'terapis' },
    ] }, catalog)).toHaveLength(1);
    expect(validateRecommendationResult({ recommendations: [{ ...base, time: '09:00' }] }, catalog)).toHaveLength(0);
    expect(validateRecommendationResult({ recommendations: [base] }, catalog)[0]?.staff.name).toBe('Isma');
  });

  it('removes stray non-Latin characters and avoids showing a cut-off final sentence', () => {
    const text = 'Perawatan ini sesuai untuk rambut bercabang. Karyawan ini menangani perawatan rambut dengan teliti. Bagian terakhir yang terpotong ක';
    expect(cleanRecommendationText(text)).toBe('Perawatan ini sesuai untuk rambut bercabang. Karyawan ini menangani perawatan rambut dengan teliti.');
    expect(cleanRecommendationText('Tips: bawa referensi motif ५')).toBe('Tips: bawa referensi motif');
  });

  it('carries the selected service, employee, schedule, and needs into the existing booking form', () => {
    const catalog = buildRecommendationCatalog({ studio: 'wanita', date: '2026-12-06', schedule: scheduleFor(['hair-styling']), services: [service()], now });
    const [recommendation] = validateRecommendationResult({ recommendations: [{ serviceId: 1, staffId: 'hair-styling', time: '10:00', reason: 'Sesuai untuk motif kuku.', preparation: 'Bawa referensi.' }] }, catalog);
    if (!recommendation) throw new Error('Expected a valid recommendation');
    const order = recommendationOrder(recommendation, 'Ingin nail art motif bunga yang sederhana');
    const fields = emptyOrderFields(order);
    expect(fields).toMatchObject({ studio: 'wanita', item: 'Kuku asli motif', staffId: 'hair-styling', date: '2026-12-06', time: '10:00' });
    expect(fields.notes).toContain('Ingin nail art motif bunga yang sederhana');
    expect(order.source).toBe('Rekomendasi Perawatan');
  });
});
