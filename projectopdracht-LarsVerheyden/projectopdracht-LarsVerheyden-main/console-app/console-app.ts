import * as readlineSync from 'readline-sync';
import { Pokemon } from '../interfaces';

const GITHUB_URL = "https://raw.githubusercontent.com/LarsVerheyden/Project-JSON/refs/heads/main/pokemon.json";

async function fetchPokemonData(): Promise<Pokemon[]> {
  const response = await fetch(GITHUB_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.statusText}`);
  }
  return await response.json() as Pokemon[];
}

async function startApp() {
  const data = await fetchPokemonData();
  if (data.length === 0) {
    console.log("No data available. Exiting...");
    process.exit(1);
  }

  let keepRunning = true;
  while (keepRunning) {
    console.clear();
    console.log("Welcome to Lars' Pokédex!\n");
    console.log("1. View all Pokémon");
    console.log("2. Filter by ID");
    console.log("3. Exit\n");

    const choice = readlineSync.question("Please enter your choice: ");
    switch (choice) {
      case "1":
        console.clear();
        viewAllData(data);
        console.clear();
        break;
      case "2":
        console.clear();
        filterById(data);
        console.clear();
        break;
      case "3":
        console.log("Exiting Pokédex...");
        keepRunning = false;
        break;
      default:
        console.clear();
        console.log("Invalid choice, please try again.");
        readlineSync.question("\nPress Enter to continue...");
    }
  }
}

function viewAllData(data: Pokemon[]) {
  console.log("Available Pokémon:\n");
  data.forEach((pokemon) => {
    console.log(`- ${pokemon.name} (ID: ${pokemon.id})`);
  });
  readlineSync.question("\nPress Enter to continue...");
}

function filterById(data: Pokemon[]) {
  const idInput = readlineSync.question("Please enter the ID you want to filter by: ");
  const id = parseInt(idInput);
  const pokemon = data.find((currentPokemon) => currentPokemon.id === id);
  console.clear();
  
  if (pokemon) {
    console.log(`- ${pokemon.name} (ID: ${pokemon.id})`);
    console.log(`  - Description: ${pokemon.description}`);
    console.log(`  - HP: ${pokemon.hp}`);
    console.log(`  - Active: ${pokemon.isActive}`);
    console.log(`  - Release Date: ${pokemon.releaseDate}`);
    console.log(`  - Image: ${pokemon.imageUrl}`);
    console.log(`  - Rarity: ${pokemon.rarity}`);
    console.log(`  - Types: ${pokemon.types.join(", ")}`);
    console.log(`  - Weakness: ${pokemon.weakness}`);
    console.log(`  - Resistance: ${pokemon.resistance}`);
    console.log(`  - Evolves From: ${pokemon.evolvesFrom ?? `${pokemon.name} does not have an earlier form.`}`);
    console.log(`  - Evolves To: ${pokemon.evolvesTo ?? `${pokemon.name} does not have a next form.`}`);
    console.log("\n  - Attacks:");
    pokemon.attacks.forEach((attack) => {
      console.log(`   - ${attack.name} (Power: ${attack.power}, Accuracy: ${attack.accuracy})`);
      console.log(`   -> ${attack.description}`);
    });
    readlineSync.question("\nPress Enter to continue...");
  } else {
    console.log("No Pokémon found with this ID.");
    readlineSync.question("\nPress Enter to continue...");
  }
}

startApp();
