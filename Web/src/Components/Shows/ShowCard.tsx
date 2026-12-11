import {
  FiEdit2,
  FiCalendar,
  FiClock,
  FiMonitor,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowRight,
} from "react-icons/fi";
import type { Show } from "../../Types/Show_Types";
import { isPricingConfigured } from "../../Utils/Show.Util";
import { Link } from "react-router-dom";
import { FormatDate, FormatTime } from "../../Utils/Date&Time";

interface ShowCardProps {
  show: Show;
  onEdit: (show: Show) => void;
}

export default function ShowCard({ show, onEdit }: ShowCardProps) {
  const configured = isPricingConfigured(show);

  return (
    <div className="bg-[#151221] border border-[#241e35] hover:border-[#352b50] rounded-2xl p-4 flex flex-col sm:flex-row gap-4 transition-all">
      {/* Poster */}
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

      {/* Details */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-bold text-white leading-snug">
              {show.event_name}
            </h2>

            <button
              onClick={() => onEdit(show)}
              title="Edit Show"
              className="p-2 rounded-lg bg-[#1e1930] hover:bg-[#2a2342] text-purple-400 hover:text-purple-300 border border-[#2d2547] transition-colors cursor-pointer shrink-0"
            >
              <FiEdit2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-400">
            <span className="bg-[#1d182d] border border-[#2b2442] px-2.5 py-1 rounded-md">
              {show.language}
            </span>

            <span className="bg-[#1d182d] border border-[#2b2442] px-2.5 py-1 rounded-md flex items-center gap-1">
              <FiClock className="w-3 h-3 text-purple-400" />
              {show.event_duration}
            </span>
          </div>

          {/* Schedule */}
          <div className="mt-4 bg-[#100d1a] border border-[#201a30] rounded-xl p-3 grid grid-cols-3 gap-2 text-xs">
            <div>
              <span className="text-slate-500 block mb-0.5 flex items-center gap-1">
                <FiCalendar className="w-3 h-3 text-purple-400" />
                Date
              </span>

              <span className="text-slate-200 font-medium">
                {FormatDate(show.show_date)}
              </span>
            </div>

            <div>
              <span className="text-slate-500 block mb-0.5 flex items-center gap-1">
                <FiClock className="w-3 h-3 text-purple-400" />
                Time
              </span>

              <span className="text-slate-200 font-medium">
                {FormatTime(show.start_time)}
              </span>
            </div>

            <div>
              <span className="text-slate-500 block mb-0.5 flex items-center gap-1">
                <FiMonitor className="w-3 h-3 text-purple-400" />
                Screen
              </span>

              <span className="text-slate-200 font-medium">
                {show.screen_name}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Status */}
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

              <Link
                to="/organizer/user/bookings"
                className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer shrink-0"
              >
                <span>Set Pricing</span>
                <FiArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
