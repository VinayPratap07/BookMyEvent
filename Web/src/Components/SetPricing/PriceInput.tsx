import type { PriceDraft } from "../../Utils/Pricing";

interface PriceInputProps {
  tier: keyof PriceDraft;
  value: string;
  onChange: (value: string) => void;
}

const tierConfig = {
  standard: {
    label: "Standard",
    color: "text-purple-300",
  },
  premium: {
    label: "Premium",
    color: "text-indigo-300",
  },
  vip: {
    label: "VIP",
    color: "text-amber-300",
  },
};

function PriceInput({ tier, value, onChange }: PriceInputProps) {
  const config = tierConfig[tier];

  return (
    <div>
      <label className={`block text-[11px] font-semibold ${config.color} mb-1`}>
        {config.label} (₹)
      </label>

      <input
        type="number"
        min="1"
        step="1"
        placeholder="Price"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full sm:w-28 bg-[#0c0d12] border border-[#38304e] focus:border-purple-500 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none transition-colors"
      />
    </div>
  );
}

export default PriceInput;
