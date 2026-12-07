import { cp, mkdir } from 'node:fs/promises';

const source = new URL('../../../games/count-saga/web/', import.meta.url);
const publicGames = new URL('../public/games/count-saga/', import.meta.url);
await mkdir(publicGames, { recursive: true });
await cp(source, new URL('play/', publicGames), { recursive: true });
