const { invoke } = window.__TAURI__.core;
const { openUrl } = window.__TAURI__.opener;
const tauriWindow = window.__TAURI__.window;
const tauriEvent = window.__TAURI__.event;
const { check: verifierMajDisponible } = window.__TAURI__.updater;
const { relaunch } = window.__TAURI__.process;

const ecranConnexion = document.getElementById("ecran-connexion");
const ecranPseudo = document.getElementById("ecran-pseudo");
const ecranConnecte = document.getElementById("ecran-connecte");
const ecranChargement = document.getElementById("ecran-chargement");
const statutAuth = document.getElementById("statut-auth");
const erreur = document.getElementById("erreur");
const avatarInitiale = document.getElementById("avatar-initiale");

const btnDiscord = document.getElementById("btn-discord");
const checkboxRememberMe = document.getElementById("checkbox-remember-me");
const btnValiderPseudo = document.getElementById("btn-valider-pseudo");
const btnJouer = document.getElementById("btn-jouer");
const launchProgress = document.getElementById("launch-progress");
const launchProgressLabel = document.getElementById("launch-progress-label");
const launchProgressPercent = document.getElementById("launch-progress-percent");
const launchProgressTrack = document.getElementById("launch-progress-track");
const launchProgressFill = document.getElementById("launch-progress-fill");
const launchProgressDetail = document.getElementById("launch-progress-detail");

// Gestion du skin
const btnProfil = document.getElementById("btn-profil");
const avatarSkin = document.getElementById("avatar-skin");
const modalSkin = document.getElementById("modal-skin");
const skinPreviewImg = document.getElementById("skin-preview-img");
const inputSkinUpload = document.getElementById("input-skin-upload");
const btnDeleteSkin = document.getElementById("btn-delete-skin");
const btnLogout = document.getElementById("btn-logout");

// Gestion des settings
const btnSettings = document.getElementById("btn-settings");
const modalSettings = document.getElementById("modal-settings");
const settingsRamMinRange = document.getElementById("settings-ram-min-range");
const settingsRamMinValue = document.getElementById("settings-ram-min-value");
const settingsRamMaxRange = document.getElementById("settings-ram-max-range");
const settingsRamMaxValue = document.getElementById("settings-ram-max-value");
const settingsRamTotal = document.getElementById("settings-ram-total");
const btnCloseSettings = document.getElementById("btn-close-settings");
const btnCloseModal = document.getElementById("btn-close-modal");
const skinStatus = document.getElementById("skin-status");
const modelSteve = document.getElementById("model-steve");
const modelAlex = document.getElementById("model-alex");

// Gestion des mods facultatifs
const btnOptionalMods = document.getElementById("btn-optional-mods");
const modalOptionalMods = document.getElementById("modal-optional-mods");
const optionalModsListeEl = document.getElementById("optional-mods-liste");
const btnCloseOptionalMods = document.getElementById("btn-close-optional-mods");

// Gestion des news / notifications
const btnNavNews = document.getElementById("btn-nav-news");
const btnNavAccueil = document.getElementById("btn-nav-accueil");
const btnNavCapes = document.getElementById("btn-nav-capes");
const newsListeEl = document.getElementById("news-liste");
const apercuNews = document.getElementById("apercu-news");
const apercuNewsCover = document.getElementById("apercu-news-cover");
const apercuNewsTitre = document.getElementById("apercu-news-titre");
const apercuNewsExtrait = document.getElementById("apercu-news-extrait");
const apercuNewsCategory = document.getElementById("apercu-news-category");
const homeNewsList = document.getElementById("home-news-list");
const btnVoirNews = document.getElementById("btn-voir-news");

// Éléments pour les onglets
const ongletAccueil = document.getElementById("onglet-accueil");
const ongletNews = document.getElementById("onglet-news");
const ongletCapes = document.getElementById("onglet-capes");
const newsListeOngletEl = document.getElementById("news-liste-onglet");
const newsFeaturedEl = document.getElementById("news-featured");
const newsDetailEl = document.getElementById("news-detail");
const btnNotifications = document.getElementById("btn-notifications");
const notifDropdown = document.getElementById("notif-dropdown");
const notifListeEl = document.getElementById("notif-liste");
const notifDot = document.getElementById("notif-dot");

// Boutique et collection de capes
const capeWalletBalance = document.getElementById("cape-wallet-balance");
const capeShopFeedback = document.getElementById("cape-shop-feedback");
const capeShopSummary = document.getElementById("cape-shop-summary");
const capeShopGrid = document.getElementById("cape-shop-grid");
const btnRemoveCape = document.getElementById("btn-remove-cape");

// Éléments pour la page detail news
const newsDetailCoverContainer = document.getElementById("news-detail-cover-container");
const newsDetailCover = document.getElementById("news-detail-cover");
const newsDetailDate = document.getElementById("news-detail-date");
const newsDetailTitle = document.getElementById("news-detail-title");
const newsDetailContent = document.getElementById("news-detail-content");
const btnBackToNews = document.getElementById("btn-back-to-news");

const ecranMaj = document.getElementById("ecran-maj");
const majVersionEl = document.getElementById("maj-version");
const majProgressLabel = document.getElementById("maj-progress-label");
const majProgressPercent = document.getElementById("maj-progress-percent");
const majProgressFill = document.getElementById("maj-progress-fill");
const majProgressDetail = document.getElementById("maj-progress-detail");

// Lien d'invitation vers le Discord officiel : réutilisé partout où on doit
// rediriger un joueur non membre (login, création de compte, lancement).
const DISCORD_INVITE_URL = "https://discord.gg/KMBNxjnvxH";

let discordUserCourant = null;
let usernameCourant = null;
let skinModel = "default";
let newsCourantes = [];
let lancementEnCours = false;
let jeuLance = false;
let cosmeticsProfile = null;
let jeuStartTime = null;

// Ecrans de connexion/pseudo : format vertical.
// Ecran de jeu : format fenetre classique, comme un launcher normal.
const TAILLE_VERTICALE = { largeur: 480, hauteur: 760 };
const TAILLE_JEU = { largeur: 1280, hauteur: 760 };

// Clé locale (persistée entre lancements) qui retient l'id de la dernière
// news déjà vue par ce joueur, pour savoir s'il faut afficher le point
// rouge de notification.
const CLE_DERNIERE_NEWS_VUE = "idc_derniere_news_vue";

async function definirTailleFenetre(largeur, hauteur) {
  const estHub = largeur === TAILLE_JEU.largeur;

  // La commande native est la source de vérité : macOS/WebKit peut ignorer
  // des appels `setSize` envoyés depuis le WebView après une navigation.
  try {
    await invoke("set_launcher_window_mode", { mode: estHub ? "hub" : "login" });
    return;
  } catch (e) {
    console.warn("Redimensionnement natif indisponible, fallback WebView :", e);
  }

  if (!tauriWindow) return;
  const fenetre = tauriWindow.getCurrentWindow();
  const taille = new tauriWindow.LogicalSize(largeur, hauteur);
  const tailleMinimum = new tauriWindow.LogicalSize(estHub ? 1120 : 480, estHub ? 680 : 720);

  try {
    await fenetre.setMinSize(
        tailleMinimum
    );
  } catch (e) {
    // Un minimum de fenêtre non supporté ne doit jamais empêcher le hub
    // de reprendre sa largeur normale.
    console.warn("Impossible de définir la taille minimale :", e);
  }

  try {
    await fenetre.setSize(taille);
    await fenetre.center();
  } catch (e) {
    console.warn("Impossible de redimensionner la fenêtre :", e);
  }
}

async function afficherEcran(ecran) {
  if (ecran === ecranConnecte) {
    await definirTailleFenetre(TAILLE_JEU.largeur, TAILLE_JEU.hauteur);
  } else {
    await definirTailleFenetre(TAILLE_VERTICALE.largeur, TAILLE_VERTICALE.hauteur);
  }

  [ecranChargement, ecranConnexion, ecranPseudo, ecranConnecte, ecranMaj].forEach((e) => e.classList.add("cache"));
  ecran.classList.remove("cache");
}

