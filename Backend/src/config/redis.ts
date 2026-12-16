import { createClient } from "redis"

const redisUrl = process.env.REDIS_URL?.trim()
let validRedisUrl = false

if (redisUrl) {
  try {
    const parsedUrl = new URL(redisUrl)
    validRedisUrl =
      (parsedUrl.protocol === "redis:" || parsedUrl.protocol === "rediss:") &&
      Boolean(parsedUrl.hostname)
  } catch {
    // Redis is optional for the web app; invalid placeholders should not stop startup.
  }
}

if (redisUrl && !validRedisUrl) {
  console.warn("REDIS_URL is invalid; Redis-dependent features are disabled.")
}

const redisClient = validRedisUrl ? createClient({ url: redisUrl }) : null

if (redisClient) {
  redisClient.on("error", (err) => console.error("Redis error:", err))
  redisClient.on("connect", () => console.log("Redis connected"))
}

export const connectRedis = async (): Promise<void> => {
  if (redisClient && !redisClient.isOpen) {
    await redisClient.connect()
  }
}

export const getRedisClient = () =>
  redisClient?.isReady ? redisClient : null

export default redisClient
