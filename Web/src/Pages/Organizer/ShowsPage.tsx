import { useEffect, useState } from "react";

import { useShow } from "../../Hooks/useShows";
import { useDebounce } from "../../Hooks/useDebounce";
import type { CentralEvent, Show, ShowFormData } from "../../Types/Show_Types";
import ShowsHeader from "../../Components/Shows/ShowHeader";
import ShowsGrid from "../../Components/Shows/ShowGrid";
import ShowModal from "../../Components/Shows/ShowModal";
import { isoToInputDateTime } from "../../Utils/Date&Time";

export default function ActiveShows() {
  // Grid filter search
  const [searchQuery, setSearchQuery] = useState("");

  // Catalog search
  const [eventSearch, setEventSearch] = useState("");
  const debouncedEventSearch = useDebounce(eventSearch, 400);

  const {
    data: shows,
    addShow,
    isPending,
    isLoading,
    isError,
    events,
    isSearchingEvents,
    ScreensList,
  } = useShow(debouncedEventSearch);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [modalStep, setModalStep] = useState<1 | 2>(1);

  // Selected event
  const [selectedEvent, setSelectedEvent] = useState<CentralEvent | null>(null);
  const [editingShowId, setEditingShowId] = useState<string | null>(null);

  // Form — safe empty default instead of SCREENS[0].screen_id
  const [showDate, setShowDate] = useState("");
  const [screenId, setScreenId] = useState("");
  const [startTime, setStartTime] = useState("18:00");

  // Auto-select the first available screen once ScreensList loads
  useEffect(() => {
    if (!screenId && ScreensList?.length > 0) {
      setScreenId(ScreensList[0].screen_id);
    }
  }, [ScreensList, screenId]);

  const resetForm = () => {
    setSelectedEvent(null);
    setEditingShowId(null);
    setShowDate("");
    setScreenId(ScreensList?.[0]?.screen_id ?? "");
    setStartTime("18:00");
    setModalStep(1);
    setModalMode("add");
    setEventSearch("");
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (show: Show) => {
    setModalMode("edit");
    setModalStep(2);
    setEditingShowId(show.show_id);

    setSelectedEvent({
      event_id: show.event_id,
      event_name: show.event_name,
      event_type: show.event_type,
      event_image: show.event_image,
      event_duration: show.event_duration,
      language: show.language,
      min_age: show.min_age,
    });
    setShowDate(isoToInputDateTime(show.show_date));
    setScreenId(show.screen_id);
    setStartTime(show.start_time.slice(0, 5));

    setIsModalOpen(true);
  };

  const handleSelectEvent = (event: CentralEvent) => {
    setSelectedEvent(event);
    setModalStep(2);
  };

  const handleSaveShow = (data: ShowFormData) => {
    if (modalMode === "add") {
      addShow(data, {
        onSuccess: () => {
          setIsModalOpen(false);
          resetForm();
        },
      });
    } else if (modalMode === "edit" && editingShowId) {
      console.warn(
        "Update mutation not implemented for show:",
        editingShowId,
        data,
      );
    }
  };

  const filteredShows = (shows ?? []).filter((show) => {
    const query = searchQuery.toLowerCase();

    return (
      show.event_name.toLowerCase().includes(query) ||
      (show.screen_name ?? "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-[#0c0a14] text-slate-100 p-6 md:p-8 font-sans">
      <ShowsHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onAddShow={openAddModal}
      />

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

      {!isLoading && !isError && (
        <ShowsGrid shows={filteredShows} onEdit={openEditModal} />
      )}

      <ShowModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        modalMode={modalMode}
        modalStep={modalStep}
        setModalStep={setModalStep}
        events={events ?? []}
        eventSearch={eventSearch}
        setEventSearch={setEventSearch}
        isSearchingEvents={isSearchingEvents}
        selectedEvent={selectedEvent}
        onSelectEvent={handleSelectEvent}
        showDate={showDate}
        setShowDate={setShowDate}
        screens={ScreensList ?? []}
        screenId={screenId}
        setScreenId={setScreenId}
        startTime={startTime}
        setStartTime={setStartTime}
        isPending={isPending}
        onSubmit={handleSaveShow}
      />
    </div>
  );
}