function afficherErreur(message) {
  erreur.textContent = message;
  erreur.classList.remove("cache");
}

// Constante pour sauvegarder le HTML initial du bouton Jouer
const BOUTON_JOUER_HTML_INITIAL = btnJouer.innerHTML;

function mettreAJourProgressionLancement(update) {
  if (!launchProgress) return;

  const phase = update?.phase || "preparing";

  // Le jeu tourne : la barre n'a plus d'utilité, on la masque directement
  // plutôt que de laisser un "100% / Minecraft est lancé" figé à l'écran.
  if (phase === "started") {
    launchProgress.classList.add("cache");
    return;
  }

  const progress = Math.max(0, Math.min(100, Number(update?.progress) || 0));
  launchProgress.classList.remove("cache");
  launchProgress.dataset.phase = phase;
  launchProgress.classList.toggle("launch-progress--erreur", phase === "error");

  if (launchProgressLabel) {
    launchProgressLabel.textContent = update?.label || "Préparation du launcher";
  }
  if (launchProgressPercent) launchProgressPercent.textContent = `${progress}%`;
  if (launchProgressDetail) {
    launchProgressDetail.textContent = update?.detail || "Cette étape peut prendre quelques instants.";
  }
  if (launchProgressFill) launchProgressFill.style.width = `${progress}%`;
  if (launchProgressTrack) launchProgressTrack.setAttribute("aria-valuenow", String(progress));
}

// Redébloque le bouton "Jouer" : appelé quand le jeu se ferme (fermeture
// normale ou crash), détecté côté Rust via l'event "game-exited".
function reinitialiserBoutonJouer() {
  jeuLance = false;
  lancementEnCours = false;
  btnJouer.disabled = false;
  btnJouer.classList.remove("btn-jouer--lance");
  btnJouer.innerHTML = BOUTON_JOUER_HTML_INITIAL;
  if (launchProgress) launchProgress.classList.add("cache");
}

// Le backend envoie uniquement de vraies étapes du lancement : la barre ne
// prétend donc jamais connaître un nombre d'octets qu'il ne peut pas mesurer.
if (tauriEvent?.listen) {
  tauriEvent.listen("launcher-progress", ({ payload }) => {
    mettreAJourProgressionLancement(payload);
  }).catch((error) => {
    console.warn("Écoute de la progression indisponible :", error);
  });

  tauriEvent.listen("game-exited", async () => {
    reinitialiserBoutonJouer();
    // Tracker le temps de jeu
    if (jeuStartTime) {
      const duration = Math.floor((Date.now() - jeuStartTime) / 1000);
      if (duration > 0) {
        try {
          await invoke("add_playtime", { seconds: duration });
        } catch (e) {
          console.warn("Impossible d'ajouter le temps de jeu :", e);
        }
      }
      jeuStartTime = null;
    }
  }).catch((error) => {
    console.warn("Écoute de fermeture du jeu indisponible :", error);
  });
}

// ============================================================================
// Gestion du Skin
// ============================================================================

// Extrait la tête et sa seconde couche (casque/chapeau) d'un skin Minecraft.
// Le rendu garde le pixel-art net tout en affichant la tête complète.
async function extractHeadFromSkin(skinUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    // Indispensable : sans ça, le canvas est "tainted" par une image
    // cross-origin (le skin vient de ouepamal.fr, pas de l'origine de
    // l'app) et canvas.toDataURL() lève une SecurityError silencieuse
    // plus bas, qui empêchait la Promise de se résoudre.
    // Nécessite que le serveur d'images renvoie un header
    // Access-Control-Allow-Origin (sinon on retombe sur le catch ci-dessous).
    img.crossOrigin = "anonymous";
    const timeout = setTimeout(() => resolve(null), 3000); // Timeout après 3 secondes

    img.onload = () => {
      clearTimeout(timeout);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 40;
        canvas.height = 40;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = false;

        // Le visage (face avant de la tête) est à (8,8)-(16,16) dans un
        // skin 64x64. (8,0)-(16,8) est le DESSUS du crâne, pas le visage.
        ctx.drawImage(img, 8, 8, 8, 8, 0, 0, 40, 40);
        // La surcouche de tête (chapeau, casque, cheveux...) est à (40,8).
        // Elle donne le relief caractéristique des avatars de launcher.
        if (img.width >= 48 && img.height >= 16) {
          ctx.drawImage(img, 40, 8, 8, 8, 0, 0, 40, 40);
        }

        resolve(canvas.toDataURL("image/png"));
      } catch (e) {
        // Canvas tainted (CORS) ou autre erreur : on abandonne l'extraction,
        // l'appelant retombera sur l'URL du skin complet.
        console.warn("Impossible d'extraire la tête du skin :", e);
        resolve(null);
      }
    };
    img.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };
    img.src = skinUrl;
  });
}

// Met a jour l'affichage de l'avatar avec le skin si disponible
async function updateAvatarDisplay() {
  if (!discordUserCourant || !discordUserCourant.id) return;

  try {
    const hasCustomSkin = await invoke("has_custom_skin", {
      discordId: discordUserCourant.id,
    });

    // L'identité visuelle ne dépend jamais du pseudo Minecraft : celui-ci est
    // libre dans le launcher. On part exclusivement du skin associé à l'ID
    // Discord par l'API IDC, puis on en extrait la tête localement.
    const skinUrl = hasCustomSkin
        ? `https://auth.ile-des-cobayes.fr/textures/skins/${discordUserCourant.id}.png`
        : "https://auth.ile-des-cobayes.fr/textures/skins/default.png";
    const headDataUrl = await extractHeadFromSkin(skinUrl);

    avatarSkin.onerror = () => {
      avatarInitiale.textContent = "?";
      avatarInitiale.classList.remove("cache");
      avatarSkin.classList.add("cache");
    };

    if (headDataUrl) {
      avatarSkin.src = headDataUrl;
      avatarInitiale.classList.add("cache");
      avatarSkin.classList.remove("cache");
    } else {
      // L'API doit renvoyer des PNG avec CORS pour l'extraction canvas. En
      // cas d'indisponibilité, on préfère une initiale neutre à un pseudo
      // pouvant représenter un autre joueur ou un mauvais skin.
      avatarInitiale.textContent = "?";
      avatarInitiale.classList.remove("cache");
      avatarSkin.classList.add("cache");
    }
  } catch (e) {
    console.error("Erreur mise a jour avatar:", e);
    avatarInitiale.classList.remove("cache");
    avatarSkin.classList.add("cache");
  }
}

// Charge le modèle de skin de l'utilisateur depuis la DB
async function loadSkinModel() {
  if (!discordUserCourant || !discordUserCourant.id) return;

  try {
    const model = await invoke("get_skin_model", {
      discordId: discordUserCourant.id,
    });

    // Par défaut, le modèle est "default" si pas encore dans la DB
    const actualModel = model || "default";
    skinModel = actualModel;

    if (actualModel === "slim") {
      modelAlex.checked = true;
      modelSteve.checked = false;
    } else {
      modelSteve.checked = true;
      modelAlex.checked = false;
    }
  } catch (e) {
    console.error("Erreur chargement modèle:", e);
    // En cas d'erreur, on met par défaut Steve
    skinModel = "default";
    modelSteve.checked = true;
    modelAlex.checked = false;
  }
}

async function updateSkinModelInDB() {
  if (!discordUserCourant || !discordUserCourant.id) return;

  try {
    await invoke("update_skin_model", {
      discordId: discordUserCourant.id,
      model: skinModel,
    });
    console.log("Modèle mis à jour:", skinModel);
  } catch (e) {
    console.error("Erreur mise à jour modèle:", e);
  }
}

