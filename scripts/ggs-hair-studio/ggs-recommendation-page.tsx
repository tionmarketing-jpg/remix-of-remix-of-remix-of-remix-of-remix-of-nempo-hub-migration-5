import { useState, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, Clock, MessageCircle, Scissors, UserRound } from 'lucide-react';
import { jakartaToday } from './diskon';
import { scheduleNextDays } from './jadwal';
import { openGgsOrder } from './ggs-order-sheet';
import { recommendationOrder, type GgsRecommendation } from './ggs-recommendation';
import './ggs-recommendation.css';

type Result = { recommendations: GgsRecommendation[]; error?: string; reason?: string };

export function GgsRecommendationPage() {
  const today = jakartaToday();
  const lastDate = scheduleNextDays(today, 31)[30];
  const [studio, setStudio] = useState<'pria' | 'wanita'>('wanita');
  const [date, setDate] = useState(today);
  const [needs, setNeeds] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('/api/public/ggs-recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studio, date, needs }),
      });
      const data = await response.json() as Result;
      if (!response.ok) throw new Error(data.error || 'Rekomendasi belum bisa dibuat.');
      setResult(data);
    } catch (error) {
      setResult({ recommendations: [], error: error instanceof Error ? error.message : 'Rekomendasi belum bisa dibuat.' });
    } finally {
      setLoading(false);
    }
  };

  const changeStudio = (next: 'pria' | 'wanita') => { setStudio(next); setResult(null); };
  const changeDate = (next: string) => { setDate(next); setResult(null); };

  return <main className="ggs-advisor" data-studio={studio}>
    <section className="ggs-advisor__hero">
      <p className="ggs-advisor__eyebrow"><Scissors size={16} aria-hidden="true" /> Konsultasi GGS</p>
      <h1>Ceritakan kebutuhanmu.<br /><em>Kami bantu pilih perawatannya.</em></h1>
      <p>Dapatkan saran layanan, karyawan yang sesuai, dan jam kosong—tanpa perlu menebak dari daftar harga.</p>
      <div className="ggs-advisor__steps" aria-label="Cara mendapatkan rekomendasi">
        <span><b>1</b>Ceritakan kebutuhan</span><span><b>2</b>Pilih rekomendasi</span><span><b>3</b>Konfirmasi booking</span>
      </div>
    </section>

    <section className="ggs-advisor__workspace" aria-label="Formulir rekomendasi perawatan">
      <form className="ggs-advisor__form" onSubmit={submit}>
        <div className="ggs-advisor__form-head"><span>01</span><div><h2>Kebutuhan perawatanmu</h2><p>Semakin jelas ceritanya, semakin tepat sarannya.</p></div></div>
        <fieldset className="ggs-advisor__studio"><legend>Studio yang ingin dikunjungi</legend>
          <label><input type="radio" name="advisor-studio" checked={studio === 'wanita'} onChange={() => changeStudio('wanita')} /><span><strong>Cewek · Beauty</strong><small>Rambut, nail art, massage & perawatan</small></span></label>
          <label><input type="radio" name="advisor-studio" checked={studio === 'pria'} onChange={() => changeStudio('pria')} /><span><strong>Cowok · Barber</strong><small>Potong, styling & perawatan pria</small></span></label>
        </fieldset>
        <label className="ggs-advisor__field">Tanggal kunjungan
          <span className="ggs-advisor__input-icon"><CalendarDays size={18} aria-hidden="true" /><input required type="date" min={today} max={lastDate} value={date} onChange={(event) => changeDate(event.target.value)} /></span>
        </label>
        <label className="ggs-advisor__field">Apa yang kamu butuhkan?
          <textarea required minLength={10} maxLength={800} rows={5} value={needs} onChange={(event) => setNeeds(event.target.value)} placeholder={studio === 'wanita' ? 'Contoh: Rambutku kering dan bercabang. Aku ingin lebih halus, tapi tidak diwarnai. Sabtu ini punya waktu sekitar 2 jam.' : 'Contoh: Ingin potong rambut yang rapi untuk kerja, mudah ditata, sekalian pijat kepala kalau ada waktu.'} />
          <small>{needs.length}/800 · Jangan tulis nomor WhatsApp atau data pribadi.</small>
        </label>
        <button className="ggs-advisor__submit" type="submit" disabled={loading || needs.trim().length < 10}>
          <MessageCircle size={19} aria-hidden="true" />{loading ? 'Mencari pilihan terbaik…' : 'Buat rekomendasi'}<ArrowRight size={19} aria-hidden="true" />
        </button>
        <p className="ggs-advisor__privacy">Rekomendasi adalah saran awal, bukan diagnosis atau konfirmasi reservasi. Studio akan mengonfirmasi bookingmu.</p>
      </form>

      <div className="ggs-advisor__results" aria-live="polite" aria-busy={loading}>
        {loading && <div className="ggs-advisor__empty" role="status"><span className="ggs-advisor__loader" aria-hidden="true" /><h2>Mencocokkan kebutuhan dan jadwal…</h2><p>Kami memeriksa layanan, keahlian karyawan, durasi, dan jam yang masih kosong.</p></div>}
        {!loading && !result && <div className="ggs-advisor__empty"><CheckCircle2 size={32} aria-hidden="true" /><h2>Saran yang bisa langsung dipesan</h2><p>Hasilnya akan memuat harga, alasan pemilihan, karyawan, dan jam yang tersedia pada tanggal pilihanmu.</p></div>}
        {!loading && result?.error && <div className="ggs-advisor__empty ggs-advisor__empty--error" role="alert"><h2>Belum bisa membuat rekomendasi</h2><p>{result.error}</p><a href="/ggs-hair-studio/jadwal">Lihat jadwal manual <ArrowRight size={16} /></a></div>}
        {!loading && result && !result.error && result.recommendations.length === 0 && <div className="ggs-advisor__empty"><CalendarDays size={32} aria-hidden="true" /><h2>Belum ada pilihan yang cocok</h2><p>{result.reason === 'no-availability' ? 'Belum ada karyawan dengan jam yang cukup pada tanggal ini. Coba tanggal lain atau lihat jadwal manual.' : 'Coba jelaskan hasil yang kamu inginkan dengan lebih sederhana, atau pilih layanan langsung dari daftar harga.'}</p><a href="/ggs-hair-studio/jadwal">Pilih jadwal lain <ArrowRight size={16} /></a></div>}
        {!loading && result?.recommendations.map((recommendation, index) => <article className="ggs-advisor-card" key={`${recommendation.service.id}-${recommendation.staff.id}-${recommendation.time}`}>
          <div className="ggs-advisor-card__number">Pilihan {index + 1}</div>
          <div className="ggs-advisor-card__title"><div><p>{recommendation.service.category}</p><h2>{recommendation.service.name}</h2></div><strong>{recommendation.service.priceLabel}</strong></div>
          <p className="ggs-advisor-card__reason">{recommendation.reason}</p>
          <div className="ggs-advisor-card__facts">
            <span><Clock size={17} aria-hidden="true" />{recommendation.service.durationMinutes > 0 ? `${recommendation.service.durationMinutes} menit` : 'Durasi dikonfirmasi admin'}</span>
            <span><CalendarDays size={17} aria-hidden="true" />{recommendation.date} · {recommendation.time} WIB</span>
          </div>
          <div className="ggs-advisor-card__staff">
            <img src={`${import.meta.env.BASE_URL}${recommendation.staff.image.replace(/^\//, '')}`} alt={recommendation.staff.name} />
            <div><small>Karyawan yang sesuai</small><strong><UserRound size={16} aria-hidden="true" />{recommendation.staff.name}</strong><span>{recommendation.staff.role}</span></div>
          </div>
          {recommendation.preparation && <p className="ggs-advisor-card__tip"><strong>Tips persiapan:</strong> {recommendation.preparation}</p>}
          <button type="button" className="ggs-advisor-card__book" onClick={() => openGgsOrder(recommendationOrder(recommendation, needs))}>Pilih & booking <ArrowRight size={18} aria-hidden="true" /></button>
        </article>)}
      </div>
    </section>
  </main>;
}
