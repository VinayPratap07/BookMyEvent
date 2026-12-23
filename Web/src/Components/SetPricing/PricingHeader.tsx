import { FiAlertCircle, FiTag } from "react-icons/fi";

interface PricingHeaderProps {
  totalShows: number;
  unpricedCount: number;
}

function PricingHeader({ totalShows, unpricedCount }: PricingHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-purple-950/40 gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Show Tier Pricing
        </h1>

        <p className="text-sm text-gray-400 mt-1">
          Configure Standard, Premium, and VIP ticket rates for scheduled shows.
        </p>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <div className="px-3.5 py-2 rounded-xl bg-[#161822] border border-purple-950/50 flex items-center gap-2">
          <FiTag className="w-4 h-4 text-purple-400" />
          <span className="text-gray-400">Total Shows:</span>
          <span className="font-bold text-white font-mono">{totalShows}</span>
        </div>

        {unpricedCount > 0 && (
          <div className="px-3.5 py-2 rounded-xl bg-amber-950/30 border border-amber-800/40 flex items-center gap-2 text-amber-300">
            <FiAlertCircle className="w-4 h-4" />
            <span className="font-semibold">{unpricedCount} Unpriced</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default PricingHeader;
