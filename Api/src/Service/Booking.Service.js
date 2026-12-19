const { pool } = require("../Database/Connection");
const { calculatePrice } = require("./Pricing.Service");
const { getSeats } = require("./Seat.Service");
const { randomUUID } = require("crypto");
const { acquireSeatLocks, releaseSeatLocks } = require("./SeatLock.Service");
const { isSeatLocked } = require("../Utils/BookingHelper");

async function initiateBooking(seatIds, showId, userId) {
  const connection = await pool.getConnection();
  let bookingToken = null;
  let transactionStarted = false;
  let transactionCommitted = false;

  try {
    const locked = await isSeatLocked(showId, seatIds);
    if (locked) {
      throw new Error("SEATS_UNAVAILABLE");
    }

    await connection.beginTransaction();
    transactionStarted = true;

    // 1. Get database rows and lock them for this transaction
    const seats = await getSeats(connection, seatIds, showId);

    // 2. Validate availability
    if (
      seats.length !== seatIds.length ||
      seats.some((seat) => seat.status !== "OPEN")
    ) {
      throw new Error("SEATS_UNAVAILABLE");
    }

    // 3. Acquire temporary Redis locks
    const lockResult = await acquireSeatLocks(showId, seatIds);

    if (!lockResult.success) {
      console.log(lockResult);
      throw new Error("SEATS_UNAVAILABLE");
    }

    bookingToken = lockResult.bookingToken;
    console.log("Booking token", bookingToken);

    // 4. Calculate total amount using DB prices
    const totalAmount = await calculatePrice(seats);

    // 5. Create booking
    const bookingId = randomUUID();
    await connection.query(
      `INSERT INTO bookings
       (booking_id, booked_by, show_id, total_amount, status)
       VALUES (?, ?, ?, ?, 'PROCESSING')`,
      [bookingId, userId, showId, totalAmount],
    );

    // 6. Insert booking seats
    for (const seat of seats) {
      await connection.query(
        `INSERT INTO booking_seats
         (booking_id_ref, show_seat_id_ref, price)
         VALUES (?, ?, ?)`,
        [bookingId, seat.show_seat_id, seat.price],
      );
    }

    await connection.commit();
    transactionCommitted = true;

    return {
      bookingId,
      bookingToken,
      amount: totalAmount,
    };
  } catch (error) {
    if (transactionStarted && !transactionCommitted) {
      await connection.rollback();
    }

    // Release Redis locks if MySQL booking creation failed
    if (bookingToken) {
      await releaseSeatLocks(showId, seatIds, bookingToken);
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function confirmBooking(session) {
  const connection = await pool.getConnection();

  let transactionCommitted = false;

  try {
    await connection.beginTransaction();

    const bookingId = session.metadata.bookingId;
    const bookingToken = session.metadata.bookingToken;
    const showId = session.metadata.showId;
    const paymentIntentId = session.payment_intent;

    const amount = session.amount_total / 100;
    const completedAt = new Date(session.created * 1000);

    // 1. Check booking status
    const [bookings] = await connection.query(
      `SELECT status
       FROM bookings
       WHERE booking_id = ?
       FOR UPDATE`,
      [bookingId],
    );

    if (!bookings.length) {
      throw new Error("BOOKING_NOT_FOUND");
    }

    if (bookings[0].status === "BOOKED") {
      await connection.commit();
      transactionCommitted = true;

      return {
        success: true,
        message: "Booking already confirmed",
        bookingId,
      };
    }

    // 2. Insert payment
    await connection.query(
      `INSERT INTO payment_info
       (
         booking_id_ref,
         transaction_id,
         amount,
         payment_method,
         payment_status,
         completed_at
       )
       VALUES (?, ?, ?, ?, ?, ?)`,
      [bookingId, paymentIntentId, amount, "Card", "COMPLETED", completedAt],
    );

    // 3. Retrieve seat IDs
    const [rows] = await connection.query(
      `SELECT ss.show_seat_id
       FROM show_seats ss
       JOIN booking_seats bs
         ON ss.show_seat_id = bs.show_seat_id_ref
       WHERE bs.booking_id_ref = ?`,
      [bookingId],
    );

    const seatIds = rows.map((row) => row.show_seat_id);

    // 4. Update seats
    await connection.query(
      `UPDATE show_seats ss
       JOIN booking_seats bs
         ON ss.show_seat_id = bs.show_seat_id_ref
       SET ss.status = 'BOOKED'
       WHERE bs.booking_id_ref = ?
       AND ss.status = 'OPEN'`,
      [bookingId],
    );

    // 5. Update booking
    await connection.query(
      `UPDATE bookings
       SET status = 'BOOKED'
       WHERE booking_id = ?`,
      [bookingId],
    );

    // 6. Commit transaction
    await connection.commit();
    transactionCommitted = true;

    // 7. Release Redis locks
    try {
      await releaseSeatLocks(showId, seatIds, bookingToken);
    } catch (redisError) {
      console.error("Redis lock release failed:", redisError);
    }

    return {
      success: true,
      message: "Booking confirmed successfully",
      bookingId,
    };
  } catch (error) {
    if (!transactionCommitted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { initiateBooking, confirmBooking };
