import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production"])
    .default("development"),

  SOLANA_NETWORK: z
    .enum(["mainnet-beta", "devnet"])
    .default("mainnet-beta"),

  HELIUS_API_KEY: z.string().min(1),

  DATABASE_PATH: z
    .string()
    .default("./data/tracker.db"),

  TELEGRAM_BOT_TOKEN: z.string().optional(),

  TELEGRAM_CHAT_ID: z.string().optional(),
});

export const env = envSchema.parse(process.env);