// Charge la previsualisation du skin dans la modal
async function loadSkinPreview() {
  if (!discordUserCourant || !discordUserCourant.id) return;

  const skinUrl = `https://auth.ile-des-cobayes.fr/textures/skins/${discordUserCourant.id}.png`;
  const defaultSkinUrl = `https://auth.ile-des-cobayes.fr/textures/skins/default.png`;

  try {
    const hasCustomSkin = await invoke("has_custom_skin", {
      discordId: discordUserCourant.id,
    });

    const urlToLoad = hasCustomSkin ? skinUrl : defaultSkinUrl;
    skinPreviewImg.src = urlToLoad;

    if (hasCustomSkin) {
      skinStatus.textContent = "Skin custom actif";
      skinStatus.className = "skin-status success";
    } else {
      skinStatus.textContent = "Aucun skin custom. Le skin par défaut sera utilisé.";
      skinStatus.className = "skin-status";
    }

  } catch (e) {
    skinStatus.textContent = "Erreur de chargement: " + e;
    skinStatus.className = "skin-status error";
    console.error("Erreur:", e);
  }
}


// Ouvrir la modal de gestion du skin
async function openSkinModal() {
  if (!discordUserCourant || !discordUserCourant.id) return;

  await loadSkinModel();
  loadSkinPreview();
  await loadPlayerStats();
  modalSkin.classList.remove("cache");
}

// Charger et afficher les statistiques du joueur
async function loadPlayerStats() {
  try {
    const stats = await invoke("get_player_stats");
    const lastLoginEl = document.getElementById("stat-last-login");
    const loginCountEl = document.getElementById("stat-login-count");
    const playtimeEl = document.getElementById("stat-playtime");

    if (lastLoginEl) {
      if (stats.last_login) {
        const d = new Date(stats.last_login);
        lastLoginEl.textContent = d.toLocaleDateString("fr-FR", {
          day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
        });
      } else {
        lastLoginEl.textContent = "—";
      }
    }
    if (loginCountEl) loginCountEl.textContent = String(stats.login_count || 0);
    if (playtimeEl) {
      const seconds = stats.total_playtime_seconds || 0;
      const hours = Math.floor(seconds / 3600);
      const mins = Math.floor((seconds % 3600) / 60);
      playtimeEl.textContent = hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
    }
  } catch (e) {
    console.warn("Impossible de charger les stats :", e);
  }
}

// Fermer la modal
function closeSkinModal() {
  modalSkin.classList.add("cache");
  skinStatus.textContent = "";
  skinStatus.className = "skin-status";
}

// Valide les dimensions du skin (TOUS les skins Minecraft font 64x64 pixels)
function validateSkinDimensions(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      if (!file.name.toLowerCase().endsWith('.png')) {
        reject("Le fichier doit être au format PNG");
        return;
      }

      // Tous les skins Minecraft font 64x64 pixels (slim vs default est dans le modèle, pas dans la taille)
      const expectedWidth = 64;
      const expectedHeight = 64;

      if (img.width !== expectedWidth || img.height !== expectedHeight) {
        reject(`Les dimensions du skin doivent être ${expectedWidth}x${expectedHeight} pixels. Votre image est ${img.width}x${img.height} pixels.`);
        return;
      }

      resolve();
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject("Impossible de lire l'image. Vérifiez que c'est un fichier PNG valide.");
    };

    img.src = objectUrl;
  });
}

// Upload un nouveau skin
async function uploadNewSkin(file) {
  if (!discordUserCourant || !discordUserCourant.id || !file) return;

  if (file.size > 10 * 1024 * 1024) {
    skinStatus.textContent = "Le fichier est trop volumineux (max 10 Mo)";
    skinStatus.className = "skin-status error";
    return;
  }

  skinStatus.textContent = "Vérification du skin...";
  skinStatus.className = "skin-status";

  try {
    // Valider les dimensions du skin
    await validateSkinDimensions(file);

    skinStatus.textContent = "Upload en cours...";

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    await invoke("upload_skin", {
      discordId: discordUserCourant.id,
      skinBytes: Array.from(bytes),
    });

    // Mettre à jour le modèle dans la DB
    await updateSkinModelInDB();

    skinStatus.textContent = "Skin uploadé avec succès !";
    skinStatus.className = "skin-status success";

    setTimeout(() => {
      updateAvatarDisplay();
      loadSkinPreview();
    }, 500);
  } catch (e) {
    skinStatus.textContent = e;
    skinStatus.className = "skin-status error";
  }
}

async function deleteCustomSkin() {
  if (!discordUserCourant || !discordUserCourant.id) return;

  if (!confirm("Etes-vous sur de vouloir supprimer votre skin custom ? Le skin par defaut sera utilise.")) {
    return;
  }

  skinStatus.textContent = "Suppression en cours...";
  skinStatus.className = "skin-status";

  try {
    await invoke("delete_skin", {
      discordId: discordUserCourant.id,
    });

    skinStatus.textContent = "Skin supprimé avec succès !";
    skinStatus.className = "skin-status success";

    setTimeout(() => {
      updateAvatarDisplay();
      loadSkinPreview();
    }, 500);
  } catch (e) {
    skinStatus.textContent = `Erreur : ${e}`;
    skinStatus.className = "skin-status error";
  }
}

// ============================================================================
// Capes / portefeuille
// ============================================================================

function afficherRetourCape(message, type = "info") {
  if (!capeShopFeedback) return;
  capeShopFeedback.textContent = message;
  capeShopFeedback.className = `cape-shop-feedback cape-shop-feedback--${type}`;
}

function formatNombreEclats(value) {
  return new Intl.NumberFormat("fr-FR").format(Number(value) || 0);
}

function rendreBoutiqueCapes(profile) {
  if (!profile || !capeShopGrid) return;
  cosmeticsProfile = profile;
  const capes = Array.isArray(profile.capes) ? profile.capes : [];
  const selectedCapeId = profile.selectedCapeId || null;

  if (capeWalletBalance) capeWalletBalance.textContent = formatNombreEclats(profile.balance);
  if (capeShopSummary) {
    const possedees = capes.filter((cape) => cape.owned).length;
    capeShopSummary.textContent = possedees
        ? `${possedees} cape${possedees > 1 ? "s" : ""} dans ta collection`
        : "Ta collection attend sa première cape.";
  }
  if (btnRemoveCape) btnRemoveCape.classList.toggle("cache", !selectedCapeId);

  capeShopGrid.innerHTML = "";
  if (!capes.length) {
    capeShopGrid.innerHTML = `<p class="cape-shop-empty">Aucune cape n'est disponible pour le moment.</p>`;
    return;
  }

  for (const cape of capes) {
    const locked = !cape.owned && !cape.purchasable;
    const card = document.createElement("article");
    card.className = `cape-card${cape.selected ? " cape-card--selected" : ""}${cape.owned ? " cape-card--owned" : ""}${locked ? " cape-card--locked" : ""}`;
    const price = formatNombreEclats(cape.price);

    let action;
    if (cape.owned) {
      action = cape.selected
          ? `<span class="cape-card-active">Équipée</span>`
          : `<button class="cape-card-action cape-card-action--select" type="button" data-cape-action="select" data-cape-id="${echapperHtml(cape.id)}">Équiper</button>`;
    } else if (locked) {
      action = `<span class="cape-card-locked">Ne peut pas être achetée</span>`;
    } else {
      action = `<button class="cape-card-action" type="button" data-cape-action="buy" data-cape-id="${echapperHtml(cape.id)}">Débloquer <span>${price} ✦</span></button>`;
    }

    let footerPrice;
    if (cape.owned) {
      footerPrice = `<span class="cape-card-price">Dans ta collection</span>`;
    } else if (locked) {
      footerPrice = "";
    } else {
      footerPrice = `<span class="cape-card-price">${price} éclats</span>`;
    }

    // On affiche la cover de présentation de la cape (générée côté panneau
    // admin), pas la texture brute utilisée en jeu par le mod de skins.
    // Fallback sur textureUrl si coverUrl est null/undefined
    const coverUrl = cape.coverUrl ?? cape.textureUrl;
    card.innerHTML = `
      <div class="cape-card-art">
        <span class="cape-card-glow" aria-hidden="true"></span>
        <img src="${echapperHtml(coverUrl)}" alt="Aperçu de la cape ${echapperHtml(cape.name)}" />
        ${cape.selected ? '<span class="cape-card-badge">Active</span>' : ""}
        ${cape.owned && !cape.selected ? '<span class="cape-card-badge cape-card-badge--owned">Possédée</span>' : ""}
        ${locked ? '<span class="cape-card-badge cape-card-badge--locked">Non achetable</span>' : ""}
      </div>
      <div class="cape-card-copy">
        <h3>${echapperHtml(cape.name)}</h3>
        <p>${echapperHtml(cape.description || "Une pièce rare de la collection de l'île.")}</p>
        <div class="cape-card-footer">
          ${footerPrice}
          ${action}
        </div>
      </div>
    `;
    capeShopGrid.appendChild(card);
  }
}

