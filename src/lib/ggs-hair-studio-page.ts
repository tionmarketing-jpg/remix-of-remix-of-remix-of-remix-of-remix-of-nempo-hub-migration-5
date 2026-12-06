import { GGS_HTML } from "@/lib/ggs-hair-studio-shell";
import { NO_STORE_HEADERS } from "@/lib/fresh-content";

/** Link-preview tags that need the site's own address (absolute image and page URLs). */
export function ggsShareTags(request: Request): string {
  const url = new URL(request.url);
  const origin = url.origin;
  const page = `${origin}${url.pathname}`;
  const image = `${origin}/ggs-hair-studio/og-image.jpg`;
  return [
    `<link rel="canonical" href="${page}" />`,
    `<meta property="og:url" content="${page}" />`,
    `<meta property="og:site_name" content="GGS Hair Studio" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Logo GGS Hair Studio — Sebelum gunting, kita ngobrol." />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join("\n    ");
}

/**
 * Serves the GGS Hair Studio page shell; its own router then shows the right screen for
 * any /ggs-hair-studio/* path. Open to every visitor (no access code).
 */
export async function ggsHairStudioPage(request: Request): Promise<Response> {
  // GGS is a standalone brand: never append or substitute Nempo's search/share identity.
  const url = new URL(request.url);
  const recommendation = url.pathname.replace(/\/$/, "").endsWith("/rekomendasi");
  const title = recommendation ? "Rekomendasi Perawatan — GGS Hair Studio" : "GGS Hair Studio — Potongan, Warna, dan Perawatan";
  const description = recommendation
    ? "Ceritakan kebutuhan perawatanmu dan dapatkan rekomendasi layanan, karyawan GGS, serta jam yang tersedia untuk dibooking."
    : "Ceritakan gaya rambut yang kamu inginkan. GGS Hair Studio membantu memilih potongan, warna, dan perawatan yang sesuai.";
  const shell = recommendation ? GGS_HTML
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(" \/>)/, `$1${description}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(" \/>)/, `$1${title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(" \/>)/, `$1${description}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(" \/>)/, `$1${title}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(" \/>)/, `$1${description}$2`)
    : GGS_HTML;
  const html = shell.replace("</head>", `  ${ggsShareTags(request)}\n  </head>`);
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE_HEADERS },
  });
}
