import { z } from 'zod';
import { publicSchedule, scheduleForDay, scheduleSlotTimes, type GgsSchedule } from './jadwal';
import { SCHEDULE_TEAM_GROUPS, type TeamMember } from './team-data';
import type { GgsOrder } from './order-message';
import type { PricelistSection, PricelistService } from './pricelist-services';

export const recommendationInputSchema = z.object({
  studio: z.enum(['pria', 'wanita']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  needs: z.string().trim().min(10, 'Ceritakan kebutuhanmu minimal 10 karakter.').max(800, 'Cerita terlalu panjang; maksimal 800 karakter.'),
});
export type GgsRecommendationInput = z.infer<typeof recommendationInputSchema>;

const scheduleSchema = z.object({
  stepMinutes: z.number().int().min(15).max(240),
  staff: z.array(z.object({
    id: z.string().min(1).max(40),
    weekdays: z.array(z.number().int().min(0).max(6)).max(7),
    from: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    to: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    off: z.array(z.string()).max(400).optional(),
    busy: z.array(z.string()).max(2000).optional(),
  })).max(100),
});

const pricelistSchema = z.array(z.object({
  group: z.string().max(80),
  title: z.string().min(1).max(120),
  items: z.array(z.array(z.string().max(300)).min(2).max(3)).max(500),
  note: z.string().max(500).optional(),
})).max(50);

export const parseRecommendationSchedule = (value: unknown): GgsSchedule | null => {
  const parsed = scheduleSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};

export const parsePricelistSections = (value: unknown): PricelistSection[] | null => {
  const parsed = pricelistSchema.safeParse(value);
  return parsed.success ? parsed.data as PricelistSection[] : null;
};

/** Real calendar dates from today through the next thirty days can be recommended. */
export function recommendationDateAllowed(date: string, today: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return false;
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return false;
  const days = Math.round((parsed.getTime() - new Date(`${today}T12:00:00Z`).getTime()) / 86400000);
  return days >= 0 && days <= 30;
}

export type RecommendationService = Pick<PricelistService,
  'id' | 'name' | 'category' | 'description' | 'durationMinutes' | 'price' | 'priceLabel' | 'audience' | 'active'>;

const normalized = (value: string) => value.toLowerCase().replace(/[\s_-]/g, '');
const serviceText = (service: Pick<RecommendationService, 'name' | 'category' | 'description'>) =>
  `${service.category} ${service.name} ${service.description}`.toLowerCase();

/** Match a service to the team roles that actually perform it; admin-only staff never appear here. */
export function eligibleStaffForService(
  studio: 'pria' | 'wanita',
  service: Pick<RecommendationService, 'name' | 'category' | 'description'>,
  groups = SCHEDULE_TEAM_GROUPS,
): TeamMember[] {
  const members = groups.find((group) => group.id === studio)?.members ?? [];
  const text = serviceText(service);
  let role: 'barber' | 'terapis' | 'nailist' | 'hairstylist';
  if (studio === 'pria') {
    role = /pijat|massage|masker|facial|creambath|keramas|reflex|bekam|kerok/.test(text) ? 'terapis' : 'barber';
  } else if (/nail|kuku|menipedi|manicure|pedicure/.test(text)) {
    role = 'nailist';
  } else if (/massage|reflex|pijat|bekam|kerok|body treatment|face treatment|wajah|waxing|ratus|scrub|lulur|ketiak|badan/.test(text)) {
    role = 'terapis';
  } else {
    role = 'hairstylist';
  }
  return members.filter((member) => normalized(member.role).includes(role));
}

/** A start time is valid only when every hour needed for the treatment is free and inside the shift. */
export function availableSlotsForService(
  schedule: GgsSchedule,
  staffId: string,
  date: string,
  durationMinutes: number,
  now = new Date(),
) {
  const day = scheduleForDay(schedule, staffId, date, now);
  if (day.status === 'libur') return [];
  const allSlots = scheduleSlotTimes(day.from, day.to, schedule.stepMinutes);
  const free = new Set(day.slots);
  const required = Math.max(1, Math.ceil(Math.max(0, durationMinutes) / schedule.stepMinutes));
  return day.slots.filter((start) => {
    const index = allSlots.indexOf(start);
    const needed = allSlots.slice(index, index + required);
    return index >= 0 && needed.length === required && needed.every((time) => free.has(time));
  });
}

export type RecommendationAvailability = { staffId: string; slots: string[] };
export type RecommendationCatalogService = RecommendationService & { availability: RecommendationAvailability[] };
export type RecommendationCatalogStaff = {
  id: string;
  name: string;
  role: string;
  image: string;
  expertise: string;
  note: string;
};
export type GgsRecommendationCatalog = {
  studio: 'pria' | 'wanita';
  date: string;
  services: RecommendationCatalogService[];
  staff: RecommendationCatalogStaff[];
};

export function buildRecommendationCatalog(input: {
  studio: 'pria' | 'wanita';
  date: string;
  schedule: GgsSchedule;
  services: RecommendationService[];
  now?: Date;
}): GgsRecommendationCatalog {
  const now = input.now ?? new Date();
  const schedule = publicSchedule(input.schedule);
  const members = SCHEDULE_TEAM_GROUPS.find((group) => group.id === input.studio)?.members ?? [];
  const services: RecommendationCatalogService[] = [];
  for (const service of input.services) {
    if (!service.active || service.audience !== input.studio) continue;
    const availability = eligibleStaffForService(input.studio, service)
      .map((member) => ({ staffId: member.id, slots: availableSlotsForService(schedule, member.id, input.date, service.durationMinutes, now) }))
      .filter((entry) => entry.slots.length > 0);
    if (availability.length) services.push({ ...service, availability });
  }
  const used = new Set(services.flatMap((service) => service.availability.map((entry) => entry.staffId)));
  const staff = members.filter((member) => used.has(member.id)).map((member) => ({
    id: member.id,
    name: member.name ?? member.role,
    role: member.role,
    image: member.image,
    expertise: member.service,
    note: member.note,
  }));
  return { studio: input.studio, date: input.date, services, staff };
}

export const aiRecommendationResultSchema = z.object({
  recommendations: z.array(z.object({
    serviceId: z.number().int().positive(),
    staffId: z.string().min(1).max(40),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    reason: z.string().trim().min(5).max(300),
    preparation: z.string().trim().max(240),
  })).max(3),
});

export type GgsRecommendation = {
  service: RecommendationService;
  staff: Omit<RecommendationCatalogStaff, 'expertise'>;
  date: string;
  time: string;
  reason: string;
  preparation: string;
};

/** Keep customer-facing prose readable even if a model emits a stray non-Latin character or cuts a sentence. */
export function cleanRecommendationText(value: string) {
  const cleaned = value.normalize('NFKC')
    .replace(/[^\p{Script=Latin}0-9\p{Punctuation}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < 80 || /[.!?]$/.test(cleaned)) return cleaned;
  const lastStop = Math.max(cleaned.lastIndexOf('.'), cleaned.lastIndexOf('!'), cleaned.lastIndexOf('?'));
  if (lastStop >= 80) return cleaned.slice(0, lastStop + 1);
  return `${cleaned.replace(/\s+\S+$/, '')}.`;
}

/** Ignore invented or unavailable model choices and enrich valid IDs from the authoritative catalog. */
export function validateRecommendationResult(value: unknown, catalog: GgsRecommendationCatalog): GgsRecommendation[] {
  const parsed = aiRecommendationResultSchema.safeParse(value);
  if (!parsed.success) return [];
  const services = new Map(catalog.services.map((service) => [service.id, service]));
  const staff = new Map(catalog.staff.map((member) => [member.id, member]));
  const seenServices = new Set<number>();
  const seenAssignments = new Set<string>();
  const valid: GgsRecommendation[] = [];
  for (const recommendation of parsed.data.recommendations) {
    const candidate = services.get(recommendation.serviceId);
    const member = staff.get(recommendation.staffId);
    const availability = candidate?.availability.find((entry) => entry.staffId === recommendation.staffId);
    const assignment = `${recommendation.staffId}:${recommendation.time}`;
    if (!candidate || !member || !availability?.slots.includes(recommendation.time) ||
        seenServices.has(candidate.id) || seenAssignments.has(assignment)) continue;
    seenServices.add(candidate.id);
    seenAssignments.add(assignment);
    const { availability: _availability, ...service } = candidate;
    valid.push({
      service,
      staff: { id: member.id, name: member.name, role: member.role, image: member.image, note: member.note },
      date: catalog.date,
      time: recommendation.time,
      reason: cleanRecommendationText(recommendation.reason),
      preparation: cleanRecommendationText(recommendation.preparation),
    });
  }
  return valid;
}

export function recommendationOrder(recommendation: GgsRecommendation, needs: string): GgsOrder {
  return {
    kind: 'layanan',
    studio: recommendation.service.audience,
    item: recommendation.service.name,
    category: recommendation.service.category,
    price: recommendation.service.priceLabel,
    ...(recommendation.service.durationMinutes > 0 ? { duration: `${recommendation.service.durationMinutes} menit` } : {}),
    staffId: recommendation.staff.id,
    date: recommendation.date,
    time: recommendation.time,
    notes: `Kebutuhan dari konsultasi: ${needs.trim()}`.slice(0, 500),
    source: 'Rekomendasi Perawatan',
  };
}