async function chargerBoutiqueCapes() {
  if (!discordUserCourant?.id) return;
  if (capeShopSummary) capeShopSummary.textContent = "Synchronisation du portefeuille…";
  try {
    const profile = await invoke("get_cape_shop", { discordId: discordUserCourant.id });
    rendreBoutiqueCapes(profile);
    if (capeShopFeedback) capeShopFeedback.classList.add("cache");
  } catch (error) {
    afficherRetourCape(`Impossible de charger les capes : ${error}`, "error");
    if (capeShopSummary) capeShopSummary.textContent = "Collection indisponible pour le moment.";
  }
}

async function acheterCape(capeId) {
  if (!discordUserCourant?.id) return;
  afficherRetourCape("Achat en cours…");
  try {
    const profile = await invoke("purchase_cape", { discordId: discordUserCourant.id, capeId });
    rendreBoutiqueCapes(profile);
    afficherRetourCape("Cape débloquée et ajoutée à ta collection !", "success");
  } catch (error) {
    afficherRetourCape(String(error), "error");
  }
}

async function selectionnerCape(capeId) {
  if (!discordUserCourant?.id) return;
  afficherRetourCape(capeId ? "Équipement de la cape…" : "Retrait de la cape…");
  try {
    const profile = await invoke("select_cape", { discordId: discordUserCourant.id, capeId: capeId || null });
    rendreBoutiqueCapes(profile);
    afficherRetourCape(capeId ? "Cape équipée. Elle sera visible en jeu après la mise à jour du mod." : "Aucune cape n'est maintenant équipée.", "success");
  } catch (error) {
    afficherRetourCape(String(error), "error");
  }
}

// ============================================================================
// Gestion des News / Notifications
// ============================================================================

// Petite fonction d'échappement HTML : les news viennent du site admin, pas
// besoin qu'un titre/contenu mal formé casse le DOM (ou pire, injecte du HTML).
function echapperHtml(texte) {
  const div = document.createElement("div");
  div.textContent = texte ?? "";
  return div.innerHTML;
}

// ============================================================================
// Mods facultatifs
// ============================================================================

/// Charge et affiche la liste des mods facultatifs pour le joueur
async function chargerModsFacultatifs() {
  if (!discordUserCourant || !discordUserCourant.id) {
    console.warn("Impossible de charger les mods facultatifs : utilisateur non connecté");
    return;
  }

  try {
    const response = await invoke("get_optional_mods", {
      discordId: discordUserCourant.id
    });

    if (!response || !Array.isArray(response)) {
      console.warn("Réponse inattendue pour les mods facultatifs :", response);
      return;
    }

    // Vider la liste
    optionalModsListeEl.innerHTML = "";

    // Créer un élément pour chaque mod
    for (const mod of response) {
      const item = document.createElement("div");
      item.className = "optional-mod-item";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `mod-${mod.id}`;
      checkbox.checked = mod.enabled;
      checkbox.dataset.modId = mod.id;

      const label = document.createElement("label");
      label.htmlFor = `mod-${mod.id}`;

      const name = document.createElement("span");
      name.className = "mod-name";
      name.textContent = echapperHtml(mod.name);

      const description = document.createElement("span");
      description.className = "mod-description";
      description.textContent = echapperHtml(mod.description);

      label.appendChild(name);
      label.appendChild(description);

      item.appendChild(checkbox);
      item.appendChild(label);

      optionalModsListeEl.appendChild(item);
    }

    // Ajouter l'écouteur pour les changements de checkbox
    optionalModsListeEl.addEventListener("change", handleOptionalModToggle);

  } catch (e) {
    console.error("Erreur lors du chargement des mods facultatifs :", e);
    // Afficher un message d'erreur dans la modal
    optionalModsListeEl.innerHTML = `
      <p style="color: var(--danger); margin: 0; font-size: 13px;">
        Impossible de charger les mods facultatifs : ${echapperHtml(e + "")}
      </p>
    `;
  }
}

/// Gère le basculement d'un mod facultatif
async function handleOptionalModToggle(event) {
  const checkbox = event.target.closest("input[type='checkbox']");
  if (!checkbox || !checkbox.dataset.modId) return;

  const modId = checkbox.dataset.modId;
  const enabled = checkbox.checked;
  const discordId = discordUserCourant?.id;

  if (!discordId) {
    console.warn("Utilisateur non connecté, impossible de mettre à jour le mod facultatif");
    checkbox.checked = !checkbox.checked; // Rollback
    return;
  }

  try {
    await invoke("set_optional_mod_enabled", {
      discordId: discordId,
      modId: modId,
      enabled: enabled
    });

    // Si ça a réussi, on ne fait rien de plus (le state est déjà mis à jour côté backend)
  } catch (e) {
    console.error("Erreur lors de la mise à jour du mod facultatif :", e);
    // Rollback visuel
    checkbox.checked = !checkbox.checked;
    alert(`Erreur : ${e}`);
  }
}

// ============================================================================

function formaterDateNews(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return "";
  }
}

function categorieNews(item) {
  return item.category || "Actualité";
}

function texteApercu(texte) {
  return (texte || "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`#>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
}

function resoudreUrlNews(url, item) {
  if (!url || url.startsWith("#")) return null;

  const base = item?.content_base_url || item?.cover_url || null;
  if (!base) return null;

  try {
    const ressource = new URL(url, base);
    return ["https:", "http:", "mailto:", "tel:"].includes(ressource.protocol)
        ? ressource.href
        : null;
  } catch {
    return null;
  }
}

function preparerRessourcesMarkdown(conteneur, item) {
  conteneur.querySelectorAll("img[src]").forEach((image) => {
    const src = resoudreUrlNews(image.getAttribute("src"), item);
    if (!src) {
      image.remove();
      return;
    }

    image.src = src;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => image.classList.add("markdown-image--erreur"), { once: true });
  });

  conteneur.querySelectorAll("a[href]").forEach((lien) => {
    const href = resoudreUrlNews(lien.getAttribute("href"), item);
    if (!href) {
      lien.removeAttribute("href");
      return;
    }

    lien.href = href;
    lien.target = "_blank";
    lien.rel = "noopener noreferrer";
  });
}

function rendreMarkdown(texte) {
  const source = String(texte || "");
  if (typeof marked === "undefined") {
    return `<p>${echapperHtml(source)}</p>`;
  }

  const html = marked.parse(source, { breaks: true, gfm: true });
  if (typeof DOMPurify !== "undefined") {
    return DOMPurify.sanitize(html, {
      USE_PROFILES: { html: true },
      ADD_TAGS: ["img"],
      ADD_ATTR: ["src", "alt", "title", "width", "height"],
      FORBID_TAGS: ["style", "script", "iframe", "object", "embed", "form", "input", "button"],
    });
  }

  // Le contenu est administré, mais on ne rend jamais du HTML brut lorsqu'un
  // CDN est temporairement indisponible.
  return `<p>${echapperHtml(source)}</p>`;
}

