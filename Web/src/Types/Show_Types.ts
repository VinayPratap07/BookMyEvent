// --- TYPES ---
export interface Show {
  show_id: string;
  event_id: string;
  event_name: string;
  event_type: string;
  event_image: string;
  event_duration: string;
  language: string;
  min_age: number;
  screen_id: string;
  screen_name: string;
  show_date: string; // ISO string e.g., "2026-12-09T18:30:00.000Z"
  start_time: string; // HH:mm:ss e.g., "08:00:00"
  standard_price: string | null;
  premium_price: string | null;
  vip_price: string | null;
}

export interface CentralEvent {
  event_id: string;
  event_name: string;
  event_type: string;
  event_image: string;
  event_duration: string;
  language: string;
  min_age: number;
}

export interface ScreenOption {
  screen_id: string;
  screen_name: string;
  label: string;
}

export interface ShowFormData {
  eventId: string;
  screenId: string;
  showDate: string;
  startTime: string;
}

export interface ShowModalProps {
  isOpen: boolean;
  onClose: () => void;
}
