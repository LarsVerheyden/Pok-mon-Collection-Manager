import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcrypt';
import { Pokemon, Attack } from './interfaces';
import { MongoClient, Db, Document, Collection } from 'mongodb';

export const mongoUri = process.env.MONGO_URI as string;
export const sessionSecret = process.env.SESSION_SECRET || 'fallbackSecret';
export const dbName = process.env.DB_NAME || 'test';

let client: MongoClient;
let db: Db;

export async function connectDB(): Promise<Db> {
  if (!client) {
    client = new MongoClient(mongoUri);
    await client.connect();
  db = client.db(dbName);
  }
  return db;
}

export function getCollection<T extends Document>(collectionName: string): Collection<T> {
  if (!db) throw new Error('Database not connected');
  return db.collection<T>(collectionName);
}

const POKEMONS_URL = 'https://raw.githubusercontent.com/LarsVerheyden/Project-JSON/main/pokemon.json';
const ATTACKS_URL = 'https://raw.githubusercontent.com/LarsVerheyden/Project-JSON/main/attacks.json';

export async function initializeDefaultUsers() {
  await connectDB();
  const users = getCollection<any>('users');
  const adminExists = await users.findOne({ username: 'admin' });
  const userExists = await users.findOne({ username: 'user' });

  if (!adminExists) {
    const hashed = await bcrypt.hash('admin123', 10);
    await users.insertOne({ username: 'admin', password: hashed, role: 'ADMIN' });
  }
  if (!userExists) {
    const hashed = await bcrypt.hash('user123', 10);
    await users.insertOne({ username: 'user', password: hashed, role: 'USER' });
  }
}

export async function initializePokemons() {
  await connectDB();
  const pokemons = getCollection<Pokemon>('pokemons');
  const count = await pokemons.countDocuments();
  if (count === 0) {
    const response = await fetch(POKEMONS_URL);
    if (!response.ok) throw new Error('Failed to fetch pokemons');
    const data: Pokemon[] = await response.json();
    await pokemons.insertMany(data);
  }
}

export async function initializeAttacks() {
  await connectDB();
  const attacks = getCollection<Attack>('attacks');
  const count = await attacks.countDocuments();
  if (count === 0) {
    const response = await fetch(ATTACKS_URL);
    if (!response.ok) throw new Error('Failed to fetch attacks');
    const data: Attack[] = await response.json();
    await attacks.insertMany(data);
  }
}