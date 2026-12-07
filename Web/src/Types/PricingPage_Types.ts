export interface ShowPricingItem {
  show_id: string;
  event_id: string;
  event_name: string;
  event_image: string;
  event_type: string;
  event_duration: string;
  language: string;
  min_age: number;
  screen_id: string;
  screen_name: string;
  show_date: string;
  start_time: string;
  standard_price: number | null;
  premium_price: number | null;
  vip_price: number | null;
}

export interface UpdateShowPricingPayload {
  show_id: string;
  standard_price: number;
  premium_price: number;
  vip_price: number;
}

export interface SeatPrice {
  seat_type: "standard" | "premium" | "vip";
  price: number;
}

export interface ShowSeatPrices {
  show_id: string;
  seat_prices: SeatPrice[];
}
