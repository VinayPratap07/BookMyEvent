import { useState, useMemo } from "react";
import {
  FiSearch,
  FiUsers,
  FiCalendar,
  FiClock,
  FiMonitor,
  FiHash,
} from "react-icons/fi";
import { MdEventSeat } from "react-icons/md";
import { useUserBookingList } from "../../Hooks/useUserBookingList";
import LoadingScreen from "../../Components/Loading";
import ErrorState from "../../Components/Error";

interface RawBooking {
  booked_at: string;
  booked_seats: string;
  booked_show: string;
  email: string;
  name: string;
  screen: string;
  userId: string;
}

interface NormalizedBooking {
  rowKey: string;
  userId: string;
  name: string;
  email: string;
  screen: string;
  eventName: string;
  showDate: string;
  startTime: string;
  seats: string[];
  bookedAt: string;
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatBookedTimestamp = (isoString: string) => {
  if (!isoString) return "N/A";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// Parses "Ramayana - 2026-12-11 21:07:00" safely even if movie title contains " - "
const parseBookedShow = (bookedShow: string) => {
  if (!bookedShow) {
    return { eventName: "Unknown Show", showDate: "", startTime: "" };
  }

  const lastSeparatorIndex = bookedShow.lastIndexOf(" - ");
  if (lastSeparatorIndex === -1) {
    return { eventName: bookedShow, showDate: "", startTime: "" };
  }

  const eventName = bookedShow.slice(0, lastSeparatorIndex).trim();
  const dateTimePart = bookedShow.slice(lastSeparatorIndex + 3).trim();
  const [showDate = "", rawTime = ""] = dateTimePart.split(" ");

  return {
    eventName,
    showDate,
    startTime: rawTime.slice(0, 5), // "21:07:00" -> "21:07"
  };
};

function BookingsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedScreen, setSelectedScreen] = useState("all");

  const { isLoading, error, data } = useUserBookingList();
  console.log(data);

  // Normalize API payload once when `data` updates
  const bookings: NormalizedBooking[] = useMemo(() => {
    const rawList: RawBooking[] = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    return rawList.map((item, index) => {
      const { eventName, showDate, startTime } = parseBookedShow(
        item.booked_show,
      );

      const seats = item.booked_seats
        ? item.booked_seats
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      return {
        rowKey: `${item.userId}-${item.booked_at}-${index}`,
        userId: item.userId || "N/A",
        name: item.name || "Unknown User",
        email: item.email || "",
        screen: item.screen || "Unassigned",
        eventName,
        showDate,
        startTime,
        seats,
        bookedAt: item.booked_at || "",
      };
    });
  }, [data]);

  const screenOptions = useMemo(() => {
    const unique = new Set<string>();
    bookings.forEach((b) => {
      if (b.screen) unique.add(b.screen);
    });
    return Array.from(unique);
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return bookings.filter((booking) => {
      const matchesScreen =
        selectedScreen === "all" || booking.screen === selectedScreen;

      if (!matchesScreen) return false;
      if (!query) return true;

      const seatList = booking.seats.join(" ").toLowerCase();

      return (
        booking.name.toLowerCase().includes(query) ||
        booking.email.toLowerCase().includes(query) ||
        booking.userId.toLowerCase().includes(query) ||
        booking.eventName.toLowerCase().includes(query) ||
        seatList.includes(query)
      );
    });
  }, [bookings, searchTerm, selectedScreen]);

  const totalSeatsBooked = useMemo(() => {
    return filteredBookings.reduce((sum, b) => sum + b.seats.length, 0);
  }, [filteredBookings]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return <ErrorState />;
  }

  return (
    <div className="w-full min-h-screen bg-[#0c0d12] text-gray-200 p-6 sm:p-8 font-sans space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-purple-950/40 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Venue Bookings
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Track customer reservations, assigned seats, and booking timestamps
            across your screens.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-[#161822] border border-purple-950/50 flex items-center gap-2">
            <FiUsers className="w-4 h-4 text-purple-400" />
            <span className="text-gray-400">Bookings:</span>
            <span className="font-bold text-white font-mono">
              {filteredBookings.length}
            </span>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-[#161822] border border-purple-950/50 flex items-center gap-2">
            <MdEventSeat className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-400">Seats Sold:</span>
            <span className="font-bold text-white font-mono">
              {totalSeatsBooked}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Screen Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by user name, email, ID, show, or seat (e.g. B7)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#161822] border border-[#23263b] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 outline-none focus:border-purple-600 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Screen:</span>
          <select
            value={selectedScreen}
            onChange={(e) => setSelectedScreen(e.target.value)}
            className="bg-[#161822] border border-[#23263b] rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-600"
          >
            <option value="all">All Screens</option>
            {screenOptions.map((screen) => (
              <option key={screen} value={screen}>
                {screen}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="rounded-3xl bg-[#161822] border border-purple-950/50 overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-gray-300">
              No bookings found
            </p>
            <p className="text-xs text-gray-500">
              Try clearing your search or screen filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#23263b] bg-[#0c0d12]/60 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  <th className="py-4 px-5">User ID</th>
                  <th className="py-4 px-5">User Name</th>
                  <th className="py-4 px-5">Booked Show</th>
                  <th className="py-4 px-5">Booked Seats</th>
                  <th className="py-4 px-5">Booked At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23263b]/70 text-xs">
                {filteredBookings.map((booking) => (
                  <tr
                    key={booking.rowKey}
                    className="hover:bg-purple-950/15 transition-colors"
                  >
                    {/* User ID */}
                    <td className="py-4 px-5 font-mono text-gray-400 whitespace-nowrap">
                      <span
                        title={booking.userId}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0c0d12] border border-[#23263b] text-[11px]"
                      >
                        <FiHash className="w-3 h-3 text-purple-400" />
                        {booking.userId.slice(0, 8)}...
                      </span>
                    </td>

                    {/* User Name */}
                    <td className="py-4 px-5 whitespace-nowrap">
                      <div className="font-bold text-white text-sm">
                        {booking.name}
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        {booking.email}
                      </div>
                    </td>

                    {/* Show & Screen Details */}
                    <td className="py-4 px-5">
                      <div className="font-bold text-white">
                        {booking.eventName}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-gray-400">
                        <span className="flex items-center gap-1 text-purple-300 font-medium">
                          <FiMonitor className="w-3 h-3" />
                          {booking.screen}
                        </span>
                        {booking.showDate && (
                          <span className="flex items-center gap-1">
                            <FiCalendar className="w-3 h-3 text-gray-500" />
                            {formatDate(booking.showDate)}
                          </span>
                        )}
                        {booking.startTime && (
                          <span className="flex items-center gap-1 font-mono">
                            <FiClock className="w-3 h-3 text-gray-500" />
                            {booking.startTime}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Booked Seats */}
                    <td className="py-4 px-5">
                      <div className="flex flex-wrap items-center gap-1.5 max-w-xs">
                        {booking.seats.map((seat) => (
                          <span
                            key={seat}
                            className="px-2 py-0.5 rounded-md bg-purple-950/70 border border-purple-700/40 text-purple-200 font-mono font-bold text-[11px]"
                          >
                            {seat}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Time Booked */}
                    <td className="py-4 px-5 whitespace-nowrap font-mono text-[11px] text-gray-300">
                      {formatBookedTimestamp(booking.bookedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingsPage;
