import { createFileRoute } from '@tanstack/react-router';
import { NO_STORE_HEADERS } from '@/lib/fresh-content';
import bundledSchedule from '../../../../scripts/ggs-hair-studio/jadwal.json';
import bundledPria from '../../../../scripts/ggs-hair-studio/pricelist-pria.json';
import bundledWanita from '../../../../scripts/ggs-hair-studio/pricelist-wanita.json';
import { servicesFromPricelists, type PricelistSection } from '../../../../scripts/ggs-hair-studio/pricelist-services';
import { buildRecommendationCatalog, parsePricelistSections, parseRecommendationSchedule, recommendationDateAllowed, recommendationInputSchema } from '../../../../scripts/ggs-hair-studio/ggs-recommendation';
import { jakartaToday } from '../../../../scripts/ggs-hair-studio/diskon';
import type { GgsSchedule } from '../../../../scripts/ggs-hair-studio/jadwal';

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE_HEADERS });

export const Route = createFileRoute('/api/public/ggs-recommendation')({
  server: { handlers: {
    GET: () => json({ error: 'Gunakan formulir rekomendasi perawatan.' }, 405),
    POST: async ({ request }) => {
      const origin = request.headers.get('origin');
      if (!origin || origin !== new URL(request.url).origin) return json({ error: 'Permintaan tidak valid.' }, 403);
      const text = await request.text();
      if (text.length > 4000) return json({ error: 'Isian terlalu panjang.' }, 413);
      let body: unknown;
      try { body = JSON.parse(text); } catch { return json({ error: 'Isian tidak valid.' }, 400); }
      const parsed = recommendationInputSchema.safeParse(body);
      const now = new Date();
      if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? 'Periksa isian rekomendasi.' }, 400);
      if (!recommendationDateAllowed(parsed.data.date, jakartaToday(now))) return json({ error: 'Pilih tanggal hari ini sampai 30 hari ke depan.' }, 400);

      try {
        const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
        const { ggsBlobToken } = await import('@/lib/ggs-store.server');
        const token = ggsBlobToken();
        const secret = (await import('@/lib/runtime-secret.server')).kunciRuntime() || token;
        if (!secret) throw new Error('Missing runtime key');
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`ggs-recommendation:${secret}:${ip}`));
        const ipHash = Array.from(new Uint8Array(hash), (value) => value.toString(16).padStart(2, '0')).join('');
        let accepted: boolean;
        if (token) {
          const { consumeBlobRecommendationLimit } = await import('@/lib/ggs-store.server');
          accepted = await consumeBlobRecommendationLimit(token, ipHash, now.getTime());
        } else {
          const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
          const { data, error } = await supabaseAdmin.rpc('ggs_consume_recommendation_limit', { ip_hash: ipHash });
          if (error) throw error;
          accepted = Boolean(data);
        }
        if (!accepted) return json({ error: 'Kamu sudah meminta 5 rekomendasi dalam 15 menit. Coba lagi nanti atau pilih jadwal secara manual.' }, 429);

        let schedule = bundledSchedule as GgsSchedule;
        let pria = bundledPria as PricelistSection[];
        let wanita = bundledWanita as PricelistSection[];
        try {
          const { getGgsStore } = await import('@/lib/ggs-store.server');
          const store = await getGgsStore();
          const result = await store.from('ggs_cms').select('key, data').in('key', ['jadwal', 'layanan']);
          if (result.error) throw result.error;
          for (const row of result.data ?? []) {
            if (row.key === 'jadwal') schedule = parseRecommendationSchedule(row.data) ?? schedule;
            if (row.key === 'layanan' && row.data && typeof row.data === 'object') {
              const live = row.data as { pria?: unknown; wanita?: unknown };
              pria = parsePricelistSections(live.pria) ?? pria;
              wanita = parsePricelistSections(live.wanita) ?? wanita;
            }
          }
        } catch {
          // Bundled content remains available when the live CMS cannot be reached.
        }
        const services = servicesFromPricelists(pria, wanita);
        const catalog = buildRecommendationCatalog({ ...parsed.data, schedule, services, now });
        if (!catalog.services.length) return json({ recommendations: [], studio: catalog.studio, date: catalog.date, reason: 'no-availability' });
        const { mintaRekomendasiGgs } = await import('@/lib/ggs-recommendation.server');
        const answer = await mintaRekomendasiGgs(catalog, parsed.data.needs);
        if (!answer.ok) return json({ error: answer.error }, answer.status);
        return json({ recommendations: answer.recommendations, studio: catalog.studio, date: catalog.date });
      } catch {
        return json({ error: 'Rekomendasi belum tersedia. Coba lagi sebentar.' }, 503);
      }
    },
  } },
});
