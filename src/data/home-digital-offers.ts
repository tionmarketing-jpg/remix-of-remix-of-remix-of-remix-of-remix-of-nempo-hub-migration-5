import { WEB_PROJECTS } from "@/data/web-development";

export const HOME_DIGITAL_OFFERS = [
  {
    id: "link-bio", title: "Link Bio", label: "Satu link, semua tujuan",
    description: "Biar pelanggan langsung menemukan katalog, WhatsApp, lokasi, dan media sosial bisnismu.",
    price: WEB_PROJECTS.find((project) => project.id === "link-bio")?.price ?? null,
    billing: "per bulan", preview: "/preview/link-bio", items: ["Profil & tautan bisnis", "Katalog singkat", "Statistik kunjungan"],
  },
  {
    id: "menu-digital", title: "Menu Digital", label: "Menu usahamu, dalam satu situs",
    description: "Situs menu café atau resto yang mudah dibuka dari tautan, lengkap dengan foto produk dan harga.",
    price: 49_000, billing: "per bulan", preview: "/preview/menu-digital", items: ["Situs menu siap dibagikan", "Foto & daftar menu", "Harga mudah diperbarui"],
  },
  {
    id: "menu-pdf", title: "Menu PDF", label: "Menu rapi, siap dibagikan",
    description: "Daftar menu dengan tampilan sesuai identitas usahamu, praktis untuk dikirim kepada pelanggan.",
    price: 99_000, billing: "sekali buat · mulai dari", preview: "/preview/menu-pdf", items: ["Desain sesuai brand", "Daftar menu & harga", "File PDF siap dibagikan"],
  },
] as const;

export function digitalOfferOrderUrl(base: string, offerId: string) {
  const offer = HOME_DIGITAL_OFFERS.find((item) => item.id === offerId);
  if (!offer) return base;
  const url = new URL(base);
  const price = offer.price === null ? "Saya ingin konsultasi harga dan kebutuhannya." : `Harga Rp${offer.price.toLocaleString("id-ID")} ${offer.billing}.`;
  url.searchParams.set("text", `Halo Nempo, saya tertarik ${offer.title}. ${price}`);
  return url.toString();
}