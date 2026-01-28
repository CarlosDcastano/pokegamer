const BASE = "https://pokeapi.co/api/v2";

export async function fetchPokemons() {
  const res = await fetch(`${BASE}/pokemon?limit=151`);
  if (!res.ok) throw new Error("Error cargando Pokémon");
  const data = await res.json();
  return data.results;
}

export async function fetchPokemonDetail(name) {
  const res = await fetch(`${BASE}/pokemon/${name}`);
  if (!res.ok) throw new Error("Pokémon no encontrado");
  return await res.json();
}
