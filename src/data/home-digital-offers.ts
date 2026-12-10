import { WEB_PROJECTS } from "@/data/web-development";

export const HOME_DIGITAL_OFFERS = [
  {
    id: "link-bio", title: "Link Bio", label: "Satu link, semua tujuan",
    description: "Profil usaha, menu berfoto, promo, dan informasi pelanggan dalam satu halaman seperti Kopi Karsa.",
    price: WEB_PROJECTS.find((project) => project.id === "link-bio")?.price ?? null,
    billing: "per bulan", preview: "/preview/link-bio", items: ["Logo, profil & tautan usaha", "Menu berfoto & harga", "Promo & galeri foto", "Ulasan, jam buka & FAQ"],
  },
  {
    id: "menu-digital", title: "Menu Digital", label: "Menu usahamu, dalam satu situs",
    description: "Situs menu berfoto dengan pilihan kategori, promo, dan paket menu seperti Sushi Nami.",
    price: 49_000, billing: "per bulan", preview: "/preview/menu-digital", items: ["Logo & nama usaha", "Kategori menu & navigasi", "Foto, deskripsi & harga", "Promo & paket bundling"],
  },
  {
    id: "menu-pdf", title: "Menu PDF", label: "Menu rapi, siap dibagikan",
    description: "Menu empat halaman dengan sampul, daftar makanan, dan minuman seperti Dapur Ambu.",
    price: 99_000, billing: "sekali buat · mulai dari", preview: "/preview/menu-pdf", items: ["Sampul & identitas usaha", "Menu makanan & minuman", "Daftar harga · 4 halaman", "File PDF untuk diunduh"],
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