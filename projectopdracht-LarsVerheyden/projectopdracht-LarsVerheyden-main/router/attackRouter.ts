import { Router } from 'express';
import { getCollection } from '../database';
import { requireLogin } from '../middleware/authMiddleware';
import { Attack } from '../interfaces';

const router = Router();

router.get('/attacks', requireLogin, async (req, res) => {
  const attacksCollection = getCollection<Attack>('attacks');
  const attacks = await attacksCollection.find().toArray();
  res.render('attacksCollection', { attacks });
});

router.get('/attack/:id', requireLogin, async (req, res) => {
  const attacksCollection = getCollection<Attack>('attacks');
  const pokemonsCollection = getCollection<any>('pokemons');
  const attackId = parseInt(req.params.id);
  const attack = await attacksCollection.findOne({ id: attackId });

  if (!attack) return res.status(404).send('Attack not found');

  const users = await pokemonsCollection.find({ "attacks.id": attackId }).toArray();

  res.render('attack', {
    attack,
    users
  });
});

export default router;