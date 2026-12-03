import { useMutation } from "@tanstack/react-query";
import { uploadShow } from "../API/OrganizerApi";

export function useShow() {
  const { mutate: show, isPending } = useMutation({
    mutationFn: uploadShow,
    onSuccess: () => {
      console.log("Show uploaded");
    },
  });

  const addShow = (data: any, eventId: string) => {
    console.log(data);
    show({
      eventId: eventId,
      screenId: "433d75b1-ef15-11f1-9814-e63b67420063",
      startTime: data.start_time,
      showDate: data.show_date,
    });
  };

  return { addShow, isPending };
}
