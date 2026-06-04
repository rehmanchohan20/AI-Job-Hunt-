const requiredInProduction = [
  "DATABASE_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "FRONTEND_URL",
  "BACKEND_URL"
] as const;

export function validateEnv(config: Record<string, unknown>) {
  const nodeEnv = String(config.NODE_ENV ?? "development");
  if (nodeEnv === "production") {
    for (const key of requiredInProduction) {
      if (!config[key]) {
        throw new Error(`Missing required production environment variable: ${key}`);
      }
    }
  }

  return {
    ...config,
    NODE_ENV: nodeEnv,
    PORT: Number(config.PORT ?? 4000),
    JWT_ACCESS_EXPIRES_IN: String(config.JWT_ACCESS_EXPIRES_IN ?? "15m"),
    JWT_REFRESH_EXPIRES_IN: String(config.JWT_REFRESH_EXPIRES_IN ?? "30d"),
    AI_PROVIDER: String(config.AI_PROVIDER ?? "openai").toLowerCase(),
    ALLOW_LOCAL_AI_FALLBACK: String(config.ALLOW_LOCAL_AI_FALLBACK ?? "false") === "true"
  };
}
