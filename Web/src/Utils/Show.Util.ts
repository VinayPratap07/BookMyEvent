import type { CentralEvent, ScreenOption, Show } from "../Types/Show_Types";

export const isPricingConfigured = (show: Show): boolean => {
  const std = parseFloat(show.standard_price || "0");
  const prem = parseFloat(show.premium_price || "0");
  const vip = parseFloat(show.vip_price || "0");

  return std > 0 && prem > 0 && vip > 0;
};

export const formatDisplayDate = (isoString: string): string => {
  const datePart = isoString.slice(0, 10);
  const [year, month, day] = datePart.split("-");

  if (!year || !month || !day) return isoString;

  return `${day}-${month}-${year}`;
};

export const formatDisplayTime = (time24: string): string => {
  const [hoursStr, minutesStr] = time24.split(":");

  let hours = parseInt(hoursStr, 10);

  if (Number.isNaN(hours) || !minutesStr) return time24;

  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12 || 12;

  return `${String(hours).padStart(2, "0")}:${minutesStr} ${ampm}`;
};

export const isoToInputDate = (isoString: string): string => {
  return isoString ? isoString.slice(0, 10) : "";
};

//Constants

export const CENTRAL_EVENTS: CentralEvent[] = [
  {
    event_id: "92eb6952-cc84-11f1-9d15-decd378a7cca",
    event_name: "Godzilla Minus Zero",
    event_type: "Movie",
    event_image:
      "https://resizing.flixster.com/R8z-bs5LSzziMSHSU1VGMV_9FWE=/ems.cHJkLWVtcy1hc3NldHMvbW92aWVzLzkxMTJkNTZmLWE3OTctNDQ0NC1iNTJlLWYzYjkyYmZjYTk5Yi5qcGc=",
    event_duration: "120 min",
    language: "Japanese",
    min_age: 18,
  },
  {
    event_id: "a8a6faa9-e1bc-11f1-b1bb-96fe767e8f1e",
    event_name: "Dune: Part One",
    event_type: "Movie",
    event_image:
      "https://m.media-amazon.com/images/M/MV5BN2FjNmEyNWMtYzM0ZS00NjIyLTg5YzYtYThlMGVjNzE1OGViXkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_FMjpg_UX1000_.jpg",
    event_duration: "155 min",
    language: "English",
    min_age: 16,
  },
  {
    event_id: "3c6f326e-cc8d-11f1-9d15-decd378a7cca",
    event_name: "Ramayana",
    event_type: "Movie",
    event_image:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    event_duration: "180 min",
    language: "Hindi, English",
    min_age: 8,
  },
];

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
