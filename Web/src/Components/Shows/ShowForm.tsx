import { FiFilm } from "react-icons/fi";
import type { CentralEvent, ShowFormData } from "../../Types/Show_Types";

export interface ScreenOption {
  screen_id: string;
  label?: string;
  screen_name?: string;
  name?: string;
}

interface ShowScheduleFormProps {
  selectedEvent: CentralEvent;
  showDate: string;
  setShowDate: (value: string) => void;
  screens: ScreenOption[];
  screenId: string;
  setScreenId: (value: string) => void;
  startTime: string;
  setStartTime: (value: string) => void;
  isPending: boolean;
  modalMode: "add" | "edit";
  onCancel: () => void;
  onSubmit: (data: ShowFormData) => void;
}

export default function ShowScheduleForm({
  selectedEvent,
  showDate,
  setShowDate,
  screens,
  screenId,
  setScreenId,
  startTime,
  setStartTime,
  isPending,
  modalMode,
  onCancel,
  onSubmit,
}: ShowScheduleFormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!showDate || !screenId || !startTime) return;

    onSubmit({
      eventId: selectedEvent.event_id,
      screenId,
      showDate,
      startTime: startTime.length === 5 ? `${startTime}:00` : startTime,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5">
      {/* Selected Event */}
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

      {/* Date */}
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

      {/* Screen */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Select Screen
        </label>

        <select
          required
          value={screenId}
          onChange={(e) => setScreenId(e.target.value)}
          disabled={screens.length === 0}
          className="w-full bg-[#0f0c18] border border-[#2a2240] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 disabled:opacity-50"
        >
          {screens.length === 0 ? (
            <option value="">No screens available</option>
          ) : (
            screens.map((screen) => (
              <option key={screen.screen_id} value={screen.screen_id}>
                {screen.label ??
                  screen.screen_name ??
                  screen.name ??
                  screen.screen_id}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Time */}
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

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#241e35]">
        <button
          type="button"
          disabled={isPending}
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-[#1e1930] hover:bg-[#28213f] transition-colors cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending || screens.length === 0}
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
  );
}
