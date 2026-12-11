import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getShow, uploadShow } from "../API/OrganizerApi";
import type { Show } from "../Types/Show_Types";

export interface AddShowPayload {
  eventId: string;
  screenId: string;
  startTime: string;
  showDate: string;
}

export function useShow() {
  const queryClient = useQueryClient();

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

  return { addShow, isPending, data, isLoading, isError };
}
