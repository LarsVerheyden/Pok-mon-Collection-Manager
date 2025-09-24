import express from 'express';
import path from 'path';
import { initializePokemons, initializeAttacks, initializeDefaultUsers } from './database';
import sessionMiddleware from './session';
import { flashMiddleware } from './middleware/flashMiddleware';

import pokemonRouter from './router/pokemonRouter';
import userRouter from './router/userRouter';
import attackRouter from './router/attackRouter';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(sessionMiddleware);
app.use(flashMiddleware);

app.use((req, res, next) => {
  res.locals.user = req.session.user;
  next();
});

app.use('/', pokemonRouter);
app.use('/', userRouter);
app.use('/', attackRouter);

async function startServer() {
  await initializeDefaultUsers();
  await initializeAttacks();
  await initializePokemons();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();