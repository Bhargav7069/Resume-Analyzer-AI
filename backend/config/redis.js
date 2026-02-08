import { createClient } from "redis";
import config from "./config.js";

// Create Redis Client
const redisClient = createClient({
    url: config.REDIS_URL || 'redis://127.0.0.1:6379'
});

// Handle connection errors
redisClient.on("error", (err) => {
    console.error(" Redis Client Error:", err);
});

// Connect Redis function
export const connectRedis = async () => {
    try {
        await redisClient.connect();
        console.log("Connected to Redis");
    } catch (error) {
        console.error(" Redis Connection Failed:", error.message);
    }
};

export default redisClient;
