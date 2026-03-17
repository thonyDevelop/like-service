import { TypeOrmModuleOptions } from '@nestjs/typeorm';

function getSslConfig() {
  if (process.env.DB_SSL === 'false') return false;
  return { rejectUnauthorized: false };
}

export const getTypeOrmConfig = (): TypeOrmModuleOptions => {
  const url = process.env.DATABASE_URL;
  const ssl = getSslConfig();
  const base = {
    synchronize: process.env.NODE_ENV !== 'production',
    autoLoadEntities: true,
    logging: true,
  };
  if (url) return { type: 'postgres', url, ssl, ...base };
  return {
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    ssl,
    ...base,
  };
};