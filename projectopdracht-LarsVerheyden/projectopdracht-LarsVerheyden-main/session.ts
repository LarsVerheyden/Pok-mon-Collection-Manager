import { mongoUri, sessionSecret, dbName } from './database';

import session from "express-session";
import mongoDbSession from "connect-mongodb-session";

const MongoDBStore = mongoDbSession(session);
const mongoStore = new MongoDBStore({
  uri: mongoUri,
  collection: "sessions",
  databaseName: dbName,
});

declare module 'express-session' {
  interface SessionData {
    user?: {
      username: string;
      role: string;
    };
    success?: string;
    error?: string;
  }
}

const sessionMiddleware = session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: mongoStore,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
});

export default sessionMiddleware;