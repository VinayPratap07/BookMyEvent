import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getShow, uploadShowPrice } from "../API/OrganizerApi";
import type { ShowSeatPrices } from "../Types/PricingPage_Types";

export function usePricing() {
  const queryClient = useQueryClient();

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

  const mutation = useMutation({
    mutationFn: uploadShowPrice,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["ActiveShows"],
      });
    },
  });

  const addPrices = (data: ShowSeatPrices) => {
    mutation.mutate({
      show_id: data.show_id,
      seat_prices: data.seat_prices,
    });
  };

  return {
    isLoading,
    error,
    shows,
    addPrices,
    isPending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
  };
}
