import type { ScreenOption, Show } from "../Types/Show_Types";

export const isPricingConfigured = (show: Show): boolean => {
  const std = parseFloat(show.standard_price || "0");
  const prem = parseFloat(show.premium_price || "0");
  const vip = parseFloat(show.vip_price || "0");

  return std > 0 && prem > 0 && vip > 0;
};

//Constants

export const SCREENS: ScreenOption[] = [
  {
    screen_id: "433d75b1-ef15-11f1-9814-e63b67420063",
    screen_name: "Audi 1",
    label: "Audi 1 (IMAX Laser) (IMAX 2D/3D • 240 seats)",
  },
  {
    screen_id: "544e86c2-ef15-11f1-9814-e63b67420064",
    screen_name: "Audi 2",
    label: "Audi 2 (Dolby Atmos) (Standard 2D • 180 seats)",
  },
  {
    screen_id: "655f97d3-ef15-11f1-9814-e63b67420065",
    screen_name: "Audi 3",
    label: "Audi 3 (Gold Class Luxe) (Recliner • 64 seats)",
  },
];
