import type {
  ShowPricingItem,
  ShowSeatPrices,
} from "../Types/PricingPage_Types";

export interface PriceDraft {
  standard: string;
  premium: string;
  vip: string;
}

export const EMPTY_PRICE_DRAFT: PriceDraft = {
  standard: "",
  premium: "",
  vip: "",
};

export const createPriceDraft = (show: ShowPricingItem): PriceDraft => ({
  standard: show.standard_price?.toString() ?? "",
  premium: show.premium_price?.toString() ?? "",
  vip: show.vip_price?.toString() ?? "",
});

export const isShowConfigured = (show: ShowPricingItem): boolean =>
  show.standard_price != null &&
  show.premium_price != null &&
  show.vip_price != null;

export const hasUnsavedChanges = (
  show: ShowPricingItem,
  draft?: PriceDraft,
): boolean => {
  if (!draft) return false;

  const original = createPriceDraft(show);

  return (
    draft.standard !== original.standard ||
    draft.premium !== original.premium ||
    draft.vip !== original.vip
  );
};

export const isValidPriceDraft = (draft: PriceDraft): boolean => {
  const prices = [draft.standard, draft.premium, draft.vip];

  return prices.every(
    (price) =>
      price.trim() !== "" &&
      Number.isFinite(Number(price)) &&
      Number(price) > 0,
  );
};

export const createPricingPayload = (
  showId: string,
  draft: PriceDraft,
): ShowSeatPrices => ({
  show_id: showId,
  seat_prices: [
    {
      seat_type: "standard",
      price: Number(draft.standard),
    },
    {
      seat_type: "premium",
      price: Number(draft.premium),
    },
    {
      seat_type: "vip",
      price: Number(draft.vip),
    },
  ],
});
