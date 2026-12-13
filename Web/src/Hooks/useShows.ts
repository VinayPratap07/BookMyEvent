import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getEvents,
  getScreens,
  getShow,
  uploadShow,
} from "../API/OrganizerApi";
import type { CentralEvent, Show } from "../Types/Show_Types";

export interface AddShowPayload {
  eventId: string;
  screenId: string;
  startTime: string;
  showDate: string;
}

export function useShow(eventSearch: string = "") {
  const queryClient = useQueryClient();
  const trimmedSearch = eventSearch.trim();

  const { mutate: addShow, isPending } = useMutation({
    mutationFn: (payload: AddShowPayload) => uploadShow(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Shows"] });
    },
  });

  const {
    data = [],
    isLoading,
    isError,
  } = useQuery<Show[]>({
    queryKey: ["Shows"],
    queryFn: getShow,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const {
    data: events = [],
    isFetching: isSearchingEvents,
    isError: isEventsError,
  } = useQuery<CentralEvent[]>({
    queryKey: ["Events", trimmedSearch],
    queryFn: () => getEvents(trimmedSearch),
    enabled: trimmedSearch.length > 0, // Prevents initial fetch; only runs when search is non-empty
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const { data: ScreensList = [] } = useQuery({
    queryKey: ["screens"],
    queryFn: getScreens,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
  console.log(ScreensList);
  return {
    addShow,
    isPending,
    data,
    isLoading,
    isError,
    events,
    isSearchingEvents,
    isEventsError,
    ScreensList,
  };
}
