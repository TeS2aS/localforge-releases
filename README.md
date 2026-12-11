# Canal de publication LocalForge

Ce dépôt héberge les versions publiées de LocalForge et le catalogue signé.

- `releases/latest/download/manifest.json` (+ `.sig`) : dernière version, signée en Ed25519.
- `releases/download/catalog/catalog.json` (+ `.sig`) : catalogue des modèles vérifiés.

Secret requis : `LOCALFORGE_SIGNING_KEY` (clé privée Ed25519 au format PEM, créée par `npm run keygen` dans le dépôt source).
Voir `docs/GUIDE.md` du dépôt source pour la procédure complète.
