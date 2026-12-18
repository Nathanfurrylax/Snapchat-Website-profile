# Snapchat-Website-profile

Vitrine Snapchat statique : HTML/CSS/JavaScript, GitHub Pages et actualisation planifiée par GitHub Actions.

## Important : état de la connexion Snapchat

Le dépôt est prêt côté site et automatisation, mais **les statistiques réelles ne peuvent pas être récupérées tant qu'une API officielle autorisée et ses identifiants ne sont pas disponibles**. Le projet n'utilise ni scraping, ni mot de passe Snapchat, ni chiffres inventés.

Le profil public Snapchat et ses outils/API sont soumis aux conditions et critères d'éligibilité de Snapchat. Il ne faut pas contourner ces conditions. Vérifie les conditions officielles et l'accès autorisé avant d'activer une intégration.

## Déploiement GitHub Pages

1. Crée un dépôt GitHub nommé `Snapchat-Website-profile`.
2. Envoie tout le contenu de ce dossier sur la branche `main`.
3. Dans **Settings → Pages**, choisis **GitHub Actions** comme source.
4. Le workflow `pages.yml` publiera le site automatiquement.

## Activer la synchronisation officielle plus tard

Une fois un endpoint officiel documenté et l'accès autorisé obtenus :
1. Dans **Settings → Secrets and variables → Actions**, ajoute `SNAP_STATS_ENDPOINT` et `SNAP_STATS_TOKEN`.
2. Configure l'endpoint pour retourner un JSON normalisé avec `subscriberCount`, `storiesCount` et `averageViews`.
3. Lance le workflow **Refresh Snapchat statistics** une première fois manuellement.
4. Ensuite, GitHub Actions tentera une synchronisation toutes les 6 heures.

Le jeton reste dans les secrets GitHub Actions et n'est jamais envoyé au navigateur.

## Personnalisation

Modifie l'objet `CONFIG` au début de `assets/js/app.js` :
- `displayName`
- `username`
- `bio`
- `snapchatUrl`

Les statistiques sont lues depuis `data/stats.json`. Ne renseigne pas de valeurs estimées comme si elles étaient officielles.
