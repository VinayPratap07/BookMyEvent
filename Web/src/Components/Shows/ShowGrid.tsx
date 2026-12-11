import type { Show } from "../../Types/Show_Types";
import ShowCard from "./ShowCard";

interface ShowsGridProps {
  shows: Show[];
  onEdit: (show: Show) => void;
}

export default function ShowsGrid({ shows, onEdit }: ShowsGridProps) {
  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5">
      {shows.map((show) => (
        <ShowCard key={show.show_id} show={show} onEdit={onEdit} />
      ))}

      {shows.length === 0 && (
        <div className="col-span-full bg-[#151221] border border-[#241e35] rounded-2xl p-12 text-center">
          <p className="text-slate-400 text-sm">
            No active shows match your search.
          </p>
        </div>
      )}
    </div>
  );
}
