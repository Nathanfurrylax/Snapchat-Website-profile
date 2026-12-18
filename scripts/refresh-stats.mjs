/**
 * Connecteur volontairement neutre.
 * Quand un accès officiel et autorisé sera disponible, configure les secrets :
 * SNAP_STATS_ENDPOINT : URL documentée du endpoint officiel autorisé
 * SNAP_STATS_TOKEN    : jeton d'accès correspondant
 *
 * Le endpoint doit retourner le format normalisé ci-dessous.
 * Ne jamais mettre le jeton dans le frontend ou dans un fichier versionné.
 */
import { readFile, writeFile } from "node:fs/promises";

const file = new URL("../data/stats.json", import.meta.url);
const endpoint = process.env.SNAP_STATS_ENDPOINT;
const token = process.env.SNAP_STATS_TOKEN;

if (!endpoint || !token) {
  console.log("Snap API non configurée : conservation des données actuelles, aucun faux chiffre généré.");
  process.exit(0);
}

const response = await fetch(endpoint, {
  headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }
});
if (!response.ok) throw new Error(`Source officielle : HTTP ${response.status}`);

const raw = await response.json();
// Contrat attendu de l'adaptateur configuré selon la documentation Snapchat autorisée.
const stats = {
  subscriberCount: raw.subscriberCount ?? null,
  storiesCount: raw.storiesCount ?? null,
  averageViews: raw.averageViews ?? null
};
for (const [key, value] of Object.entries(stats)) {
  if (value !== null && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
    throw new Error(`Valeur invalide pour ${key}`);
  }
}
const previous = JSON.parse(await readFile(file, "utf8"));
const updatedAt = new Date().toISOString();
const history = Array.isArray(previous.history) ? previous.history : [];
if (stats.subscriberCount !== null) {
  history.push({ date: updatedAt, subscriberCount: Number(stats.subscriberCount) });
}
const output = {
  status: "connected",
  message: "Synchronisation officielle réussie.",
  ...stats,
  updatedAt,
  history: history.slice(-180)
};
await writeFile(file, JSON.stringify(output, null, 2) + "\n");
console.log("Statistiques actualisées :", updatedAt);