function newsALaUne() {
  return newsCourantes.find((item) => item.featured) || newsCourantes[0];
}

// Affiche une liste de news dans un conteneur donné.
// `avecContenu` : true pour la modal complète (bouton "Lire la suite"),
// false pour le mini-dropdown de notifications (juste titre + date).
function rendreListeNews(conteneur, items, avecContenu) {
  conteneur.innerHTML = "";

  if (!items.length) {
    conteneur.innerHTML = `<p class="news-vide">Aucune news pour le moment.</p>`;
    return;
  }

  for (const item of items) {
    const el = document.createElement("article");
    el.className = "news-item";

    const excerpt = echapperHtml(texteApercu(item.excerpt));
    const contentHtml = avecContenu && item.content ? rendreMarkdown(item.content) : "";

    el.innerHTML = `
      ${item.cover_url ? `<img class="news-item-cover" src="${item.cover_url}" alt="" />` : ""}
      <div class="news-item-corps">
        <p class="news-item-date">${formaterDateNews(item.created_at)}</p>
        <h3 class="news-item-titre">${echapperHtml(item.title)}</h3>
        <p class="news-item-extrait">${excerpt}</p>
        ${avecContenu && item.content ? `
          <div class="news-item-contenu cache">${contentHtml}</div>
          <button type="button" class="news-item-toggle">Lire la suite</button>
        ` : ""}
      </div>
    `;

    if (avecContenu && item.content) {
      const btnToggle = el.querySelector(".news-item-toggle");
      const contenuEl = el.querySelector(".news-item-contenu");
      btnToggle.addEventListener("click", () => {
        const estCache = contenuEl.classList.toggle("cache");
        btnToggle.textContent = estCache ? "Lire la suite" : "Réduire";
      });
    }

    conteneur.appendChild(el);
  }
}

// Marque toutes les news actuellement chargées comme "vues" (retire le
// point rouge de notification jusqu'à la prochaine news publiée).
function marquerNewsCommeVues() {
  if (!newsCourantes.length) return;
  localStorage.setItem(CLE_DERNIERE_NEWS_VUE, newsCourantes[0].id);
  notifDot.classList.add("cache");
}

// Met à jour l'aperçu sur l'accueil + le point de notification + le
// mini-dropdown, à partir de `newsCourantes` déjà chargées.
function mettreAJourApercuEtNotifs() {
  if (!newsCourantes.length) {
    apercuNews.classList.add("cache");
    notifDot.classList.add("cache");
    rendreListeNews(notifListeEl, [], false);
    if (homeNewsList) homeNewsList.innerHTML = "";
    return;
  }

  const derniere = newsCourantes[0];
  const une = newsALaUne();

  apercuNewsTitre.textContent = une.title;
  apercuNewsExtrait.textContent = texteApercu(une.excerpt);
  if (apercuNewsCategory) apercuNewsCategory.textContent = categorieNews(une);
  if (une.cover_url) {
    apercuNewsCover.src = une.cover_url;
    apercuNewsCover.classList.remove("cache");
  } else {
    apercuNewsCover.classList.add("cache");
  }
  apercuNews.classList.remove("cache");

  const derniereVue = localStorage.getItem(CLE_DERNIERE_NEWS_VUE);
  if (derniereVue !== derniere.id) {
    notifDot.classList.remove("cache");
  } else {
    notifDot.classList.add("cache");
  }

  rendreListeNews(notifListeEl, newsCourantes.slice(0, 5), false);
  rendreNewsAccueil(une);
}

function rendreNewsAccueil(articleUne) {
  if (!homeNewsList) return;
  homeNewsList.innerHTML = "";

  newsCourantes
      .filter((item) => item.id !== articleUne.id)
      .slice(0, 2)
      .forEach((item) => {
        const article = document.createElement("button");
        article.type = "button";
        article.className = "home-news-item";
        article.innerHTML = `
        <span class="home-news-item-title">${echapperHtml(item.title)}</span>
        <span class="home-news-item-date">${formaterDateNews(item.created_at)}</span>
      `;
        article.addEventListener("click", () => afficherNewsDetail(item));
        homeNewsList.appendChild(article);
      });
}

// Récupère les news depuis le site admin via la commande Tauri fetch_news
// (elle-même vers index.php?api=news, voir news.rs côté Rust).
async function chargerNews() {
  try {
    const news = await invoke("fetch_news");
    newsCourantes = Array.isArray(news) ? news : [];
    mettreAJourApercuEtNotifs();

    // Si on est déjà sur l'onglet news, mettre à jour la liste
    if (ongletNews && ongletNews.classList.contains("onglet--actif")) {
      rendreNewsDansOnglet();
    }
  } catch (e) {
    console.warn("Impossible de charger les news :", e);
  }
}



// ============================================================================
// Gestion des onglets (via sidebar)
// ============================================================================

function activerOnglet(ongletAActiver, btnAActiver) {
  // Désactiver tous les onglets et boutons
  [ongletAccueil, ongletNews, ongletCapes, newsDetailEl].forEach(onglet => onglet && onglet.classList.remove("onglet--actif"));
  [btnNavAccueil, btnNavNews, btnNavCapes].forEach(btn => btn && btn.classList.remove("nav-icone--actif"));

  // Activer l'onglet et le bouton demandés
  ongletAActiver.classList.add("onglet--actif");
  btnAActiver.classList.add("nav-icone--actif");

  // Charger le contenu de l'onglet si nécessaire
  if (ongletAActiver === ongletNews && newsCourantes.length > 0) {
    rendreNewsDansOnglet();
  }
  if (ongletAActiver === ongletCapes) {
    chargerBoutiqueCapes();
  }
}

function renderNewsCard(item) {
  const card = document.createElement("article");
  card.className = "news-card";

  card.innerHTML = `
    <div class="news-card-image">
      ${item.cover_url ? `<img class="news-card-cover" src="${item.cover_url}" alt="" />` : ''}
    </div>
    <div class="news-card-texte">
      <span class="news-card-date">${categorieNews(item)} · ${formaterDateNews(item.created_at)}</span>
      <h3 class="news-card-titre">${echapperHtml(item.title)}</h3>
      <p class="news-card-extrait">${echapperHtml(texteApercu(item.excerpt))}</p>
    </div>
  `;

  card.addEventListener('click', () => {
    afficherNewsDetail(item);
  });

  return card;
}

function renderNewsFeatured(item) {
  const article = document.createElement("article");
  article.className = "news-featured-card";
  article.innerHTML = `
    <div class="news-featured-image">
      ${item.cover_url ? `<img src="${item.cover_url}" alt="" />` : ""}
    </div>
    <div class="news-featured-copy">
      <span class="news-card-date">${categorieNews(item)}</span>
      <span class="news-featured-date">${formaterDateNews(item.created_at)}</span>
      <h3 class="news-featured-title">${echapperHtml(item.title)}</h3>
      <p class="news-featured-excerpt">${echapperHtml(texteApercu(item.excerpt))}</p>
      <span class="news-featured-action">Lire l'article <span aria-hidden="true">→</span></span>
    </div>
  `;
  article.addEventListener("click", () => afficherNewsDetail(item));
  return article;
}

