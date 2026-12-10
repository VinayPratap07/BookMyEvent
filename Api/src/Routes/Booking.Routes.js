const { Router } = require("express");
const {
  BookingSummary,
  createBookingSession,
  getUserBookings,
} = require("../Controller/Booking.Controller");

const routes = Router();

routes.get("/getBookingSummary", BookingSummary);
routes.post("/create-session", createBookingSession);
routes.get("/bookings", getUserBookings);

module.exports = routes;
