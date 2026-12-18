const { redisClient } = require("../Database/redis");

async function isSeatLocked(showId, seatId) {
  const key = `seatlock:${showId}:${seatId}`;

  return (await redisClient.exists(key)) === 1;
}

module.exports = { isSeatLocked };
