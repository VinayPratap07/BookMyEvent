import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiDownload,
  FiCreditCard,
} from "react-icons/fi";
import { HiTicket } from "react-icons/hi2";
import { MdEventSeat } from "react-icons/md";
import { getUserBooking } from "../../API/BookingApi";
import LoadingScreen from "../Loading";
import ErrorState from "../Error";

interface ApiBooking {
  booking_id: string;
  booking_status: string;
  booked_at: string;
  completed_at?: string;
  booked_seats: string;
  total_booked_seats: number;
  seat_types: string;
  event_name: string;
  event_type: string;
  language: string;
  screen_name: string;
  screen_type: string;
  show_date: string;
  start_time: string;
  total_amount: string;
  payment_method: string;
  payment_status: string;
  transaction_id: string;
  venue_name: string;
  venue_address: string;
}

interface BookingTicket {
  id: string;
  bookingCode: string;
  eventTitle: string;
  category: string;
  languageFormat: string;
  venue: string;
  venueAddress: string;
  screen: string;
  showDate: string;
  showTime: string;
  isUpcoming: boolean;
  seats: string[];
  seatTiers: string;
  totalAmount: number;
  status: "Confirmed" | "Completed" | "Cancelled";
  bookedAt: string;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string;
}

const STATUS_STYLES: Record<BookingTicket["status"], string> = {
  Confirmed: "bg-purple-50 text-purple-600 border-purple-200",
  Completed: "bg-slate-100 text-slate-600 border-slate-200",
  Cancelled: "bg-rose-50 text-rose-600 border-rose-200",
};

function formatShowDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatShowTime(timeStr: string): string {
  const [hoursStr, minutesStr] = timeStr.split(":");
  const hours = Number(hoursStr);
  if (Number.isNaN(hours) || !minutesStr) return timeStr;
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${minutesStr} ${period}`;
}

function formatBookedAt(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatSeatTiers(rawTiers: string): string {
  return rawTiers
    .split(",")
    .map((tier) => tier.trim())
    .filter(Boolean)
    .map((tier) =>
      tier.toLowerCase() === "vip"
        ? "VIP"
        : tier.charAt(0).toUpperCase() + tier.slice(1).toLowerCase(),
    )
    .join(", ");
}

function UserBookings() {
  const [filter, setFilter] = useState<"ALL" | "UPCOMING" | "PAST">("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { isLoading, error, data } = useQuery({
    queryKey: ["UserBookingTicket"],
    queryFn: getUserBooking,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const bookings: BookingTicket[] = useMemo(() => {
    const rawList: ApiBooking[] = Array.isArray(data?.bookings)
      ? data.bookings
      : Array.isArray(data?.data?.bookings)
        ? data.data.bookings
        : [];

    const now = new Date();

    return rawList.map((item) => {
      const showDateObj = new Date(item.show_date);
      const isCancelled = item.booking_status?.toUpperCase() === "CANCELLED";
      const isUpcoming =
        !isCancelled &&
        !Number.isNaN(showDateObj.getTime()) &&
        showDateObj >= now;

      const status: BookingTicket["status"] = isCancelled
        ? "Cancelled"
        : isUpcoming
          ? "Confirmed"
          : "Completed";

      const seats = item.booked_seats
        ? item.booked_seats
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      return {
        id: item.booking_id,
        bookingCode: `BME-${item.booking_id.slice(0, 8).toUpperCase()}`,
        eventTitle: item.event_name,
        category: item.event_type,
        languageFormat: [item.language, item.screen_type]
          .filter(Boolean)
          .join(" • "),
        venue: item.venue_name,
        venueAddress: item.venue_address,
        screen: item.screen_name,
        showDate: formatShowDate(item.show_date),
        showTime: formatShowTime(item.start_time),
        isUpcoming,
        seats,
        seatTiers: formatSeatTiers(item.seat_types),
        totalAmount: Number(item.total_amount) || 0,
        status,
        bookedAt: formatBookedAt(item.booked_at),
        paymentMethod: item.payment_method,
        paymentStatus: item.payment_status,
        transactionId: item.transaction_id,
      };
    });
  }, [data]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      if (filter === "UPCOMING") return booking.status === "Confirmed";
      if (filter === "PAST") return booking.status !== "Confirmed";
      return true;
    });
  }, [bookings, filter]);

  const toggleTicketDetails = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return <ErrorState />;
  }

  return (
    <div className="w-full rounded-3xl border border-purple-100 bg-white p-6 shadow-xs sm:p-8">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
            <HiTicket className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Your Bookings
            </h1>
            <p className="text-sm text-slate-500">
              View your digital tickets, seat details, and booking history
            </p>
          </div>
        </div>

        {/* Segmented Filter */}
        <div className="flex self-start rounded-xl border border-purple-100 bg-purple-50/50 p-1 sm:self-auto">
          {(["ALL", "UPCOMING", "PAST"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold tracking-wide transition ${
                filter === tab
                  ? "bg-purple-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-purple-600"
              }`}
            >
              {tab === "ALL"
                ? "All Tickets"
                : tab === "UPCOMING"
                  ? "Upcoming"
                  : "Past"}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List */}
      <div className="mt-6 space-y-5">
        {filteredBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-purple-200 bg-purple-50/20 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600">
              <HiTicket className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-semibold text-slate-800">
              No tickets found
            </h3>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              You don&apos;t have any bookings under this filter yet.
            </p>
          </div>
        ) : (
          filteredBookings.map((ticket) => {
            const isExpanded = expandedId === ticket.id;

            return (
              <div
                key={ticket.id}
                className="overflow-hidden rounded-2xl border border-purple-100/90 bg-white transition hover:border-purple-200 hover:shadow-sm"
              >
                {/* Top Ticket Summary */}
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                          {ticket.category}
                        </span>
                        {ticket.languageFormat && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="text-xs font-medium text-slate-500">
                              {ticket.languageFormat}
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-slate-900">
                        {ticket.eventTitle}
                      </h2>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
                        STATUS_STYLES[ticket.status]
                      }`}
                    >
                      <FiCheckCircle className="h-3.5 w-3.5" />
                      {ticket.status}
                    </span>
                  </div>

                  {/* Key Metadata Grid */}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-purple-100/70 bg-purple-50/20 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-purple-600">
                        <FiCalendar className="h-3.5 w-3.5" />
                        <span>Date & Time</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {ticket.showDate} • {ticket.showTime}
                      </p>
                    </div>

                    <div className="rounded-xl border border-purple-100/70 bg-purple-50/20 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-purple-600">
                        <FiMapPin className="h-3.5 w-3.5" />
                        <span>Venue & Screen</span>
                      </div>
                      <p
                        title={`${ticket.venue} (${ticket.screen})`}
                        className="mt-1 truncate text-sm font-semibold text-slate-800"
                      >
                        {ticket.venue} ({ticket.screen})
                      </p>
                    </div>

                    <div className="rounded-xl border border-purple-100/70 bg-purple-50/20 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-purple-600">
                        <MdEventSeat className="h-3.5 w-3.5" />
                        <span>
                          Seats ({ticket.seats.length}
                          {ticket.seatTiers ? ` • ${ticket.seatTiers}` : ""})
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {ticket.seats.join(", ")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Perforated Ticket Divider */}
                <div className="relative flex items-center justify-between px-4">
                  <div className="-ml-6 h-4 w-4 rounded-full border border-purple-100 bg-slate-50" />
                  <div className="w-full border-t border-dashed border-purple-200" />
                  <div className="-mr-6 h-4 w-4 rounded-full border border-purple-100 bg-slate-50" />
                </div>

                {/* Ticket Footer Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-purple-50/30 px-5 py-3.5 sm:px-6">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>
                      Booking ID:{" "}
                      <strong className="font-semibold text-slate-800">
                        {ticket.bookingCode}
                      </strong>
                    </span>
                    <span className="hidden text-slate-300 sm:inline">|</span>
                    <span>
                      Total Paid:{" "}
                      <strong className="font-semibold text-slate-900">
                        ₹
                        {ticket.totalAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTicketDetails(ticket.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-purple-700"
                  >
                    <span>
                      {isExpanded ? "Hide E-Ticket" : "View E-Ticket"}
                    </span>
                    {isExpanded ? (
                      <FiChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <FiChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Expandable E-Ticket Pass */}
                {isExpanded && (
                  <div className="border-t border-purple-100 bg-white px-5 py-5 sm:px-6">
                    <div className="flex flex-col items-start justify-between gap-5 rounded-xl border border-purple-100 bg-purple-50/30 p-4 sm:flex-row sm:items-center">
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-600">
                          Entry Pass Verification
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {ticket.bookingCode}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-slate-500">
                          <FiClock className="h-3.5 w-3.5 shrink-0 text-purple-500" />
                          <span>Booked on {ticket.bookedAt}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-slate-500">
                          <FiCreditCard className="h-3.5 w-3.5 shrink-0 text-purple-500" />
                          <span>
                            Paid via {ticket.paymentMethod} (
                            {ticket.paymentStatus}) • Txn:{" "}
                            <span className="font-mono text-slate-700">
                              {ticket.transactionId}
                            </span>
                          </span>
                        </p>
                        {ticket.venueAddress && (
                          <p className="text-xs text-slate-500">
                            <strong className="font-medium text-slate-700">
                              Address:
                            </strong>{" "}
                            {ticket.venueAddress}
                          </p>
                        )}
                      </div>

                      {/* Stylized Ticket Barcode / Pass Stub */}
                      <div className="flex w-full shrink-0 flex-col items-center justify-center rounded-xl border border-purple-200 bg-white px-5 py-3 sm:w-auto">
                        <div className="flex h-10 items-end gap-1">
                          {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2].map(
                            (barWidth, idx) => (
                              <span
                                key={idx}
                                style={{ width: `${barWidth * 2}px` }}
                                className="h-full rounded-xs bg-slate-800"
                              />
                            ),
                          )}
                        </div>
                        <span className="mt-1.5 font-mono text-[11px] font-semibold tracking-widest text-slate-600">
                          {ticket.bookingCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-purple-600 hover:text-purple-700"
                        >
                          <FiDownload className="h-3 w-3" />
                          Download / Print
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default UserBookings;
