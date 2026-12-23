# L'Île des Cobayes — Launcher

Launcher officiel du serveur Minecraft **L'Île des Cobayes**, un serveur communautaire moddé en semi-RP.

## Fonctionnalités

### Authentification
- Connexion via **Discord OAuth2** (PKCE)
- Option **"Rester connecté"** : la session est restaurée automatiquement au prochain lancement
- Vérification de l'appartenance au serveur Discord officiel à chaque lancement du jeu (sync des bans)
- Serveur d'authentification **Yggdrasil custom** pour Minecraft

### Jeu
- Lancement de Minecraft avec **NeoForge** et les mods du serveur
- Synchronisation automatique des ressources (mods, resource packs, configs)
- **Mods facultatifs** : activation/désactivation par joueur
- **Skins** : upload, suppression, modèle Steve/Alex
- **Capes** : boutique avec portefeuille d'éclats, achat et équipement
- **News** : actualités du serveur avec notifications
- **Discord Rich Presence** (optionnel)

### Profil & statistiques
- Salutation personnalisée selon l'heure ("Bonjour"/"Bon après-midi"/"Bonsoir")
- Statistiques : dernière connexion, nombre de connexions, temps de jeu total
- **Déconnexion** depuis le profil

### Paramètres
- **RAM** : allocation minimum (Xms) et maximum (Xmx) avec sliders
- **Dossier d'installation** du jeu (sélecteur natif)
- **Résolution** de la fenêtre du jeu
- **Action post-lancement** : garder ouvert / fermer / demander
- **Discord Rich Presence** : activation/désactivation

### Mise à jour
- **Update automatique forcé** via GitHub Releases : si une nouvelle version est disponible, l'utilisateur est bloqué sur l'écran de mise à jour jusqu'à l'installation

## Installation

### Prérequis
- Un compte Discord et être membre du serveur Discord de L'Île des Cobayes
- macOS, Windows ou Linux

### Installation
1. Télécharger la dernière version depuis les [releases GitHub](https://github.com/ile-des-cobayes/idc-launcher/releases)
2. Installer et lancer le launcher
3. Cliquer sur **"Se connecter avec Discord"** et autoriser l'application
4. Choisir ton pseudo Minecraft si c'est ta première connexion
5. Cliquer sur **"Jouer"** pour lancer Minecraft

## Développement

### Prérequis
- Rust (stable) et Node.js (LTS)
- Un fichier `.env` dans `src-tauri/` avec la configuration (voir `.env.example`)

### Build en dev
```bash
npm install
npm run tauri dev
```

### Build de release
```bash
npm run tauri build
```

### Release automatisée
Pusher un tag `v*` déclenche le workflow GitHub Actions qui build les 3 plateformes (macOS, Linux, Windows), signe les binaires et crée la release.

## Structure du projet

```
idc-launcher/
├── src/                    # Frontend (HTML/CSS/JS)
│   ├── index.html
│   ├── main.js
│   └── styles.css
├── src-tauri/              # Backend Rust (Tauri)
│   ├── src/
│   │   ├── discord_auth.rs     # Auth Discord OAuth2
│   │   ├── callback_server.rs  # Serveur de callback local
│   │   ├── commands.rs         # Commandes Tauri
│   │   ├── database.rs         # Base de données MySQL
│   │   ├── game.rs             # Lancement du jeu
│   │   ├── resources.rs        # Synchronisation des ressources
│   │   ├── stats.rs            # Statistiques joueur
│   │   ├── settings.rs         # Settings du launcher
│   │   └── ...
│   ├── tauri.conf.json
│   └── Cargo.toml
└── .github/workflows/
    └── release.yml         # CI/CD de release
```

## Liens

- **Site** : https://ile-des-cobayes.fr
- **Discord** : https://discord.gg/KMBNxjnvxH
- **Authentification** : https://auth.ile-des-cobayes.fr
