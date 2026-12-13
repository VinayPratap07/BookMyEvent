import axios from "axios";
import type { ScreenLayoutPayload } from "../Types/ScreenLayout_Type";
import type { ShowSeatPrices } from "../Types/PricingPage_Types";

const api = axios.create({
  baseURL: "http://localhost:3000/api/organiser",
});

export const addScreens = async (data: {
  ScreenName: string;
  ScreenType: string;
  totalSeats: Number;
  totalRows: Number;
  totalColumns: Number;
}) => {
  const res = await api.post("/addScreen", data, { withCredentials: true });

  return res.data;
};

export const getScreens = async () => {
  const res = await api.get("/screens", { withCredentials: true });

  return res.data.screens;
};

//Events API
export const getEvents = async (sQuery: string) => {
  const res = await api.get(`/events?searchQuery=${sQuery}`, {
    withCredentials: true,
  });

  return res.data;
};

export const addEvents = async (data: {
  event_name: string;
  event_description: string;
  event_type: string;
  event_imgLink: string;
  event_duration: Number;
  released_at: string;
  min_age: Number;
  genre: string;
  language: string;
}) => {
  const res = await api.post("/events", data, { withCredentials: true });

  return res.data;
};

//Layout API
export const uploadLayout = async (data: ScreenLayoutPayload) => {
  const res = await api.post("/layout", data, {
    withCredentials: true,
  });

  return res.data;
};

export const getLayout = async (screenId: string) => {
  const res = await api.get(`/layout?screenId=${screenId}`, {
    withCredentials: true,
  });

  return res.data;
};

//Shows API
export const uploadShow = async (data: {
  eventId: string;
  screenId: string;
  startTime: string;
  showDate: string;
}) => {
  const res = await api.post("/show", data, { withCredentials: true });
  return res.data;
};

export const getShow = async () => {
  const res = await api.get("/show", { withCredentials: true });

  return res.data.shows;
};

export const uploadShowPrice = async (data: ShowSeatPrices) => {
  const res = await api.post("/showSeatPrice", data, { withCredentials: true });
  return res.data;
};

export const getBookingList = async () => {
  const res = await api.get("/users", { withCredentials: true });
  return res.data.users;
};
