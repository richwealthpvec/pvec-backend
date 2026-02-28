import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import { config } from "dotenv"
config({ path: ".dev.vars" })

export default defineConfig({
    out: './migrations',
    schema: ['./src/db/schema.ts', './src/db/auth-schema.ts'],
    dialect: 'postgresql',
    dbCredentials: {
        url: process.env.DATABASE_URL!,
    },
});
