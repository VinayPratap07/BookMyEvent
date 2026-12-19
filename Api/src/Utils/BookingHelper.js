const { redisClient } = require("../Database/redis");

async function isSeatLocked(showId, seatIds) {
  const keys = seatIds.map((seatId) => `seatlock:${showId}:${seatId}`);

  const results = await redisClient.mGet(keys);

  return results.some((value) => value !== null);
}
module.exports = { isSeatLocked };
