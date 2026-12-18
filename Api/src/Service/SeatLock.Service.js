const { randomUUID } = require("crypto");
const { redisClient } = require("../Database/redis");

const LOCK_DURATION = 30 * 60; // 30 minutes

const acquireLocksScript = `
  for i, key in ipairs(KEYS) do
    if redis.call("EXISTS", key) == 1 then
      return 0
    end
  end

  for i, key in ipairs(KEYS) do
    redis.call("SET", key, ARGV[1], "EX", ARGV[2])
  end

  return 1
`;

const releaseLocksScript = `
  local released = 0

  for i, key in ipairs(KEYS) do
    if redis.call("GET", key) == ARGV[1] then
      redis.call("DEL", key)
      released = released + 1
    end
  end

  return released
`;

async function acquireSeatLocks(showId, seatIds) {
  if (!seatIds?.length || new Set(seatIds).size !== seatIds.length) {
    throw new Error("Invalid or duplicate seats");
  }

  const bookingToken = randomUUID();

  const keys = seatIds.map((seatId) => `seatlock:${showId}:${seatId}`);

  const result = await redisClient.eval(acquireLocksScript, {
    keys,
    arguments: [bookingToken, String(LOCK_DURATION)],
  });

  if (Number(result) === 0) {
    return {
      success: false,
      message: "One or more seats are already locked.",
    };
  }

  return {
    success: true,
    bookingToken,
    expiresIn: LOCK_DURATION,
  };
}

async function releaseSeatLocks(showId, seatIds, bookingToken) {
  const keys = seatIds.map((seatId) => `seatlock:${showId}:${seatId}`);

  const released = await redisClient.eval(releaseLocksScript, {
    keys,
    arguments: [bookingToken],
  });

  return Number(released);
}

module.exports = { acquireSeatLocks, releaseSeatLocks };
