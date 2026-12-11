import { FiPlus, FiSearch } from "react-icons/fi";

interface ShowsHeaderProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  onAddShow: () => void;
}

export default function ShowsHeader({
  searchQuery,
  setSearchQuery,
  onAddShow,
}: ShowsHeaderProps) {
  return (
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

        <button
          onClick={onAddShow}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-purple-900/30 transition-all cursor-pointer shrink-0"
        >
          <FiPlus className="w-4 h-4" />
          <span>Add New Show</span>
        </button>
      </div>
    </div>
  );
}
