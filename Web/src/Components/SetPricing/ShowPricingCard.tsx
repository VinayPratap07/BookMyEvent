import {
  FiCalendar,
  FiClock,
  FiMonitor,
  FiSave,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

import PriceInput from "./PriceInput";
import type { ShowPricingItem } from "../../Types/PricingPage_Types";
import type { PriceDraft } from "../../Utils/Pricing";
import { FormatDate, FormatTime } from "../../Utils/Date&Time";

interface ShowPricingCardProps {
  show: ShowPricingItem;
  draft: PriceDraft;
  isDirty: boolean;
  isValid: boolean;
  onPriceChange: (tier: keyof PriceDraft, value: string) => void;
  onSave: () => void;
}

function ShowPricingCard({
  show,
  draft,
  isDirty,
  isValid,
  onPriceChange,
  onSave,
}: ShowPricingCardProps) {
  const configured =
    show.standard_price != null &&
    show.premium_price != null &&
    show.vip_price != null;

  return (
    <div className="p-5 rounded-3xl bg-[#161822] border border-purple-950/50 hover:border-purple-800/60 transition-all flex flex-col xl:flex-row xl:items-center justify-between gap-6">
      {/* Show Information */}
      <div className="flex items-start sm:items-center gap-4 min-w-0">
        <img
          src={show.event_image}
          alt={show.event_name}
          className="w-16 h-24 rounded-xl object-cover border border-[#23263b] shrink-0 bg-[#0c0d12]"
        />

        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-white truncate">
              {show.event_name}
            </h2>

            <span className="px-2 py-0.5 rounded-md bg-purple-950/70 border border-purple-800/40 text-purple-300 text-[10px] font-semibold">
              {show.language}
            </span>

            <span className="px-2 py-0.5 rounded-md bg-[#0c0d12] border border-[#23263b] text-gray-400 text-[10px] font-mono">
              {show.min_age}+ • {show.event_duration}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1.5 text-gray-300 font-medium">
              <FiMonitor className="w-3.5 h-3.5 text-purple-400" />
              {show.screen_name}
            </span>

            <span className="flex items-center gap-1.5">
              <FiCalendar className="w-3.5 h-3.5 text-purple-400" />
              {FormatDate(show.show_date)}
            </span>

            <span className="flex items-center gap-1.5 font-mono">
              <FiClock className="w-3.5 h-3.5 text-purple-400" />
              {FormatTime(show.start_time)}
            </span>
          </div>

          <div className="pt-1">
            {configured ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                <FiCheckCircle className="w-3.5 h-3.5" />
                Pricing active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
                <FiAlertCircle className="w-3.5 h-3.5" />
                Pricing not set
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Pricing Form */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shrink-0">
        <div className="grid grid-cols-3 gap-3">
          {(["standard", "premium", "vip"] as const).map((tier) => (
            <PriceInput
              key={tier}
              tier={tier}
              value={draft[tier]}
              onChange={(value) => onPriceChange(tier, value)}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onSave}
          disabled={!isDirty || !isValid}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all h-[34px] bg-purple-600 hover:bg-purple-700 text-white disabled:bg-[#0c0d12] disabled:border disabled:border-[#23263b] disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          <FiSave className="w-3.5 h-3.5" />
          Save
        </button>
      </div>
    </div>
  );
}

export default ShowPricingCard;
