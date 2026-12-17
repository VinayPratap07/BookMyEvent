const { pool } = require("../Database/Connection");
const {
  saveScreenLayoutService,
  getScreenLayoutService,
} = require("../Service/Seat.Service");

async function createVenue(req, res) {
  const { venue_name, venue_address, maps_link } = req.body;
  const { id } = req.user;

  if (!venue_name || !venue_address || !maps_link) {
    return res.status(422).json({ message: "All fields are required" });
  }

  try {
    await pool.query(
      `INSERT INTO venue (venue_name, venue_address, venue_map_link, owned_by)
            VALUES(?,?,?,?)`,
      [venue_name, venue_address, maps_link, id],
    );

    return res.status(201).json({
      message: "Venue created successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Field already exists",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function createScreen(req, res) {
  const { ScreenName, ScreenType, totalSeats, totalRows, totalColumns } =
    req.body;
  const venue_id = req.user.venueId;

  if (!ScreenName || !venue_id || !totalSeats || !totalRows || !totalColumns) {
    return res.status(422).json({ message: "All fields are required" });
  }

  if (totalColumns * totalRows !== totalSeats) {
    return res.status(400).json({ message: "Invalid layout count" });
  }

  try {
    await pool.query(
      `INSERT INTO screens(screen_name, screen_type, venue_id_ref, total_seats, total_rows, total_columns)
            VALUES(?,?,?,?,?,?)`,
      [ScreenName, ScreenType, venue_id, totalSeats, totalRows, totalColumns],
    );

    return res.status(201).json({
      message: "screen created successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Screen already exists",
      });
    }

    console.error("creation error:", error.message);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function getScreens(req, res) {
  const { venueId } = req.user;

  try {
    const [screens] = await pool.query(
      `SELECT  * FROM screens
        WHERE venue_id_ref = ?`,
      [venueId],
    );

    return res.status(200).json({ screens: screens });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
}

async function saveScreenLayout(req, res) {
  try {
    const result = await saveScreenLayoutService(req.layoutData);

    return res.status(200).json({
      message: "Screen layout saved successfully",
      ...result,
    });
  } catch (error) {
    console.error(error);

    return res.status(error.statusCode || 500).json({
      message:
        error.statusCode === 404
          ? error.message
          : "Failed to save screen layout",
    });
  }
}

async function getScreenLayout(req, res) {
  const { screenId } = req.query;

  if (!screenId) {
    return res.status(400).json({
      success: false,
      message: "Valid screen ID is required",
    });
  }
  try {
    const { screen, seats } = await getScreenLayoutService(screenId);

    return res.status(200).json({
      success: true,
      layout: {
        screen_id: screen.id,
        row_count: screen.total_rows || 0,
        column_count: screen.total_columns || 0,
        target_capacity: screen.total_seats || 0,
        seats: seats || [],
      },
      screen,
    });
  } catch (error) {
    console.error("Get screen layout error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch screen layout",
    });
  }
}

async function addEvent(req, res) {
  const {
    event_name,
    event_description,
    event_type,
    event_imgLink,
    event_duration,
    released_at,
    min_age,
    genre,
    language,
  } = req.body;

  if (
    !event_name ||
    !event_description ||
    !event_type ||
    !event_imgLink ||
    !event_duration ||
    !released_at ||
    !min_age ||
    !genre ||
    !language
  ) {
    return res.status(422).json({ message: "All fields are required" });
  }

  console.log("Reached here");

  try {
    await pool.query(
      `INSERT INTO  events(event_name, event_description, event_type, event_image, event_duration, released_at, min_age, genere, language)
        values(?,?,?,?,?,?,?,?,?);`,
      [
        event_name,
        event_description,
        event_type,
        event_imgLink,
        event_duration,
        released_at,
        min_age,
        genre,
        language,
      ],
    );

    return res.status(201).json({ message: "Event created " });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Failed to add event" });
  }
}

async function getEvents(req, res) {
  const { searchQuery } = req.query;
  try {
    const [events] = await pool.query(
      `
      SELECT *
      FROM events
      WHERE event_name LIKE ?
      `,
      [`%${searchQuery || ""}%`],
    );

    return res.status(200).json(events);
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
}

async function createShow(req, res) {
  const { eventId, startTime, screenId, showDate } = req.body;
  console.log(req.body);

  if (!eventId || !screenId || !startTime || !showDate) {
    console.log(req.body);
    return res.status(422).json({ message: "All fields are required" });
  }

  try {
    await pool.query(
      `INSERT INTO shows(event_id_ref, screen_id_ref, start_time,  show_date)
                VALUES(?,?,?,?)`,
      [eventId, screenId, startTime, showDate],
    );

    return res.status(201).json({ message: "Added" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Failed to add show" });
  }
}

async function getShows(req, res) {
  const { venueId } = req.user;

  try {
    const [shows] = await pool.query(
      `SELECT
        sh.show_id,
        sh.show_date,
        sh.start_time,

        e.event_id,
        e.event_name,
        e.event_type,
        e.event_image,
        e.event_duration,
        e.language,
        e.min_age,

        sc.screen_id,
        sc.screen_name,

        MAX(CASE
            WHEN s.seat_type = 'STANDARD' THEN ss.price
        END) AS standard_price,

        MAX(CASE
            WHEN s.seat_type = 'PREMIUM' THEN ss.price
        END) AS premium_price,

        MAX(CASE
            WHEN s.seat_type = 'VIP' THEN ss.price
        END) AS vip_price

      FROM shows sh

      JOIN events e
          ON sh.event_id_ref = e.event_id

      JOIN screens sc
          ON sh.screen_id_ref = sc.screen_id

      LEFT JOIN show_seats ss
          ON sh.show_id = ss.show_id_ref

      LEFT JOIN seats s
          ON ss.seat_id_ref = s.seat_id

      WHERE sc.venue_id_ref = ?
        AND TIMESTAMP(sh.show_date, sh.start_time) > NOW()

      GROUP BY
          sh.show_id,
          e.event_id,
          sc.screen_id

      ORDER BY
          sh.show_date,
          sh.start_time;`,
      [venueId],
    );

    if (shows.length === 0) {
      return res.status(404).json({ res: "No upcoming shows found" });
    }

    return res.status(200).json({ shows });
  } catch (error) {
    console.log(error);

    return res.status(500).json(error);
  }
}

async function setSeatPricingForShow(req, res) {
  const { show_id, seat_prices } = req.body;

  if (!show_id || !Array.isArray(seat_prices) || seat_prices.length === 0) {
    return res.status(422).json({
      message: "Show ID and seat prices are required",
    });
  }

  const seenTypes = new Set();

  for (const item of seat_prices) {
    if (!item || typeof item !== "object") {
      return res.status(422).json({
        message: "Invalid seat pricing data",
      });
    }

    const { seat_type, price } = item;

    if (
      typeof seat_type !== "string" ||
      !seat_type.trim() ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return res.status(422).json({
        message: "Each seat type must have a valid price",
      });
    }

    const normalizedType = seat_type.trim().toLowerCase();

    if (seenTypes.has(normalizedType)) {
      return res.status(422).json({
        message: "Duplicate seat types are not allowed",
      });
    }

    seenTypes.add(normalizedType);
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Verify that the show exists
    const [shows] = await connection.query(
      `SELECT
      show_id,
      screen_id_ref,
      show_date,
      start_time,
      TIMESTAMP(show_date, start_time) AS show_datetime,
      NOW() AS current_datetime,
      TIMESTAMP(show_date, start_time) > NOW() AS is_upcoming
   FROM shows
   WHERE show_id = ?
   FOR UPDATE`,
      [show_id],
    );

    if (shows.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Show not found",
      });
    }

    if (!shows[0].is_upcoming) {
      await connection.rollback();
      console.log("can not set prices");
      return res.status(422).json({
        message:
          "Cannot update pricing for a show that has already started or passed",
      });
    }

    let totalSeatsPriced = 0;

    for (const item of seat_prices) {
      const seatType = item.seat_type.trim();
      const price = item.price;

      // Insert or update all seats belonging to this category
      // Only actual seat cells are included (not aisles or gaps).
      const [result] = await connection.query(
        `INSERT INTO show_seats
          (show_id_ref, seat_id_ref, price)
        SELECT
          ?,
          s.seat_id,
          ?
        FROM seats AS s
        WHERE s.screen_id_ref = ?
          AND s.cell_type = 'seat'
          AND LOWER(s.seat_type) = LOWER(?)
        ON DUPLICATE KEY UPDATE
          price = VALUES(price)`,
        [show_id, price, shows[0].screen_id_ref, seatType],
      );

      totalSeatsPriced += result.affectedRows;
    }

    await connection.commit();

    return res.status(200).json({
      message: "Seat pricing configured successfully",
      total_seats_affected: totalSeatsPriced,
    });
  } catch (error) {
    await connection.rollback();

    console.error("Seat pricing error:", error);

    return res.status(500).json({
      message: "Failed to configure seat pricing",
    });
  } finally {
    connection.release();
  }
}

async function getUserBookingList(req, res) {
  const { venueId } = req.user;

  try {
    const [users] = await pool.query(
      `SELECT
          u.user_id AS userId,
          u.full_name AS name,
          u.email,

          CONCAT(e.event_name, ' - ', sh.show_date, ' ', sh.start_time) AS booked_show,

          s.screen_name AS screen,

          GROUP_CONCAT(
              CONCAT(se.row_label, se.seat_number)
              ORDER BY se.row_label, se.seat_number
              SEPARATOR ', '
          ) AS booked_seats,

          b.created_at AS booked_at

      FROM bookings b

      JOIN users u
          ON b.booked_by = u.user_id

      JOIN shows sh
          ON b.show_id = sh.show_id

      JOIN events e
          ON sh.event_id_ref = e.event_id

      JOIN screens s
          ON sh.screen_id_ref = s.screen_id

      JOIN venue v
          ON s.venue_id_ref = v.venue_id

      JOIN booking_seats bs
          ON b.booking_id = bs.booking_id_ref

      JOIN show_seats ss
          ON bs.show_seat_id_ref = ss.show_seat_id

      JOIN seats se
          ON ss.seat_id_ref = se.seat_id

      WHERE
          v.venue_id = ?

          AND b.status = 'BOOKED'

      GROUP BY
          u.user_id,
          u.full_name,
          u.email,
          e.event_id,
          sh.show_id,
          s.screen_id,
          b.booking_id,
          b.created_at

      ORDER BY b.created_at DESC;`,
      [venueId],
    );

    return res.status(200).json({ users });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error });
  }
}

module.exports = {
  createVenue,
  createScreen,
  getScreens,
  saveScreenLayout,
  addEvent,
  createShow,
  setSeatPricingForShow,
  getScreenLayout,
  getEvents,
  getShows,
  getUserBookingList,
};
