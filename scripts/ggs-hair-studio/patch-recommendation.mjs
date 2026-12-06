// Customer needs → AI-selected real services and available staff, then the shared booking form.
// Usage: node patch-recommendation.mjs <ggs-visit app dir>
import fs from 'node:fs';
import path from 'node:path';
const app = process.argv[2];
for (const name of ['ggs-recommendation.ts', 'ggs-recommendation-page.tsx', 'ggs-recommendation.css']) {
  fs.copyFileSync(new URL(`./${name}`, import.meta.url), path.join(app, 'src', name));
}
const file = path.join(app, 'src/App.tsx');
let source = fs.readFileSync(file, 'utf8');
const swap = (from, to) => {
  const count = source.split(from).length - 1;
  if (count !== 1) throw new Error(`patch-recommendation: expected one match, found ${count}: ${from.slice(0, 90)}`);
  source = source.replace(from, to);
};
swap("import { GgsBookingForm } from './ggs-booking-page';\n",
  "import { GgsBookingForm } from './ggs-booking-page';\nimport { GgsRecommendationPage } from './ggs-recommendation-page';\n");
swap('        <Route path="/book">\n',
  '        <Route path="/rekomendasi">\n          <GgsRecommendationPage />\n        </Route>\n        <Route path="/book">\n');
swap("  { label: 'Booking', href: '/book', hairstyle: 'pixie', tone: 'quick-tone-gold' },",
  "  { label: 'Booking', href: '/book', hairstyle: 'pixie', tone: 'quick-tone-gold' },\n  { label: 'Rekomendasi', href: '/rekomendasi', hairstyle: 'longLayers', tone: 'quick-tone-rose' },");
// Keep the shortcut in the same custom-photo icon family as Booking and Jadwal, not a hairstyle drawing.
swap("(item.href === '/book' || item.href === '/jadwal') ? ' ggs-menu-booking' : ''",
  "(item.href === '/book' || item.href === '/jadwal' || item.href === '/rekomendasi') ? ' ggs-menu-booking' : ''");
swap("item.href === '/book' || item.href === '/jadwal' || item.href === '/voucher'",
  "item.href === '/book' || item.href === '/jadwal' || item.href === '/rekomendasi' || item.href === '/voucher'");
swap("(item.href === '/book' || item.href === '/jadwal') ? 'booking-pink-calendar.webp'",
  "(item.href === '/book' || item.href === '/jadwal' || item.href === '/rekomendasi') ? 'booking-pink-calendar.webp'");
fs.writeFileSync(file, source);
console.log('GGS AI recommendation page added');
