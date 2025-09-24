import { Router } from 'express';
import { getCollection } from '../database';
import { Pokemon } from '../interfaces';
import { requireLogin, requireAdmin } from '../middleware/authMiddleware';

function getPokemonIdByName(pokemons: any[], name: string): number | undefined {
  const found = pokemons.find(p => p.name === name);
  return found ? found.id : undefined;
}

const router = Router();

router.get('/', requireLogin, async (req, res) => {
  const search = req.query.search as string | undefined;
  const sortField = req.query.sort as string | undefined;
  const sortOrder = req.query.order === 'desc' ? -1 : 1;
  const fieldsToShow = ['id', 'name', 'hp', 'rarity'];

  let filter: any = {};
  if (search) {
    filter = {
      name: { $regex: search, $options: 'i' }
    };
  }

  let sortOption: any = {};
  if (sortField && fieldsToShow.includes(sortField)) {
    sortOption[sortField] = sortOrder;
  }

  const collection = getCollection<Pokemon>('pokemons');
  const pokemons = await collection.find(filter).sort(sortOption).toArray();

  res.render('index', {
    pokemons,
    fieldsToShow,
    search: search || '',
    sortField: sortField || '',
    sortOrder: req.query.order === 'desc' ? 'desc' : 'asc'
  });
});

router.get('/pokemon/:id', requireLogin, async (req, res) => {
  const collection = getCollection<Pokemon>('pokemons');
  const pokemon = await collection.findOne({ id: parseInt(req.params.id) });
  if (!pokemon) return res.status(404).send('Not found');

  const pokemons = await collection.find().toArray();

  const evolvesFromId = pokemon.evolvesFrom ? getPokemonIdByName(pokemons, pokemon.evolvesFrom) : null;
  const evolvesToId = pokemon.evolvesTo ? getPokemonIdByName(pokemons, pokemon.evolvesTo) : null;

  res.render('detail', {
    pokemon,
    evolvesFromId,
    evolvesToId
  });
});

router.get('/pokemon/:id/edit', requireAdmin, async (req, res) => {
  const collection = getCollection<Pokemon>('pokemons');
  const pokemon = await collection.findOne({ id: parseInt(req.params.id) });
  if (!pokemon) return res.status(404).send('Not found');
  res.render('edit', { pokemon });
});

router.post('/pokemon/:id/edit', requireAdmin, async (req, res) => {
  const collection = getCollection<Pokemon>('pokemons');
  const { name, hp, rarity, description } = req.body;
  await collection.updateOne(
    { id: parseInt(req.params.id) },
    { $set: { name, hp: parseInt(hp), rarity, description } }
  );
  res.redirect(`/pokemon/${req.params.id}`);
});

export default router;