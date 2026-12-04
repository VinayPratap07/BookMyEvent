import type { ApiShowSeat } from "../../Types/API_Response";

interface SeatComponentProps {
  seat: ApiShowSeat;
  isSelected: boolean;
  onSelect: (seat: ApiShowSeat) => void;
}

export const SEAT_TYPE_CONFIG: Record<
  string,
  {
    label: string;
    open: string;
    selected: string;
    legend: string;
    order: number;
  }
> = {
  standard: {
    label: "Standard Seat",
    open: "border-purple-300 bg-purple-50/80 text-purple-700 hover:border-purple-500 hover:bg-purple-100",
    selected: "border-purple-600 bg-purple-600 text-white shadow-xs",
    legend: "border-purple-400 bg-purple-100",
    order: 1,
  },
  premium: {
    label: "Premium Seat",
    open: "border-indigo-300 bg-indigo-50/80 text-indigo-700 hover:border-indigo-500 hover:bg-indigo-100",
    selected: "border-indigo-600 bg-indigo-600 text-white shadow-xs",
    legend: "border-indigo-400 bg-indigo-100",
    order: 2,
  },
  vip: {
    label: "VIP Seat",
    open: "border-amber-400 bg-amber-50/80 text-amber-800 hover:border-amber-500 hover:bg-amber-100",
    selected: "border-amber-600 bg-amber-600 text-white shadow-xs",
    legend: "border-amber-400 bg-amber-100",
    order: 3,
  },
};

export function getSeatTypeConfig(seatType?: string | null) {
  const key = seatType?.toLowerCase().trim() ?? "standard";
  return SEAT_TYPE_CONFIG[key] ?? SEAT_TYPE_CONFIG.standard;
}

function SeatComponent({ seat, isSelected, onSelect }: SeatComponentProps) {
  const normalizedStatus = seat.status?.toUpperCase();
  const isAvailable = normalizedStatus === "OPEN";
  const config = getSeatTypeConfig(seat.seat_type);

  const stateClasses = !isAvailable
    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300 line-through"
    : isSelected
      ? config.selected
      : `cursor-pointer ${config.open}`;

  const formattedPrice = Number(seat.price ?? 0).toLocaleString("en-IN");

  return (
    <button
      type="button"
      disabled={!isAvailable}
      onClick={() => onSelect(seat)}
      title={
        isAvailable
          ? `${seat.row_label}${seat.seat_number} • ${config.label} (₹${formattedPrice})`
          : `${seat.row_label}${seat.seat_number} • ${normalizedStatus ?? "UNAVAILABLE"}`
      }
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border text-[11px] font-semibold transition ${stateClasses}`}
    >
      {seat.seat_number}
    </button>
  );
}

export default SeatComponent;
