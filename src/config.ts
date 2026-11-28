import 'dotenv/config';
export const config = { port: Number(process.env.PORT ?? 4000), jwtSecret: process.env.JWT_SECRET ?? 'local-dev-only-change-me', jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '15m', databaseUrl: process.env.DATABASE_URL ?? '' };
