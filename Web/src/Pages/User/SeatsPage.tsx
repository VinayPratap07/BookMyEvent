import { useState, useMemo } from "react";
import { FiArrowLeft, FiCheck, FiInfo } from "react-icons/fi";
import type { ApiShowSeat } from "../../Types/API_Response";
import { useQuery } from "@tanstack/react-query";
import { getShowSeats } from "../../API/ShowApi";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import LoadingScreen from "../../Components/Loading";
import SeatComponent, {
  getSeatTypeConfig,
} from "../../Components/UsersComponents/SeatComponent";
import { FormatTime } from "../../Utils/Date&Time";

const MAX_SEATS = 10;

function SeatPage() {
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);

  const { showId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const showData = location.state;

  const { isLoading, error, data } = useQuery({
    queryKey: ["showSeats", showId],
    queryFn: () => getShowSeats(showId!),
    enabled: !!showId,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  console.log(data);

  const seats: ApiShowSeat[] = data?.seats ?? [];

  const rows = useMemo(() => {
    const rowMap = new Map<string, ApiShowSeat[]>();

    for (const cell of seats) {
      if (!rowMap.has(cell.row_label)) {
        rowMap.set(cell.row_label, []);
      }
      rowMap.get(cell.row_label)!.push(cell);
    }

    return [...rowMap.entries()]
      .map(([rowLabel, rowCells]) => ({
        row_label: rowLabel,
        seats: [...rowCells].sort((a, b) => a.seat_number - b.seat_number),
      }))
      .sort((a, b) =>
        a.row_label.localeCompare(b.row_label, undefined, { numeric: true }),
      );
  }, [seats]);

  // Extract unique seat_type tiers & prices sorted Standard -> Premium -> VIP
  const seatCategories = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        label: string;
        price: number;
        legend: string;
        order: number;
      }
    >();

    for (const seat of seats) {
      if (seat.cell_type !== "seat") continue;
      const key = seat.seat_type?.toLowerCase().trim() || "standard";
      if (!map.has(key)) {
        const config = getSeatTypeConfig(key);
        map.set(key, {
          key,
          label: config.label,
          price: Number(seat.price ?? 0),
          legend: config.legend,
          order: config.order,
        });
      }
    }

    return [...map.values()].sort((a, b) => a.order - b.order);
  }, [seats]);

  const selectedSeats = useMemo(
    () =>
      seats.filter(
        (seat) =>
          seat.cell_type === "seat" &&
          seat.show_seat_id &&
          selectedSeatIds.includes(seat.show_seat_id),
      ),
    [seats, selectedSeatIds],
  );

  const totalPrice = useMemo(
    () => selectedSeats.reduce((sum, seat) => sum + Number(seat.price ?? 0), 0),
    [selectedSeats],
  );

  const handleSeatClick = (seat: ApiShowSeat) => {
    if (
      seat.cell_type !== "seat" ||
      !seat.show_seat_id ||
      seat.status?.toUpperCase() !== "OPEN"
    ) {
      return;
    }

    setSelectedSeatIds((prev) =>
      prev.includes(seat.show_seat_id!)
        ? prev.filter((id) => id !== seat.show_seat_id)
        : prev.length >= MAX_SEATS
          ? prev
          : [...prev, seat.show_seat_id!],
    );
  };

  const handleNavigation = () => {
    if (selectedSeatIds.length === 0) return;

    const params = new URLSearchParams({
      showId: showId!,
      seats: selectedSeatIds.join(","),
    });

    navigate(`/booking/summary?${params.toString()}`);
  };

  if (isLoading) return <LoadingScreen />;
  if (error) return <div className="p-8 text-center">Error loading seats.</div>;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-28 text-slate-800">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-purple-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-purple-50 hover:text-sky-600"
            >
              <FiArrowLeft className="h-4 w-4" />
            </button>

            <div>
              <h1 className="text-sm font-bold text-slate-800 sm:text-base">
                {showData.show_name}
              </h1>
              <p className="text-xs text-slate-500">
                {showData.show_venue}, {FormatTime(showData.show_time)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-sky-600">
            <FiInfo className="h-4 w-4" />
            <span>Max {MAX_SEATS} seats per booking</span>
          </div>
        </div>
      </header>

      {/* Seat Layout */}
      <div className="mx-auto max-w-5xl overflow-x-auto px-4 py-8 sm:px-6">
        <div className="min-w-[680px]">
          {/* Top Cinema Screen */}
          <div className="mb-12 flex flex-col items-center justify-center">
            <div className="h-2.5 w-3/4 max-w-2xl rounded-t-full bg-gradient-to-r from-purple-200 via-purple-500 to-purple-200 shadow-[0_6px_16px_rgba(168,85,247,0.28)]" />
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              All eyes this way • Screen
            </p>
          </div>

          {/* Rows Grid */}
          <div className="space-y-2.5">
            {rows.map((row) => (
              <div
                key={row.row_label}
                className="flex items-center justify-center gap-3"
              >
                {/* Left Row Indicator */}
                <span className="w-5 text-center text-xs font-bold text-slate-400">
                  {row.row_label}
                </span>

                {/* Row Cells */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {row.seats.map((cell) => {
                    if (cell.cell_type !== "seat") {
                      return (
                        <div
                          key={cell.seat_id}
                          className={
                            cell.cell_type === "aisle"
                              ? "h-7 w-10 shrink-0"
                              : "h-7 w-7 shrink-0"
                          }
                          aria-hidden="true"
                        />
                      );
                    }

                    return (
                      <SeatComponent
                        key={cell.seat_id}
                        seat={cell}
                        isSelected={
                          !!cell.show_seat_id &&
                          selectedSeatIds.includes(cell.show_seat_id)
                        }
                        onSelect={handleSeatClick}
                      />
                    );
                  })}
                </div>

                {/* Right Row Indicator */}
                <span className="w-5 text-center text-xs font-bold text-slate-400">
                  {row.row_label}
                </span>
              </div>
            ))}
          </div>

          {/* Category + Price & Status Legend */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-slate-200 pt-6 text-xs text-slate-600">
            {seatCategories.map((cat) => (
              <div key={cat.key} className="flex items-center gap-2">
                <div className={`h-5 w-5 rounded-[5px] border ${cat.legend}`} />
                <span className="font-medium text-slate-700">
                  {cat.label}{" "}
                  <span className="font-bold text-slate-900">
                    • ₹{cat.price.toLocaleString("en-IN")}
                  </span>
                </span>
              </div>
            ))}

            <div className="h-4 w-px bg-slate-200" aria-hidden="true" />

            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-[5px] border border-purple-600 bg-purple-600 shadow-xs" />
              <span>Selected</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-[5px] border border-slate-200 bg-slate-100 text-[10px] font-semibold text-slate-300 line-through">
                1
              </div>
              <span>Booked / Locked</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Selection Bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-purple-100 bg-white/95 px-4 py-3.5 shadow-lg backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between sm:px-6">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {selectedSeats.length} Seat
                {selectedSeats.length > 1 ? "s" : ""}:{" "}
                <span className="text-slate-800">
                  {selectedSeats
                    .map((s) => `${s.row_label}${s.seat_number}`)
                    .join(", ")}
                </span>
              </p>

              <p className="text-lg font-bold text-slate-900 sm:text-xl">
                ₹{totalPrice.toLocaleString("en-IN")}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNavigation}
              className="inline-flex items-center gap-2 rounded-lg bg-purple-500 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-200"
            >
              <span>Proceed to Pay</span>
              <FiCheck className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SeatPage;
