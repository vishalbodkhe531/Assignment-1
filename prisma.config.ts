import { defineConfig, env } from "prisma/config";
import { loadProjectEnvironment } from "./prisma/load-environment";

loadProjectEnvironment();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: env("DATABASE_URL") },
});
