import { Redis } from "ioredis";
require("dotenv").config();

export const redis = (() => {
  if (process.env.RADIS_URL) {
    console.log("Redis is connected");
    return new Redis(process.env.RADIS_URL);
  }
  throw new Error("Redis connection failed");
})();
