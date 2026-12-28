import { useQuery } from "@tanstack/react-query";
import { boardingHouseApi } from "../../../api/boardingHouse.api";

export const BOARDING_HOUSE_QUERY_KEY = ["boarding-house"] as const;

export const useBoardingHouseInfo = () =>
  useQuery({
    queryKey: BOARDING_HOUSE_QUERY_KEY,
    queryFn: boardingHouseApi.getInfo,
    staleTime: 1000 * 60 * 5,
  });
