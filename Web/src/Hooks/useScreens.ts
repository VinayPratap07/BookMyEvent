import { useState } from "react";
import type { Screen, ScreenFormData } from "../Types/screen_Type";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addScreens, getScreens } from "../API/OrganizerApi";

export function useScreens() {
  const [screens, setScreens] = useState<Screen[]>([]);
  const queryClient = useQueryClient();

  const {
    isLoading,
    error,
    data: sc = [],
  } = useQuery({
    queryKey: ["screens"],
    queryFn: getScreens,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const AddMutation = useMutation({
    mutationFn: addScreens,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["screens"],
      });
    },
  });

  const addScreen = (data: ScreenFormData) => {
    if (data.total_rows * data.total_columns !== data.total_seats) {
      console.log("data");
      return;
    }

    AddMutation.mutate({
      ScreenName: data.screen_name,
      ScreenType: data.screen_type,
      totalSeats: data.total_seats,
      totalRows: data.total_rows,
      totalColumns: data.total_columns,
    });
  };

  const updateScreen = (id: string, data: ScreenFormData) => {
    setScreens((prev) =>
      prev.map((screen) =>
        screen.screen_id === id ? { ...screen, ...data } : screen,
      ),
    );
  };

  const deleteScreen = (id: string) => {
    setScreens((prev) => prev.filter((screen) => screen.screen_id !== id));
  };

  const totalCapacity = sc.reduce(
    (total: number, sc: Screen) => total + sc.total_seats,
    0,
  );

  const activeScreensCount = screens.filter(
    (screen) => screen.status === "Operational",
  ).length;

  return {
    sc,
    isLoading,
    error,
    addScreen,
    updateScreen,
    deleteScreen,
    totalCapacity,
    activeScreensCount,
  };
}
