require('dotenv').config()
const { z } = require('zod');
const logger = require('./logger');

const envSchema = z.object({
    PORT : z.coerce.number(),
    MONGODB_URL : z.string().url().min(1),
    GOOGLE_GEMINI_API_KEY : z.string().min(10,"GOOGLE_GEMINI_API_KEY must be at least 10 characters long"),
    MODEL : z.string(),
    NODE_ENV : z.enum([
        "development",
        "production",
        "test"
    ]).default("development")
});

const parsedEnv = envSchema.safeParse(process.env);

if(!parsedEnv.success)
{
    logger.error("Invalid environment variables : ",parsedEnv.error.flatten().fieldErrors);
    process.exit(1);
}

module.exports = parsedEnv.data;