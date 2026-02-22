import { config as dotenvConfig } from "dotenv";

dotenvConfig();

const _config = {

    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    PORT: process.env.PORT,
    CLIENT_ID: process.env.CLIENT_ID,
    CLIENT_SECRET: process.env.CLIENT_SECRET,
    RABBITMQ_URL: process.env.RABBITMQ_URL,

}

export default _config;