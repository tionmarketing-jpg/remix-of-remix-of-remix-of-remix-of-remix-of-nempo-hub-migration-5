import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NEMPO_CONSULT_URL } from "@/lib/contact";
import { digitalOfferOrderUrl } from "@/data/home-digital-offers";
import page1 from "@/assets/digital-preview/menu-pdf-page-1.webp.asset.json";
import page2 from "@/assets/digital-preview/menu-pdf-page-2.webp.asset.json";
import page3 from "@/assets/digital-preview/menu-pdf-page-3.webp.asset.json";
import page4 from "@/assets/digital-preview/menu-pdf-page-4.webp.asset.json";
import pdf from "@/assets/digital-preview/dapur-ambu-menu.pdf.asset.json";

const pages = [
  { image: page1.url, title: "Dapur Ambu · Masakan Sunda" },
  { image: page2.url, title: "Sangu & Lauk" },
  { image: page3.url, title: "Sayur & Sambel" },
  { image: page4.url, title: "Jajanan & Inuman" },
];
const title = "Preview Menu PDF Dapur Ambu — Nempo.id Creative Company";
const description = "Lihat contoh Menu PDF empat halaman untuk Dapur Ambu, dengan desain masakan Sunda, daftar menu dan harga. Unduh contoh dari Nempo.id.";

export const Route = createFileRoute("/preview/menu-pdf")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MenuPdfPreview,
});

function MenuPdfPreview() {
  const [current, setCurrent] = useState(0);
  const page = pages[current];
  if (!page) return null;
  return (
    <div className="public-digital-preview min-h-dvh bg-pv-ink text-pv-ink-foreground">
      <header className="border-b border-pv-ink-foreground/15">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Button asChild variant="ghost" size="sm"><Link to="/" hash="layanan-nempo"><ArrowLeft />Kembali</Link></Button>
          <p className="text-xs text-pv-bronze-soft">Preview Menu PDF · 4 halaman</p>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-7 sm:px-6">
        <div className="mb-6 text-center"><h1 className="text-3xl font-bold">Dapur Ambu</h1><p className="mt-2 text-sm opacity-75">Masakan Sunda · Contoh desain menu</p></div>
        <div className="mb-4 flex justify-center gap-2" role="group" aria-label="Pilih halaman PDF">
          {pages.map((item, index) => <Button key={item.title} variant={current === index ? "secondary" : "ghost"} aria-pressed={current === index} onClick={() => setCurrent(index)}>Hal. {index + 1}</Button>)}
        </div>
        <figure><img src={page.image} alt={`Halaman ${current + 1}: ${page.title}`} width={962} height={1360} decoding="async" className="h-auto w-full" /><figcaption className="mt-3 text-center text-xs text-pv-bronze-soft">{current + 1} / 4 · {page.title}</figcaption></figure>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="secondary"><a href={pdf.url} download="contoh-menu-dapur-ambu.pdf"><Download />Unduh contoh PDF</a></Button>
          <Button asChild variant="secondary"><a href={digitalOfferOrderUrl(NEMPO_CONSULT_URL, "menu-pdf")} target="_blank" rel="noopener noreferrer">Pesan Menu PDF<ArrowUpRight /></a></Button>
        </div>
        <p className="mt-5 text-center text-xs opacity-75">Nama usaha, menu, dan harga makanan hanya contoh. Desain menu oleh Nempo.id Creative Company.</p>
      </main>
    </div>
  );
}