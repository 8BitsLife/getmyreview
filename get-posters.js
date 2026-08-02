/* ------------------------------------------------------------------
   get-posters.js — fill in missing artwork from TMDB

   TMDB's API is free and its terms allow poster use with attribution,
   which is why this points there and not at IMDb (whose terms forbid
   automated downloading).

   1. Make a free account at https://www.themoviedb.org
   2. Settings → API → request an API key (v3 auth)
   3. Paste the key into a file next to this one called tmdb-key.txt
   4. Run it:

        node get-posters.js

   It only fetches films that have no artwork on disk yet, so running it
   twice is safe — it just skips everything it already has.

   --force   re-download even if a poster already exists
   --size    w500 | w780 | w1280 | original   (default w780)
------------------------------------------------------------------- */

const fs   = require('fs');
const path = require('path');

/* key comes from a tmdb-key.txt sitting next to this file, or from the
   environment if you'd rather not keep it on disk */
function findKey(){
  const file = path.join(__dirname, 'tmdb-key.txt');
  if(fs.existsSync(file)){
    const text = fs.readFileSync(file, 'utf8').trim();
    if(text) return text.split(/\s+/)[0];
  }
  return process.env.TMDB_KEY || process.env.TMDB_API_KEY || null;
}

const ARGS  = process.argv.slice(2);
const FORCE = ARGS.includes('--force');
const SIZE  = (ARGS.find(a => a.startsWith('--size=')) || '--size=w780').split('=')[1];

const IMGS = path.join(__dirname, 'images');
const EXTS = ['png', 'jpg', 'jpeg', 'webp'];

const KEY = findKey();

if(!KEY){
  console.error(`
  No API key found.

  1. Get one free at https://www.themoviedb.org/settings/api
  2. Save it in a file next to this script called  tmdb-key.txt
     (just the key on its own, nothing else)
  3. Run  node get-posters.js  again

  Or set TMDB_KEY in your environment if you'd rather not keep it on disk.
`);
  process.exit(1);
}

/* same slug rule the gallery uses to find artwork */
function slug(title){
  return String(title).toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'film';
}

const existing = film => {
  if(film.poster && fs.existsSync(path.join(__dirname, film.poster))) return film.poster;
  const s = slug(film.title);
  const hit = EXTS.find(e => fs.existsSync(path.join(IMGS, `${s}.${e}`)));
  return hit ? `images/${s}.${hit}` : null;
};

/* TMDB drops the odd connection — retry a few times before giving up,
   otherwise a healthy film looks like a missing one */
async function grab(url, tries = 4){
  let last;
  for(let attempt = 1; attempt <= tries; attempt++){
    try{
      return await fetch(url);
    }catch(err){
      last = err;
      if(attempt < tries) await new Promise(r => setTimeout(r, attempt * 600));
    }
  }
  throw new Error(`${last.message}${last.cause?.code ? ` (${last.cause.code})` : ''}`);
}

async function findPoster(film){
  const base = 'https://api.themoviedb.org/3/search/movie'
    + `?api_key=${KEY}&query=${encodeURIComponent(film.title)}`;

  // some title+year combinations get their connection dropped before they
  // reach TMDB, so fall back to an unqualified search and filter here
  let results;
  try{
    const res = await grab(`${base}&year=${film.year}`, 2);
    if(!res.ok) throw new Error(`TMDB search failed (${res.status})`);
    ({ results = [] } = await res.json());
  }catch{
    const res = await grab(base);
    if(!res.ok) throw new Error(`TMDB search failed (${res.status})`);
    ({ results = [] } = await res.json());
  }

  if(!results.length) return null;

  // prefer an exact year match, otherwise take TMDB's best guess
  const pick = results.find(r => (r.release_date || '').startsWith(String(film.year)))
            || results[0];

  return pick.poster_path
    ? { path:`https://image.tmdb.org/t/p/${SIZE}${pick.poster_path}`, matched:pick.title }
    : null;
}

(async () => {
  const ARCHIVE = eval(fs.readFileSync(path.join(__dirname, 'movies.js'), 'utf8') + '; ARCHIVE');
  fs.mkdirSync(IMGS, { recursive:true });

  let got = 0, skipped = 0, missed = 0;

  for(const film of ARCHIVE){
    const have = existing(film);

    if(have && !FORCE){
      console.log(`  ·  ${film.title} — already have ${have}`);
      skipped++;
      continue;
    }

    try{
      const found = await findPoster(film);
      if(!found){
        console.log(`  ?  ${film.title} — nothing on TMDB`);
        missed++;
        continue;
      }

      const img = await grab(found.path);
      if(!img.ok) throw new Error(`download failed (${img.status})`);

      const file = `images/${slug(film.title)}.jpg`;
      fs.writeFileSync(path.join(__dirname, file),
        Buffer.from(await img.arrayBuffer()));

      const note = found.matched !== film.title ? `  (matched "${found.matched}")` : '';
      console.log(`  ✓  ${film.title} → ${file}${note}`);
      got++;
    }catch(err){
      console.log(`  ✗  ${film.title} — ${err.message}`);
      missed++;
    }
  }

  console.log(`\n  ${got} downloaded, ${skipped} already had artwork, ${missed} not found.`);
  if(got) console.log('  Reload the gallery — no code changes needed.\n');
})();