// Affiche une news en plein écran (fullscreen)
function afficherNewsDetail(item) {
  if (!item || !newsDetailEl) return;

  // Désactiver tous les onglets
  [ongletAccueil, ongletNews].forEach(onglet => onglet && onglet.classList.remove("onglet--actif"));
  [btnNavAccueil, btnNavNews].forEach(btn => btn && btn.classList.remove("nav-icone--actif"));

  // Activer l'onglet detail
  newsDetailEl.classList.remove("cache");
  newsDetailEl.classList.add("onglet--actif");

  // Marquer les news comme vues
  marquerNewsCommeVues();

  // Remplir les données de la news
  if (item.cover_url) {
    newsDetailCover.src = item.cover_url;
    newsDetailCoverContainer.classList.remove("cache");
  } else {
    newsDetailCoverContainer.classList.add("cache");
  }

  newsDetailDate.textContent = formaterDateNews(item.created_at);
  newsDetailTitle.textContent = item.title;

  newsDetailContent.innerHTML = rendreMarkdown(item.content);
  preparerRessourcesMarkdown(newsDetailContent, item);
  const viewport = newsDetailEl.querySelector(".news-detail-contenu");
  if (viewport) viewport.scrollTop = 0;

  // Fermer le dropdown de notifications
  if (notifDropdown) {
    notifDropdown.classList.add("cache");
  }
}

function rendreNewsDansOnglet() {
  newsListeOngletEl.innerHTML = "";
  if (newsFeaturedEl) newsFeaturedEl.innerHTML = "";

  if (!newsCourantes.length) {
    newsListeOngletEl.innerHTML = `<p class="news-vide">Aucune news pour le moment.</p>`;
    return;
  }

  const une = newsALaUne();
  if (newsFeaturedEl) newsFeaturedEl.appendChild(renderNewsFeatured(une));

  const articles = newsCourantes.filter((item) => item.id !== une.id);
  for (const item of articles) {
    const card = renderNewsCard(item);
    newsListeOngletEl.appendChild(card);
  }

  if (!articles.length) {
    newsListeOngletEl.innerHTML = `<p class="news-vide">D'autres chroniques arriveront bientôt.</p>`;
  }
}

// Fonction pour revenir à la liste des news
function revenirAListeNews() {
  if (!newsDetailEl || !ongletNews) return;

  // Désactiver l'onglet detail
  newsDetailEl.classList.remove("onglet--actif");
  newsDetailEl.classList.add("cache");

  // Activer l'onglet news
  activerOnglet(ongletNews, btnNavNews);
}

async function verifierMiseAJour() {
  let update;
  try {
    update = await verifierMajDisponible();
  } catch (e) {
    console.warn("Vérification de mise à jour impossible :", e);
    return false;
  }

  if (!update) {
    return false;
  }

  await afficherEcran(ecranMaj);
  majVersionEl.textContent = `Version ${update.version} disponible (tu as la ${update.currentVersion}). Installation en cours, merci de patienter...`;

  let downloaded = 0;
  let contentLength = 0;

  try {
    await update.downloadAndInstall((event) => {
      switch (event.event) {
        case "Started":
          contentLength = event.data.contentLength || 0;
          majProgressLabel.textContent = "Téléchargement";
          majProgressDetail.textContent = "Récupération de la nouvelle version...";
          break;
        case "Progress": {
          downloaded += event.data.chunkLength;
          const pct = contentLength
              ? Math.min(100, Math.round((downloaded / contentLength) * 100))
              : 0;
          majProgressFill.style.width = `${pct}%`;
          majProgressPercent.textContent = `${pct}%`;
          break;
        }
        case "Finished":
          majProgressLabel.textContent = "Installation";
          majProgressPercent.textContent = "100%";
          majProgressFill.style.width = "100%";
          majProgressDetail.textContent = "Redémarrage du launcher...";
          break;
      }
    });

    await relaunch();
  } catch (e) {
    // Échec pendant le téléchargement/l'installation (et non pendant la
    // simple vérification) : là on informe clairement, l'ancienne version
    // continuant de tourner sans mise à jour tant que ce n'est pas résolu.
    majProgressLabel.textContent = "Échec de la mise à jour";
    majProgressDetail.textContent = `${e}`;
    console.error("Échec de la mise à jour :", e);
  }

  return true;
}

(async () => {
  // L'écran de chargement est visible par défaut (pas de classe "cache" dans le HTML).
  // On le garde affiché pendant toute la vérification initiale.
  definirTailleFenetre(TAILLE_VERTICALE.largeur, TAILLE_VERTICALE.hauteur);

  const majEnCours = await verifierMiseAJour();
  if (!majEnCours) {
    // Pas de mise à jour : on vérifie la session sauvegardée.

    try {
      const savedSession = await invoke("check_saved_session");
      if (savedSession) {
        discordUserCourant = savedSession;

        const existingUser = await invoke("get_user_by_discord_id", {
          discordId: savedSession.id,
        });

        if (!savedSession.in_guild) {
          if (existingUser) {
            await afficherEcran(ecranConnexion);
            afficherErreur(
                `Ta session a expiré. Tu dois être membre du Discord de L'île des Cobayes pour jouer. Rejoins-le ici : ${DISCORD_INVITE_URL}`
            );
          } else {
            await afficherEcran(ecranConnexion);
          }
          return;
        }

        if (existingUser) {
          usernameCourant = existingUser.username;
          await definirProfil(existingUser.username);
          await afficherEcran(ecranConnecte);
        } else {
          // Session Discord valide mais pas de compte IDC : retour à l'écran de connexion
          await afficherEcran(ecranConnexion);
        }
      } else {
        await afficherEcran(ecranConnexion);
      }
    } catch (e) {
      console.warn("Impossible de restaurer la session :", e);
      await afficherEcran(ecranConnexion);
    }
  }
})();

btnDiscord.addEventListener("click", async () => {
  erreur.classList.add("cache");
  statutAuth.textContent = "Ouverture du navigateur...";

  try {
    const rememberMe = checkboxRememberMe ? checkboxRememberMe.checked : true;
    const authUrl = await invoke("start_discord_auth", { rememberMe });
    await openUrl(authUrl);

    statutAuth.textContent = "En attente de la connexion dans le navigateur...";
    const discordUser = await invoke("complete_discord_auth");
    discordUserCourant = discordUser;

    const existingUser = await invoke("get_user_by_discord_id", {
      discordId: discordUser.id,
    });

    // L'appartenance au Discord officiel est requise pour jouer. Le message
    // diffère selon que le compte existe déjà ou non, car les sanctions
    // Discord (bannissement) s'appliquent aussi au serveur Minecraft :
    // un compte existant peut donc se retrouver bloqué même après avoir
    // déjà joué par le passé.
    if (!discordUser.in_guild) {
      statutAuth.textContent = "";
      if (existingUser) {
        afficherErreur(
            `Tu dois être membre du Discord de L'île des Cobayes pour jouer. Rejoins-le ici : ${DISCORD_INVITE_URL} — les sanctions Discord (bannissements) s'appliquent aussi au serveur Minecraft.`
        );
      } else {
        afficherErreur(
            `Rejoins d'abord le Discord de L'île des Cobayes avant de créer ton compte : ${DISCORD_INVITE_URL}`
        );
      }
      return;
    }

    if (existingUser) {
      usernameCourant = existingUser.username;
      await definirProfil(existingUser.username);
      await afficherEcran(ecranConnecte);
    } else {
      document.getElementById("bienvenue-discord").textContent =
          `Bienvenue, ${discordUser.username} ! Choisis ton pseudo Minecraft :`;
      await afficherEcran(ecranPseudo);
    }
  } catch (e) {
    afficherErreur(`Erreur : ${e}`);
    statutAuth.textContent = "";
  }
});

btnValiderPseudo.addEventListener("click", async () => {
  const pseudo = document.getElementById("input-pseudo").value.trim();
  if (!pseudo) return;

  try {
    // discord_token est revérifié côté backend (create_user) avant la
    // création du compte : ce n'est pas juste une commodité, c'est requis
    // par la commande Tauri.
    const discordToken = discordUserCourant?.accessToken || discordUserCourant?.access_token;
    const user = await invoke("create_user", {
      discordId: discordUserCourant.id,
      username: pseudo,
      discordToken,
    });
    usernameCourant = user.username;
    await definirProfil(user.username);
    await afficherEcran(ecranConnecte);
  } catch (e) {
    afficherErreur(`Erreur : ${e}`);
  }
});

