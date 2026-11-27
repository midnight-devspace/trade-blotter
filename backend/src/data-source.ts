import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { loadEnvFile } from 'node:process';
import { Trade } from './trades/entities/trade.entity.js';
import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  loadEnvFile();
}

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [Trade],
  migrations: ['../database/migrations/*.js'],
  synchronize: false,
});
