import { FiSearch } from "react-icons/fi";

export type PricingFilter = "all" | "unpriced" | "priced";

interface PricingFiltersProps {
  searchTerm: string;
  filterStatus: PricingFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: PricingFilter) => void;
}

const filters: { value: PricingFilter; label: string }[] = [
  { value: "all", label: "All Shows" },
  { value: "unpriced", label: "Pending Pricing" },
  { value: "priced", label: "Configured" },
];

function PricingFilters({
  searchTerm,
  filterStatus,
  onSearchChange,
  onFilterChange,
}: PricingFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
      <div className="relative flex-1 max-w-md">
        <FiSearch className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />

        <input
          type="text"
          placeholder="Search by movie or screen name..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-[#161822] border border-[#23263b] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 outline-none focus:border-purple-600 transition-colors"
        />
      </div>

      <div className="flex items-center gap-2 bg-[#161822] p-1 rounded-xl border border-[#23263b] self-start">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => onFilterChange(filter.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterStatus === filter.value
                ? "bg-purple-600 text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default PricingFilters;
