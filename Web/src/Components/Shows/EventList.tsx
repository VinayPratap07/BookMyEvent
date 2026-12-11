import { useState } from "react";
import { FiSearch, FiArrowRight } from "react-icons/fi";
import type { CentralEvent } from "../../Types/Show_Types";
import { CENTRAL_EVENTS } from "../../Utils/Show.Util";

interface EventSelectionStepProps {
  onSelectEvent: (event: CentralEvent) => void;
}

export default function EventSelectionList({
  onSelectEvent,
}: EventSelectionStepProps) {
  const [eventSearch, setEventSearch] = useState("");

  const filteredEvents = CENTRAL_EVENTS.filter((event) =>
    event.event_name.toLowerCase().includes(eventSearch.toLowerCase()),
  );

  return (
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
        {filteredEvents.map((event) => (
          <button
            key={event.event_id}
            type="button"
            onClick={() => onSelectEvent(event)}
            className="w-full flex items-center gap-3.5 p-3 rounded-xl bg-[#1b162b] hover:bg-[#241d38] border border-[#292240] hover:border-purple-500/60 text-left transition-all cursor-pointer group"
          >
            <img
              src={event.event_image}
              alt={event.event_name}
              className="w-12 h-16 rounded-lg object-cover shrink-0 bg-[#100d1a]"
            />

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white group-hover:text-purple-300 truncate">
                {event.event_name}
              </p>

              <p className="text-xs text-slate-400 mt-0.5">
                {event.language} • {event.event_duration} • {event.min_age}+
              </p>

              <p className="text-[11px] font-mono text-slate-500 mt-1 truncate">
                ID: {event.event_id}
              </p>
            </div>

            <FiArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 shrink-0" />
          </button>
        ))}

        {filteredEvents.length === 0 && (
          <p className="text-center text-sm text-slate-400 py-8">
            No events found.
          </p>
        )}
      </div>
    </div>
  );
}
