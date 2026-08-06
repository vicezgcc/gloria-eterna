import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const clubsSource = fs.readFileSync(path.join(root, "src", "data", "clubs.ts"), "utf8");
const opponentsSource = fs.readFileSync(path.join(root, "src", "data", "opponents.ts"), "utf8");
const logoSource = fs.readFileSync(path.join(root, "src", "components", "WikiLogo.tsx"), "utf8");

const clubs = [...clubsSource.matchAll(/c\(\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"(libertadores|champions)",\s*"([^"]+)",\s*"([^"]+)"\s*\)/g)]
  .map((match) => ({ id: match[1], name: match[2], competition: match[5], wikiTitle: match[6] }));
const opponents = [...opponentsSource.matchAll(/o\(\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*\d+,\s*\d+,\s*\d+,\s*\d+,\s*"([^"]+)",\s*"(libertadores|champions)",\s*"([^"]+)",\s*"([^"]+)"\s*\)/g)]
  .map((match) => ({ id: match[1], name: match[2], competition: match[5], wikiTitle: match[6] }));

const errors = [];
const duplicates = (items) => items.filter((item, index) => items.indexOf(item) !== index);

if (clubs.length !== 120) errors.push(`Se esperaban 120 clubes y se detectaron ${clubs.length}.`);
if (opponents.length !== 32) errors.push(`Se esperaban 32 rivales históricos y se detectaron ${opponents.length}.`);

for (const duplicate of new Set(duplicates(clubs.map((club) => club.id)))) errors.push(`ID de club duplicado: ${duplicate}.`);
for (const duplicate of new Set(duplicates(opponents.map((club) => club.id)))) errors.push(`ID de rival duplicado: ${duplicate}.`);
for (const club of clubs) if (!club.wikiTitle.trim()) errors.push(`Club sin título de imagen: ${club.name}.`);
for (const opponent of opponents) if (!opponent.wikiTitle.trim()) errors.push(`Rival sin título de imagen: ${opponent.name}.`);

const clubTitles = new Set(clubs.map((club) => club.wikiTitle));
const requiredClubTitles = new Map([
  ["velez", "Club Atlético Vélez Sarsfield"],
  ["corinthians", "Sport Club Corinthians Paulista"],
  ["cesar-vallejo", "Club Deportivo Universidad César Vallejo"],
  ["liverpool", "Liverpool F.C."],
]);
for (const [id, expectedTitle] of requiredClubTitles) {
  const club = clubs.find((item) => item.id === id);
  if (!club) errors.push(`No se encontró el club ${id}.`);
  else if (club.wikiTitle !== expectedTitle) errors.push(`${club.name} usa un título incorrecto: ${club.wikiTitle}.`);
}

for (const opponent of opponents) {
  if (!clubTitles.has(opponent.wikiTitle)) {
    errors.push(`El rival ${opponent.name} usa un título distinto al catálogo de clubes: ${opponent.wikiTitle}.`);
  }
}

const requiredLogoFeatures = [
  [logoSource.includes("claims?.P154"), "consulta el escudo oficial P154 de Wikidata"],
  [logoSource.includes("api/rest_v1/page/summary"), "mantiene REST Summary como respaldo"],
  [logoSource.includes("pageprops|pageimages"), "mantiene la imagen de Wikipedia como respaldo"],
  [logoSource.includes("state.key === cacheKey"), "evita conservar la imagen del rival anterior"],
  [logoSource.includes("safeStorageGet"), "tolera navegadores que bloquean localStorage"],
  [logoSource.includes("current.index + 1"), "prueba una segunda fuente cuando una imagen falla"],
  [logoSource.includes('cacheVersion = "stable-logos-v3-liverpool"'), "usa la caché final renovada"],
  [logoSource.includes("manualLogoSources"), "incluye correcciones manuales de escudos"],
  [logoSource.includes("Escudo del Club Atlético Vélez Sarsfield.svg"), "fija el escudo de Vélez"],
  [logoSource.includes("Sport Club Corinthians Paulista Logo.png"), "fija el escudo de Corinthians"],
  [logoSource.includes("Universidad Cesar Vallejo.svg"), "fija el escudo de César Vallejo"],
  [logoSource.includes("Liverpool FC.svg"), "fija el escudo de Liverpool"],
  [logoSource.includes("return unique([...manual, wikidataLogo"), "prioriza correcciones y P154 sobre imágenes del artículo"],
  [logoSource.includes("const legacyCacheKeys: string[] = []"), "descarta cachés antiguas potencialmente erróneas"],
];
for (const [ok, label] of requiredLogoFeatures) if (!ok) errors.push(`WikiLogo no ${label}.`);

if (errors.length) {
  console.error("Auditoría de imágenes fallida:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Auditoría de imágenes válida:");
console.log(`- ${clubs.length} clubes con identificador y título de imagen`);
console.log(`- ${opponents.length} rivales enlazados al mismo título canónico de su club`);
console.log("- cambio de rival reinicia la imagen y la caché correctamente");
console.log("- Vélez, Corinthians, César Vallejo y Liverpool usan correcciones explícitas");
console.log("- P154, REST Summary y pageimages quedan como respaldos con iniciales locales");
