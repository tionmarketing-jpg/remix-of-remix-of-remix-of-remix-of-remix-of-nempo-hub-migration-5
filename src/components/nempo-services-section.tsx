import { ArrowUpRight, Check, Eye, FileText, Globe, Link2, MessageCircle, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { NEMPO_CONSULT_URL } from "@/lib/contact";
import { HOME_DIGITAL_OFFERS, digitalOfferOrderUrl } from "@/data/home-digital-offers";
import bioCover from "@/assets/digital-preview/linkbio-cup-poster.webp.asset.json";
import bioLogo from "@/assets/digital-preview/linkbio-logo-kopi-karsa.webp.asset.json";
import menuFood from "@/assets/digital-preview/bukumenu-float-promo-salmon.webp.asset.json";
import menuLogo from "@/assets/digital-preview/bukumenu-logo.webp.asset.json";
import pdfCover from "@/assets/digital-preview/menu-pdf-cover.webp.asset.json";

const icons = { "link-bio": Link2, "menu-digital": Globe, "menu-pdf": FileText };

export function NempoServicesSection() {
  return (
    <section id="layanan-nempo" data-no-deer aria-labelledby="layanan-nempo-title" className="home-section-service-directory border-y border-border py-7 sm:py-9">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Rocket aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} /></span>
        <div className="min-w-0 flex-1">
          <h2 id="layanan-nempo-title" className="text-base font-extrabold leading-tight text-foreground">Paket Digital Usahamu</h2>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-muted-foreground">Link Bio, Menu Digital & Menu PDF · siap membawa usahamu lebih dekat ke pelanggan.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {HOME_DIGITAL_OFFERS.map((offer, index) => {
          const Icon = icons[offer.id];
          return (
            <article key={offer.id} data-offer={offer.id} className={`nempo-offer-frame flex min-w-0 flex-col rounded-lg bg-card p-5 text-card-foreground sm:p-6 ${index === 1 ? "nempo-offer-featured" : ""}`}>
              <span aria-hidden="true" className="nempo-offer-ring" />
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className={`grid h-12 w-12 place-items-center rounded-lg ${index === 0 ? "bg-primary/10 text-primary" : index === 1 ? "bg-secondary text-secondary-foreground" : "bg-accent text-accent-foreground"}`}><Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.8} /></span>
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">0{index + 1}</span>
              </div>
              <p className="text-xs font-semibold text-primary">{offer.label}</p>
              <h3 className="mt-1 text-xl font-extrabold leading-tight"><Link to={offer.preview} className="transition-colors hover:text-primary">{offer.title}</Link></h3>
              <Link to={offer.preview} aria-label={`Lihat preview ${offer.title}`} className={`nempo-offer-preview -mx-5 mt-4 block overflow-hidden sm:-mx-6 ${offer.id === "link-bio" ? "nempo-offer-preview-bio" : offer.id === "menu-digital" ? "nempo-offer-preview-menu" : "nempo-offer-preview-pdf"}`}>
                {offer.id === "link-bio" ? (
                  <div className="relative h-full">
                    <img src={bioCover.url} alt="Cuplikan Link Bio Kopi Karsa" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-card/95 px-3 py-2"><img src={bioLogo.url} alt="" className="h-8 w-8 rounded-full object-cover" /><div className="min-w-0"><p className="text-xs font-bold">Kopi Karsa</p><p className="text-[10px] text-muted-foreground">Profil · Menu · WhatsApp</p></div><ArrowUpRight aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 text-primary" /></div>
                  </div>
                ) : offer.id === "menu-digital" ? (
                  <div className="relative flex h-full items-center gap-2 px-3"><div className="relative z-10 w-2/5"><img src={menuLogo.url} alt="" className="mb-2 h-9 w-9 rounded-full" /><p className="text-sm font-extrabold">Sushi Nami</p><p className="mt-1 text-[10px] opacity-75">Menu berfoto<br />Promo · Sushi · Ramen</p></div><img src={menuFood.url} alt="Cuplikan menu Salmon Lovers Sushi Nami" loading="lazy" className="h-full min-w-0 flex-1 object-contain" /></div>
                ) : (
                  <div className="relative h-full"><img src={pdfCover.url} alt="Cuplikan Menu PDF Dapur Ambu" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-center" /><div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-card/95 px-3 py-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><FileText aria-hidden="true" className="h-4 w-4" /></span><div className="min-w-0"><p className="text-xs font-bold">Dapur Ambu</p><p className="text-[10px] text-muted-foreground">Masakan Sunda · Menu PDF</p></div><ArrowUpRight aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 text-primary" /></div></div>
                )}
              </Link>
              <p className="mt-3 min-h-20 text-sm leading-relaxed text-muted-foreground">{offer.description}</p>
              <div className="my-5 border-y border-border py-4">
                <p className="text-3xl font-extrabold leading-tight text-foreground">{offer.price === null ? "Konsultasi harga" : `Rp${offer.price.toLocaleString("id-ID")}`}</p>
                <p className="mt-1 text-xs text-muted-foreground">{offer.price === null ? "Sesuai kebutuhan menu usahamu" : offer.billing}</p>
              </div>
              <ul className="mb-6 flex-1 space-y-2.5">
                {offer.items.map((item) => <li key={item} className="flex items-start gap-2 text-sm"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{item}</span></li>)}
              </ul>
              <Button asChild className="w-full"><a href={digitalOfferOrderUrl(NEMPO_CONSULT_URL, offer.id)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />{offer.price === null ? "Tanya Menu PDF" : `Pesan ${offer.title}`}<ArrowUpRight aria-hidden="true" /></a></Button>
              <Button asChild variant="ghost" className="mt-2 w-full text-primary"><Link to={offer.preview}><Eye aria-hidden="true" />Lihat Preview</Link></Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
