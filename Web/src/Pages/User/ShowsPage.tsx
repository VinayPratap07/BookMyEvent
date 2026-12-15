import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllShows } from "../../API/ShowApi";
import LoadingScreen from "../../Components/Loading";
import ErrorState from "../../Components/Error";
import { useParams, useSearchParams } from "react-router-dom";
import type { ShowsApiResponse } from "../../Types/API_Response";
import DateFilter from "../../Components/UsersComponents/Date&Filter";
import EventHeader from "../../Components/UsersComponents/EventHeader";
import VenuesList from "../../Components/UsersComponents/VenuesList";

function EventShowPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const dateQuery = searchParams.get("date")?.trim() ?? "";

  // Preserve event metadata across date switches when API returns event: null
  const [cachedEvent, setCachedEvent] =
    useState<ShowsApiResponse["event"]>(null);

  const handleDateChange = (date: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("date", date);
    setSearchParams(params);
  };

  const { isLoading, error, data } = useQuery<ShowsApiResponse>({
    queryKey: ["AvailableShows", id, dateQuery],
    queryFn: () => getAllShows(id!, dateQuery),
    enabled: !!id,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (data?.event) {
      setCachedEvent(data.event);
    }
  }, [data?.event]);

  if (!id) {
    return <ErrorState />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error || !data?.success) {
    return <ErrorState />;
  }

  const activeEvent = data.event ?? cachedEvent;
  const venues = data.venues ?? [];

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* 1. Event Meta Header */}
      {activeEvent && (
        <section className="border-b border-purple-100 bg-white">
          <EventHeader event={activeEvent} />
        </section>
      )}

      {/* 2. Date Strip & Filter Bar (Sticky) */}
      <DateFilter selectedDate={dateQuery} onDateChange={handleDateChange} />

      {/* 3. Availability Legend */}
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-end gap-5 text-[11px] font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span>Fast Filling</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            <span>Almost Full</span>
          </div>
        </div>
      </div>

      {/* 4. Venues & Shows Section */}
      <main className="mx-auto max-w-7xl space-y-3 px-4 sm:px-6 lg:px-8">
        {venues.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              {data.message ||
                "No shows found for this event on the selected date"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try selecting a different date above.
            </p>
          </div>
        ) : (
          venues.map((venue) => (
            <div
              key={venue.venue_id}
              className="flex flex-col rounded-xl border border-purple-100 bg-white p-5 shadow-xs transition hover:border-purple-200 lg:flex-row lg:items-center lg:gap-8"
            >
              <VenuesList venue={venue} />
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default EventShowPage;