btnJouer.addEventListener("click", async () => {
  if (!usernameCourant || lancementEnCours || jeuLance) return;

  erreur.classList.add("cache");
  lancementEnCours = true;
  btnJouer.disabled = true;
  btnJouer.innerHTML = "Préparation...";
  mettreAJourProgressionLancement({
    phase: "preparing",
    progress: 4,
    label: "Préparation du launcher",
    detail: "Vérification de ton installation",
  });

  try {
    // On récupère le token Discord depuis discordUserCourant
    let discordToken = discordUserCourant?.accessToken || discordUserCourant?.access_token;

    // Si on a un token, on l'utilise directement
    // Sinon, on essaie de rafraîchir automatiquement via le backend
    if (!discordToken) {
      try {
        // Essayer de rafraîchir le token Discord via le refresh token stocké
        discordUserCourant = await invoke("refresh_discord_token");
        discordToken = discordUserCourant?.accessToken || discordUserCourant?.access_token;
      } catch (e) {
        // Si le rafraîchissement échoue, on demande une nouvelle auth
        throw new Error("Session expirée. Veuillez vous reconnecter.");
      }
    }

    if (!discordToken) {
      throw new Error("Token Discord non disponible. Veuillez vous reconnecter.");
    }

    // launch_game revérifie l'appartenance au Discord côté backend avant de
    // lancer quoi que ce soit (le joueur a pu quitter ou être banni depuis
    // sa dernière connexion complète) — on ne s'appuie donc pas ici sur un
    // éventuel discordUserCourant.in_guild potentiellement obsolète.
    await invoke("launch_game", { username: usernameCourant, discordToken: discordToken, discordId: discordUserCourant.id });
    mettreAJourProgressionLancement({
      phase: "started",
      progress: 100,
      label: "Minecraft est lancé",
      detail: "Bon jeu sur L'île des Cobayes !",
    });
    jeuLance = true;
    jeuStartTime = Date.now();

    // Action post-lancement selon les settings
    try {
      const settings = await invoke("get_settings");
      if (settings.post_launch_action === "close") {
        const { exit } = window.__TAURI__.process;
        await exit(0);
      } else if (settings.post_launch_action === "ask") {
        if (confirm("Le jeu est lancé ! Veux-tu fermer le launcher ?")) {
          const { exit } = window.__TAURI__.process;
          await exit(0);
        }
      }
      // "keep_open" : on ne fait rien, le launcher reste ouvert
    } catch (e) {
      console.warn("Action post-lancement impossible :", e);
    }
  } catch (e) {
    afficherErreur(`Erreur : ${e}`);
    mettreAJourProgressionLancement({
      phase: "error",
      progress: 0,
      label: "Lancement interrompu",
      detail: "Une erreur a empêché le démarrage du jeu.",
    });
  } finally {
    lancementEnCours = false;
    if (jeuLance) {
      btnJouer.disabled = true;
      btnJouer.classList.add("btn-jouer--lance");
      btnJouer.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m5 12 4.2 4.2L19.5 6" />
        </svg>
        Lancé
      `;
    } else {
      btnJouer.disabled = false;
      btnJouer.innerHTML = BOUTON_JOUER_HTML_INITIAL;
    }
  }
});

// Ecouteurs d'evenements pour la gestion du skin
if (btnProfil) btnProfil.addEventListener("click", openSkinModal);
if (btnCloseModal) btnCloseModal.addEventListener("click", closeSkinModal);
if (btnDeleteSkin) btnDeleteSkin.addEventListener("click", deleteCustomSkin);
if (btnLogout) btnLogout.addEventListener("click", async () => {
  if (!confirm("Es-tu sûr de vouloir te déconnecter ?")) return;
  try {
    await invoke("logout");
    // Reset l'état local
    discordUserCourant = null;
    usernameCourant = null;
    closeSkinModal();
    await afficherEcran(ecranConnexion);
  } catch (e) {
    afficherErreur(`Erreur lors de la déconnexion : ${e}`);
  }
});

// ============================================================================
// Settings
// ============================================================================

const SETTINGS_DEFAULTS = {
  ram_min_gb: 2,
  ram_max_gb: 4,
  game_dir: "",
  res_width: 1280,
  res_height: 720,
  post_launch_action: "ask",
  discord_rpc_enabled: true,
};

let settingsDirty = false;

async function openSettingsModal() {
  modalSettings.classList.remove("cache");
  await loadSettings();
  switchSettingsTab("performance");
}

async function loadSettings() {
  try {
    const [settings, totalRam] = await Promise.all([
      invoke("get_settings"),
      invoke("get_total_ram"),
    ]);
    const maxRam = Math.min(16, totalRam);

    if (settingsRamMinRange) {
      settingsRamMinRange.max = String(maxRam);
      settingsRamMinRange.value = String(settings.ram_min_gb);
    }
    if (settingsRamMinValue) settingsRamMinValue.textContent = `${settings.ram_min_gb} Go`;
    if (settingsRamMaxRange) {
      settingsRamMaxRange.max = String(maxRam);
      settingsRamMaxRange.value = String(settings.ram_max_gb);
    }
    if (settingsRamMaxValue) settingsRamMaxValue.textContent = `${settings.ram_max_gb} Go`;
    if (settingsRamTotal) settingsRamTotal.textContent = `${totalRam} Go`;

    const gameDirInput = document.getElementById("settings-game-dir");
    if (gameDirInput) gameDirInput.value = settings.game_dir || "";

    const resWidth = document.getElementById("settings-res-width");
    const resHeight = document.getElementById("settings-res-height");
    if (resWidth) resWidth.value = String(settings.res_width);
    if (resHeight) resHeight.value = String(settings.res_height);

    const postLaunch = document.getElementById("settings-post-launch");
    if (postLaunch) postLaunch.value = settings.post_launch_action;

    const discordRpc = document.getElementById("settings-discord-rpc");
    if (discordRpc) discordRpc.checked = settings.discord_rpc_enabled;

    settingsDirty = false;
  } catch (e) {
    console.warn("Impossible de charger les settings :", e);
  }
}

async function saveSettings() {
  const ramMin = parseInt(settingsRamMinRange?.value || "2", 10);
  const ramMax = parseInt(settingsRamMaxRange?.value || "4", 10);
  const gameDir = document.getElementById("settings-game-dir")?.value || null;
  const resWidth = parseInt(document.getElementById("settings-res-width")?.value || "1280", 10);
  const resHeight = parseInt(document.getElementById("settings-res-height")?.value || "720", 10);
  const postLaunch = document.getElementById("settings-post-launch")?.value || "ask";
  const discordRpc = document.getElementById("settings-discord-rpc")?.checked ?? true;

  try {
    await invoke("save_settings", {
      ramMinGb: ramMin,
      ramMaxGb: ramMax,
      gameDir: gameDir || null,
      resWidth,
      resHeight,
      postLaunchAction: postLaunch,
      discordRpcEnabled: discordRpc,
    });
    settingsDirty = false;
  } catch (e) {
    console.warn("Erreur sauvegarde settings :", e);
  }
}

function closeSettingsModal() {
  if (settingsDirty) saveSettings();
  modalSettings.classList.add("cache");
}

function switchSettingsTab(tabName) {
  document.querySelectorAll(".settings-nav-item").forEach((btn) => {
    btn.classList.toggle("settings-nav-item--actif", btn.dataset.settingsTab === tabName);
  });
  document.querySelectorAll(".settings-panel").forEach((panel) => {
    panel.classList.toggle("cache", panel.dataset.settingsPanel !== tabName);
  });
}

// Navigation des onglets settings
document.querySelectorAll(".settings-nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchSettingsTab(btn.dataset.settingsTab));
});

// Sélecteur de dossier d'installation
if (document.getElementById("btn-browse-game-dir")) {
  document.getElementById("btn-browse-game-dir").addEventListener("click", async () => {
    try {
      const { open } = window.__TAURI__.dialog;
      const selected = await open({ directory: true, multiple: false });
      if (selected) {
        const gameDirInput = document.getElementById("settings-game-dir");
        if (gameDirInput) {
          gameDirInput.value = selected;
          settingsDirty = true;
        }
      }
    } catch (e) {
      console.warn("Sélecteur de dossier indisponible :", e);
    }
  });
}

// Auto-save sur changement de champs
["settings-ram-min-range", "settings-ram-max-range", "settings-res-width", "settings-res-height", "settings-post-launch", "settings-discord-rpc"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("change", () => { settingsDirty = true; });
    el.addEventListener("input", () => { settingsDirty = true; });
  }
});

// Mise à jour des labels de valeurs RAM
if (settingsRamMinRange) {
  settingsRamMinRange.addEventListener("input", () => {
    if (settingsRamMinValue) settingsRamMinValue.textContent = `${settingsRamMinRange.value} Go`;
  });
}
if (settingsRamMaxRange) {
  settingsRamMaxRange.addEventListener("input", () => {
    if (settingsRamMaxValue) settingsRamMaxValue.textContent = `${settingsRamMaxRange.value} Go`;
  });
}

if (btnSettings) btnSettings.addEventListener("click", openSettingsModal);
if (btnCloseSettings) btnCloseSettings.addEventListener("click", closeSettingsModal);
if (modalSettings) {
  modalSettings.addEventListener("click", (e) => {
    if (e.target === modalSettings) closeSettingsModal();
  });
}

// Liens "À propos"
const linkSite = document.getElementById("link-site");
const linkDiscord = document.getElementById("link-discord");
if (linkSite) linkSite.addEventListener("click", (e) => { e.preventDefault(); openUrl("https://ile-des-cobayes.fr"); });
if (linkDiscord) linkDiscord.addEventListener("click", (e) => { e.preventDefault(); openUrl("https://discord.gg/KMBNxjnvxH"); })

// Ecouteurs d'événements pour les mods facultatifs
if (btnOptionalMods) {
  btnOptionalMods.addEventListener("click", () => {
    modalOptionalMods.classList.remove("cache");
    chargerModsFacultatifs();
  });
}
if (btnCloseOptionalMods) {
  btnCloseOptionalMods.addEventListener("click", () => {
    modalOptionalMods.classList.add("cache");
  });
}
if (modalOptionalMods) {
  modalOptionalMods.addEventListener("click", (e) => {
    if (e.target === modalOptionalMods) {
      modalOptionalMods.classList.add("cache");
    }
  });
}

// Gestion du changement de modèle
if (modelSteve && modelAlex) {
  modelSteve.addEventListener("change", async () => {
    if (modelSteve.checked) {
      skinModel = "default";
      await updateSkinModelInDB();
    }
  });

  modelAlex.addEventListener("change", async () => {
    if (modelAlex.checked) {
      skinModel = "slim";
      await updateSkinModelInDB();
    }
  });
}

if (inputSkinUpload) {
  inputSkinUpload.addEventListener("change", (e) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadNewSkin(e.target.files[0]);
      e.target.value = "";
    }
  });
}

if (modalSkin) {
  modalSkin.addEventListener("click", (e) => {
    if (e.target === modalSkin) {
      closeSkinModal();
    }
  });
}

// Ecouteurs d'evenements pour les news / notifications
if (btnNavNews) btnNavNews.addEventListener("click", () => activerOnglet(ongletNews, btnNavNews));
if (btnNavAccueil) btnNavAccueil.addEventListener("click", () => activerOnglet(ongletAccueil, btnNavAccueil));
if (btnVoirNews) btnVoirNews.addEventListener("click", () => activerOnglet(ongletNews, btnNavNews));
if (apercuNews) {
  apercuNews.addEventListener("click", (e) => {
    e.preventDefault();
    // Si on a des news chargées, afficher la première (la plus récente) en fullscreen
    if (newsCourantes && newsCourantes.length > 0) {
      afficherNewsDetail(newsCourantes[0]);
    } else {
      activerOnglet(ongletNews, btnNavNews);
    }
  });
}
if (btnBackToNews) btnBackToNews.addEventListener("click", revenirAListeNews);

if (btnNavCapes) btnNavCapes.addEventListener("click", () => activerOnglet(ongletCapes, btnNavCapes));

// Délégation de clic sur la grille de la boutique : achat ou équipement d'une cape.
if (capeShopGrid) {
  capeShopGrid.addEventListener("click", (e) => {
    const bouton = e.target instanceof Element ? e.target.closest("[data-cape-action]") : null;
    if (!bouton) return;

    const action = bouton.dataset.capeAction;
    const capeId = bouton.dataset.capeId;
    if (!capeId) return;

    if (action === "buy") {
      acheterCape(capeId);
    } else if (action === "select") {
      selectionnerCape(capeId);
    }
  });
}

if (btnRemoveCape) btnRemoveCape.addEventListener("click", () => selectionnerCape(null));

// Les WebViews Tauri ne doivent jamais naviguer à l'intérieur du launcher :
// les liens écrits dans une news s'ouvrent dans le navigateur de l'utilisateur.
if (newsDetailContent) {
  newsDetailContent.addEventListener("click", async (e) => {
    const lien = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!lien) return;

    e.preventDefault();
    try {
      await openUrl(lien.href);
    } catch (error) {
      console.warn("Impossible d'ouvrir le lien externe :", error);
    }
  });
}

if (btnNotifications) {
  btnNotifications.addEventListener("click", (e) => {
    e.stopPropagation();
    notifDropdown.classList.toggle("cache");
  });
}

// Ferme le dropdown de notifications si on clique n'importe où ailleurs.
document.addEventListener("click", (e) => {
  if (!notifDropdown || notifDropdown.classList.contains("cache")) return;
  if (notifDropdown.contains(e.target)) return;
  if (btnNotifications && btnNotifications.contains(e.target)) return;
  notifDropdown.classList.add("cache");
});

// Mettre a jour le profil (avatar + tooltip) quand on se connecte.
// Le nom du joueur n'est plus affiché en texte visible dans la sidebar
// (la réf n'affiche que l'avatar) : il reste disponible au survol de
// l'avatar (title) et pour les lecteurs d'écran (#texte-connecte, sr-only).
function definirProfil(nom) {
  document.getElementById("texte-connecte").textContent = `Connecte en tant que ${nom}`;
  avatarInitiale.textContent = (nom[0] || "?").toUpperCase();
  if (btnProfil) {
    btnProfil.title = `${nom} — gérer mon skin`;
  }

  // Salutation personnalisée selon l'heure de la journée
  const salutationEl = document.getElementById("salutation-joueur");
  if (salutationEl && nom) {
    const heure = new Date().getHours();
    let salutation;
    if (heure >= 5 && heure < 12) {
      salutation = "Bonjour";
    } else if (heure >= 12 && heure < 18) {
      salutation = "Bon après-midi";
    } else {
      salutation = "Bonsoir";
    }
    salutationEl.textContent = `${salutation}, ${nom} !`;
  }

  // Charger l'avatar et le modèle si on a discordUserCourant
  if (discordUserCourant && discordUserCourant.id) {
    updateAvatarDisplay();
    loadSkinModel();
  }

  // Charger les news (aperçu accueil + notifications), indépendamment du
  // profil Discord — c'est juste au moment où on arrive sur l'écran de jeu.
  chargerNews();

  // Mettre à jour les news toutes les 5 minutes
  setInterval(chargerNews, 5 * 60 * 1000);
}