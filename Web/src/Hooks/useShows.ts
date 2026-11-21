import { useMutation } from "@tanstack/react-query";
import { uploadShow } from "../API/OrganizerApi";

export function useShow() {
  const { mutate: show, isPending } = useMutation({
    mutationFn: uploadShow,
    onSuccess: () => {
      console.log("Show uploaded");
    },
  });

  const addShow = (data: any) => {
    show({
      eventId: data.eventId,
      screenId: data.screenId,
      startTime: data.startTime,
      showDate: data.showDate,
    });
  };

  return { addShow, isPending };
}
