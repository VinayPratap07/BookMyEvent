import { FiChevronLeft, FiX } from "react-icons/fi";
import type { CentralEvent, ShowFormData } from "../../Types/Show_Types";
import EventSelectionList from "./EventList";
import ShowScheduleForm, { type ScreenOption } from "./ShowForm";

interface ShowModalProps {
  isOpen: boolean;
  onClose: () => void;
  modalMode: "add" | "edit";
  modalStep: 1 | 2;
  setModalStep: (step: 1 | 2) => void;

  events: CentralEvent[];
  eventSearch: string;
  setEventSearch: (value: string) => void;
  isSearchingEvents: boolean;

  selectedEvent: CentralEvent | null;
  onSelectEvent: (event: CentralEvent) => void;

  showDate: string;
  setShowDate: (value: string) => void;
  screens: ScreenOption[];
  screenId: string;
  setScreenId: (value: string) => void;
  startTime: string;
  setStartTime: (value: string) => void;

  isPending: boolean;
  onSubmit: (data: ShowFormData) => void;
}

export default function ShowModal({
  isOpen,
  onClose,
  modalMode,
  modalStep,
  setModalStep,
  events,
  eventSearch,
  setEventSearch,
  isSearchingEvents,
  selectedEvent,
  onSelectEvent,
  showDate,
  setShowDate,
  screens,
  screenId,
  setScreenId,
  startTime,
  setStartTime,
  isPending,
  onSubmit,
}: ShowModalProps) {
  if (!isOpen) return null;

  const isEventSelection = modalMode === "add" && modalStep === 1;

  const title =
    modalMode === "edit"
      ? "Edit Show Schedule"
      : isEventSelection
        ? "Select Event from Database"
        : "Configure Show Schedule";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#151221] border border-[#2c2442] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        {/* Header */}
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
              <h3 className="text-lg font-bold text-white">{title}</h3>

              {modalMode === "add" && (
                <p className="text-xs text-slate-400">Step {modalStep} of 2</p>
              )}
            </div>
          </div>

          <button
            disabled={isPending}
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#221c33] transition-colors cursor-pointer disabled:opacity-50"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {isEventSelection && (
          <EventSelectionList
            events={events}
            searchQuery={eventSearch}
            onSearchChange={setEventSearch}
            isLoading={isSearchingEvents}
            onSelectEvent={onSelectEvent}
          />
        )}

        {modalStep === 2 && selectedEvent && (
          <ShowScheduleForm
            selectedEvent={selectedEvent}
            showDate={showDate}
            setShowDate={setShowDate}
            screens={screens}
            screenId={screenId}
            setScreenId={setScreenId}
            startTime={startTime}
            setStartTime={setStartTime}
            isPending={isPending}
            modalMode={modalMode}
            onCancel={onClose}
            onSubmit={onSubmit}
          />
        )}
      </div>
    </div>
  );
}
