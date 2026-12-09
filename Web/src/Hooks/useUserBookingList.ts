import { useQuery } from "@tanstack/react-query";
import { getBookingList } from "../API/OrganizerApi";

export function useUserBookingList() {
  const { isLoading, error, data } = useQuery({
    queryKey: ["UserList"],
    queryFn: getBookingList,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  return { isLoading, error, data };
}
