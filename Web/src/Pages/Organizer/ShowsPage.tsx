import React, { useState } from "react";
import {
  FiPlus,
  FiEdit2,
  FiCalendar,
  FiClock,
  FiMonitor,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowRight,
  FiX,
  FiFilm,
  FiSearch,
  FiChevronLeft,
} from "react-icons/fi";
import { useShow } from "../../Hooks/useShows";
import type { Show } from "../../Types/Show_Types";

interface CentralEvent {
  event_id: string;
  event_name: string;
  event_type: string;
  event_image: string;
  event_duration: string;
  language: string;
  min_age: number;
}

interface ScreenOption {
  screen_id: string;
  screen_name: string;
  label: string;
}

// --- MOCK DATA (Replace with API hooks for events & screens when ready) ---
const CENTRAL_EVENTS: CentralEvent[] = [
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

const SCREENS: ScreenOption[] = [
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

// --- HELPER FUNCTIONS ---
const isPricingConfigured = (show: Show): boolean => {
  const std = parseFloat(show.standard_price || "0");
  const prem = parseFloat(show.premium_price || "0");
  const vip = parseFloat(show.vip_price || "0");
  return std > 0 && prem > 0 && vip > 0;
};

const formatDisplayDate = (isoString: string): string => {
  const datePart = isoString.slice(0, 10); // YYYY-MM-DD
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day) return isoString;
  return `${day}-${month}-${year}`;
};

const formatDisplayTime = (time24: string): string => {
  const [hoursStr, minutesStr] = time24.split(":");
  let hours = parseInt(hoursStr, 10);
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutesStr} ${ampm}`;
};

const isoToInputDate = (isoString: string): string => {
  return isoString ? isoString.slice(0, 10) : "";
};

// --- MAIN COMPONENT ---
export default function ActiveShows() {
  const { data: shows, addShow, isPending, isLoading, isError } = useShow();

  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [modalStep, setModalStep] = useState<1 | 2>(1);
  const [editingShowId, setEditingShowId] = useState<string | null>(null);

  // Form State
  const [selectedEvent, setSelectedEvent] = useState<CentralEvent | null>(null);
  const [eventSearch, setEventSearch] = useState("");
  const [showDate, setShowDate] = useState("");
  const [screenId, setScreenId] = useState(SCREENS[0].screen_id);
  const [startTime, setStartTime] = useState("18:00");

  // Handlers
  const handleRedirectToPricing = (showId: string) => {
    window.location.href = `/set-pricing?showId=${showId}`;
  };

  const openAddModal = () => {
    setModalMode("add");
    setModalStep(1);
    setEditingShowId(null);
    setSelectedEvent(null);
    setEventSearch("");
    setShowDate("");
    setScreenId(SCREENS[0].screen_id);
    setStartTime("18:00");
    setIsModalOpen(true);
  };

  const openEditModal = (show: Show) => {
    setModalMode("edit");
    setModalStep(2);
    setEditingShowId(show.show_id);

    const matchedEvent = CENTRAL_EVENTS.find(
      (e) => e.event_id === show.event_id,
    ) || {
      event_id: show.event_id,
      event_name: show.event_name,
      event_type: show.event_type,
      event_image: show.event_image,
      event_duration: show.event_duration,
      language: show.language,
      min_age: show.min_age,
    };

    setSelectedEvent(matchedEvent);
    setShowDate(isoToInputDate(show.show_date));
    setScreenId(show.screen_id);
    setStartTime(show.start_time.slice(0, 5));
    setIsModalOpen(true);
  };

  const handleSelectEvent = (event: CentralEvent) => {
    setSelectedEvent(event);
    setModalStep(2);
  };

  const handleSaveShow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !showDate || !screenId || !startTime) return;

    const formattedTime =
      startTime.length === 5 ? `${startTime}:00` : startTime;

    if (modalMode === "add") {
      addShow(
        {
          eventId: selectedEvent.event_id,
          screenId,
          showDate,
          startTime: formattedTime,
        },
        {
          onSuccess: () => {
            setIsModalOpen(false);
          },
        },
      );
    } else if (modalMode === "edit" && editingShowId) {
      // Wire to an updateShow mutation once your backend endpoint is ready
      console.warn("Update mutation not implemented for show:", editingShowId);
      setIsModalOpen(false);
    }
  };

  const filteredShows = shows.filter(
    (s) =>
      s.event_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.screen_name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredCentralEvents = CENTRAL_EVENTS.filter((ev) =>
    ev.event_name.toLowerCase().includes(eventSearch.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#0c0a14] text-slate-100 p-6 md:p-8 font-sans">
      {/* Header Bar */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Active Shows
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor scheduled screenings, screen assignments, and pricing status
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search show or screen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#151221] border border-[#262038] text-sm text-slate-200 placeholder-slate-500 rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-purple-500 transition-colors w-56 sm:w-64"
            />
          </div>

          {/* Add New Show CTA */}
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-purple-900/30 transition-all cursor-pointer shrink-0"
          >
            <FiPlus className="w-4 h-4" />
            <span>Add New Show</span>
          </button>
        </div>
      </div>

      {/* Loading / Error States */}
      {isLoading && (
        <div className="max-w-7xl mx-auto bg-[#151221] border border-[#241e35] rounded-2xl p-12 text-center">
          <p className="text-slate-400 text-sm">Loading active shows...</p>
        </div>
      )}

      {isError && (
        <div className="max-w-7xl mx-auto bg-red-500/10 border border-red-500/25 rounded-2xl p-12 text-center">
          <p className="text-red-400 text-sm">
            Failed to load active shows. Check your API connection.
          </p>
        </div>
      )}

      {/* Shows Grid */}
      {!isLoading && !isError && (
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredShows.map((show) => {
            const configured = isPricingConfigured(show);

            return (
              <div
                key={show.show_id}
                className="bg-[#151221] border border-[#241e35] hover:border-[#352b50] rounded-2xl p-4 flex flex-col sm:flex-row gap-4 transition-all"
              >
                {/* Poster Image */}
                <div className="relative w-full sm:w-32 h-48 sm:h-auto rounded-xl overflow-hidden shrink-0 bg-[#1e1930]">
                  <img
                    src={show.event_image}
                    alt={show.event_name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-purple-600/90 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md">
                    {show.event_type}
                  </span>
                  <span className="absolute bottom-2 right-2 bg-black/80 text-slate-200 text-[11px] font-bold px-1.5 py-0.5 rounded">
                    {show.min_age}+
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    {/* Title & Edit Button */}
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-white leading-snug">
                        {show.event_name}
                      </h2>
                      <button
                        onClick={() => openEditModal(show)}
                        title="Edit Show"
                        className="p-2 rounded-lg bg-[#1e1930] hover:bg-[#2a2342] text-purple-400 hover:text-purple-300 border border-[#2d2547] transition-colors cursor-pointer shrink-0"
                      >
                        <FiEdit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Metadata Chips */}
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-400">
                      <span className="bg-[#1d182d] border border-[#2b2442] px-2.5 py-1 rounded-md">
                        {show.language}
                      </span>
                      <span className="bg-[#1d182d] border border-[#2b2442] px-2.5 py-1 rounded-md flex items-center gap-1">
                        <FiClock className="w-3 h-3 text-purple-400" />
                        {show.event_duration}
                      </span>
                    </div>

                    {/* Schedule & Screen Box */}
                    <div className="mt-4 bg-[#100d1a] border border-[#201a30] rounded-xl p-3 grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500 block mb-0.5 flex items-center gap-1">
                          <FiCalendar className="w-3 h-3 text-purple-400" />{" "}
                          Date
                        </span>
                        <span className="text-slate-200 font-medium">
                          {formatDisplayDate(show.show_date)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5 flex items-center gap-1">
                          <FiClock className="w-3 h-3 text-purple-400" /> Time
                        </span>
                        <span className="text-slate-200 font-medium">
                          {formatDisplayTime(show.start_time)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5 flex items-center gap-1">
                          <FiMonitor className="w-3 h-3 text-purple-400" />{" "}
                          Screen
                        </span>
                        <span className="text-slate-200 font-medium">
                          {show.screen_name}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Status Footer */}
                  <div className="mt-4 pt-3 border-t border-[#221c33] flex items-center justify-between gap-2">
                    {configured ? (
                      <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg w-full">
                        <FiCheckCircle className="w-4 h-4 shrink-0" />
                        <span>Prices Configured</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 w-full bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-lg">
                        <div className="flex items-center gap-1.5 text-amber-400 text-xs font-medium">
                          <FiAlertCircle className="w-4 h-4 shrink-0" />
                          <span>Prices Not Configured</span>
                        </div>
                        <button
                          onClick={() => handleRedirectToPricing(show.show_id)}
                          className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer shrink-0"
                        >
                          <span>Set Pricing</span>
                          <FiArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredShows.length === 0 && (
            <div className="col-span-full bg-[#151221] border border-[#241e35] rounded-2xl p-12 text-center">
              <p className="text-slate-400 text-sm">
                No active shows match your search.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT SHOW MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#151221] border border-[#2c2442] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#241e35]">
              <div className="flex items-center gap-2">
                {modalMode === "add" && modalStep === 2 && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setModalStep(1)}
                    className="p-1.5 rounded-lg bg-[#1e1930] hover:bg-[#2a2342] text-slate-300 transition-colors cursor-pointer mr-1 disabled:opacity-50"
                    title="Back to event selection"
                  >
                    <FiChevronLeft className="w-4 h-4" />
                  </button>
                )}
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {modalMode === "add"
                      ? modalStep === 1
                        ? "Select Event from Database"
                        : "Configure Show Schedule"
                      : "Edit Show Schedule"}
                  </h3>
                  {modalMode === "add" && (
                    <p className="text-xs text-slate-400">
                      Step {modalStep} of 2
                    </p>
                  )}
                </div>
              </div>

              <button
                disabled={isPending}
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#221c33] transition-colors cursor-pointer disabled:opacity-50"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* STEP 1: Select Event from Central Database */}
            {modalMode === "add" && modalStep === 1 && (
              <div className="p-6">
                <div className="relative mb-4">
                  <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search central event catalog..."
                    value={eventSearch}
                    onChange={(e) => setEventSearch(e.target.value)}
                    className="w-full bg-[#0f0c18] border border-[#28213d] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {filteredCentralEvents.map((ev) => (
                    <button
                      key={ev.event_id}
                      type="button"
                      onClick={() => handleSelectEvent(ev)}
                      className="w-full flex items-center gap-3.5 p-3 rounded-xl bg-[#1b162b] hover:bg-[#241d38] border border-[#292240] hover:border-purple-500/60 text-left transition-all cursor-pointer group"
                    >
                      <img
                        src={ev.event_image}
                        alt={ev.event_name}
                        className="w-12 h-16 rounded-lg object-cover shrink-0 bg-[#100d1a]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white group-hover:text-purple-300 truncate">
                          {ev.event_name}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {ev.language} • {ev.event_duration} • {ev.min_age}+
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 mt-1 truncate">
                          ID: {ev.event_id}
                        </p>
                      </div>
                      <FiArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Configure Show Details */}
            {modalStep === 2 && selectedEvent && (
              <form onSubmit={handleSaveShow} className="p-6 space-y-5">
                {/* Selected Event Summary Banner */}
                <div className="flex items-center gap-3 bg-[#100d1a] border border-[#251e38] p-3 rounded-xl">
                  <img
                    src={selectedEvent.event_image}
                    alt={selectedEvent.event_name}
                    className="w-10 h-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-purple-400 font-medium">
                      <FiFilm className="w-3.5 h-3.5" />
                      <span>Selected Event</span>
                    </div>
                    <p className="text-sm font-bold text-white truncate">
                      {selectedEvent.event_name}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {selectedEvent.event_id}
                    </p>
                  </div>
                </div>

                {/* Show Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Show Date
                  </label>
                  <input
                    type="date"
                    required
                    value={showDate}
                    onChange={(e) => setShowDate(e.target.value)}
                    className="w-full bg-[#0f0c18] border border-[#2a2240] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 [color-scheme:dark]"
                  />
                </div>

                {/* Select Screen */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Select Screen
                  </label>
                  <select
                    required
                    value={screenId}
                    onChange={(e) => setScreenId(e.target.value)}
                    className="w-full bg-[#0f0c18] border border-[#2a2240] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                  >
                    {SCREENS.map((screen) => (
                      <option key={screen.screen_id} value={screen.screen_id}>
                        {screen.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Starting Time */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Starting Time
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-[#0f0c18] border border-[#2a2240] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 [color-scheme:dark]"
                  />
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#241e35]">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-[#1e1930] hover:bg-[#28213f] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-purple-900/30 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isPending
                      ? "Saving..."
                      : modalMode === "add"
                        ? "Schedule Show"
                        : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
