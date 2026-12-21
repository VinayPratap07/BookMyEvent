import { useQuery } from "@tanstack/react-query";
import HeroSection from "../../Components/UsersComponents/Hero.Section";

import { getAllEvents } from "../../API/ShowApi";
import LoadingScreen from "../../Components/Loading";
import ErrorState from "../../Components/Error";
import type { Show } from "../../Types/API_Response";
import Card from "../../Components/UsersComponents/card";

function HomePage() {
  const { isLoading, error, data } = useQuery({
    queryKey: ["events"],
    queryFn: getAllEvents,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  console.log(data);

  if (isLoading) {
    return <LoadingScreen />;
  }
  if (error) {
    return <ErrorState />;
  }

  return (
    <div>
      <HeroSection />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          <span className="h-7 w-1 rounded-full bg-purple-500" />
          Recommended Movies
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.show.map((event: Show) => (
            <Card key={event.event_id} shows={event} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
