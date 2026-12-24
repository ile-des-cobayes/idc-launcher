# Site — L'Île des Cobayes

Site statique du projet (accueil + téléchargement launcher).

## Structure

```
website/
├── index.html          # Accueil (hero, features, gameplay, FAQ, Discord)
├── download.html       # Page téléchargement (détection auto OS)
└── assets/
    ├── style.css       # Design system (tons verts, dark)
    └── script.js       # Détection OS + liens GitHub Releases dynamiques
```

## Personnalisation avant mise en ligne

1. **Screenshots** : remplacer les placeholders `.hero-screen` et `.gallery-item`
   par de vraies images (dossier `assets/img/`).
2. **Invite Discord** : confirmer l'URL dans `assets/script.js` (`DISCORD_INVITE`)
   et dans les liens `index.html` / `download.html`.
3. **Liens légaux** : créer les pages mentions légales / confidentialité / règlement.
4. **Stats** : brancher les vraies stats joueurs si dispo (actuellement statiques).

## Déploiement sur VPS (nginx)

```bash
# Copier le dossier sur le VPS
scp -r website/ user@vps:/var/www/ile-des-cobayes/
```

Configuration nginx (`/etc/nginx/sites-available/ile-des-cobayes`) :

```nginx
server {
    listen 80;
    server_name ile-des-cobayes.fr www.ile-des-cobayes.fr;

    root /var/www/ile-des-cobayes;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

Puis activer + HTTPS avec Certbot :

```bash
sudo ln -s /etc/nginx/sites-available/ile-des-cobayes /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d ile-des-cobayes.fr -d www.ile-des-cobayes.fr
```

## Notes

- Les liens de téléchargement pointent dynamiquement vers la **dernière release GitHub**
  via l'API publique — aucune maintenance nécessaire côté site.
- Le site est 100% statique : aucun backend, aucun build. Hébergeable partout.
