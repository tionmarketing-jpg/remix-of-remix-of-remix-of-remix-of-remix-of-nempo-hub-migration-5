import { describe, expect, it } from "vitest";
import { HOME_DIGITAL_OFFERS, digitalOfferOrderUrl } from "./home-digital-offers";

describe("homepage digital offer pricing", () => {
  it("keeps Link Bio at Rp49.000 per month", () => {
    expect(HOME_DIGITAL_OFFERS.find((offer) => offer.id === "link-bio")).toMatchObject({ price: 49_000, billing: "per bulan" });
  });
  it("keeps Menu Digital at Rp49.000 per month", () => {
    expect(HOME_DIGITAL_OFFERS.find((offer) => offer.id === "menu-digital")).toMatchObject({ price: 49_000, billing: "per bulan" });
  });
  it("quotes the recommended PDF starting price as a one-time fee", () => {
    expect(HOME_DIGITAL_OFFERS.find((offer) => offer.id === "menu-pdf")).toMatchObject({ price: 99_000, billing: "sekali buat · mulai dari" });
    const url = new URL(digitalOfferOrderUrl("https://wa.me/628123456789", "menu-pdf"));
    expect(url.searchParams.get("text")).toBe("Halo Nempo, saya tertarik Menu PDF. Harga Rp99.000 sekali buat · mulai dari.");
  });
});