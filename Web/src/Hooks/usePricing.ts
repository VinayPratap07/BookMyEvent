import { useQuery } from "@tanstack/react-query";
import { getShow } from "../API/OrganizerApi";

export function usePricing() {
  const {
    isLoading,
    error,
    data: shows,
  } = useQuery({
    queryKey: ["ActiveShows"],
    queryFn: getShow,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
  console.log(shows);

  return { isLoading, error, shows };
}
