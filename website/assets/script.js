/* ============================================================
   L'Île des Cobayes — Site officiel
   JavaScript commun
   ============================================================ */

const REPO = 'ile-des-cobayes/idc-launcher';
const DISCORD_INVITE = 'https://discord.gg/ile-des-cobayes'; // À confirmer

/* ---------- Navbar mobile ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.burger');
  const navLinks = document.querySelector('.nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      q.parentElement.classList.toggle('open');
    });
  });
});

/* ---------- Détection OS ---------- */
function detectOS() {
  const ua = navigator.userAgent.toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();
  if (ua.includes('win')) return 'windows';
  if (ua.includes('mac') || platform.includes('mac')) return 'macos';
  if (ua.includes('linux') || ua.includes('x11')) return 'linux';
  if (ua.includes('android')) return 'android';
  if (ua.includes('iphone') || ua.includes('ipad')) return 'ios';
  return 'inconnu';
}

const OS_INFO = {
  windows: { ico: '🪟', nom: 'Windows', match: ['.exe'] },
  macos:   { ico: '🍎', nom: 'macOS',   match: ['.dmg', '.app.tar.gz'] },
  linux:   { ico: '🐧', nom: 'Linux',   match: ['.appimage'] },
};

const OS_CARTES = [
  { key: 'windows', ico: '🪟', nom: 'Windows', fmt: 'Installateur .exe (x64)' },
  { key: 'macos',   ico: '🍎', nom: 'macOS',   fmt: 'Image .dmg (Apple Silicon)' },
  { key: 'linux',   ico: '🐧', nom: 'Linux',   fmt: 'AppImage (x64)' },
];

/* ---------- Chargement des downloads depuis GitHub ---------- */
async function chargerTelechargements() {
  const badge = document.getElementById('version-badge');
  const principal = document.getElementById('dl-principal');
  const osDetails = document.getElementById('os-details');
  const conteneur = document.getElementById('plateformes');
  if (!conteneur) return;

  const os = detectOS();

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
    const release = await res.json();
    const assets = release.assets || [];
    const version = (release.tag_name || '').replace('app-v', '');

    if (badge) badge.textContent = `Version ${version}`;

    function trouver(osKey) {
      const info = OS_INFO[osKey];
      if (!info) return null;
      // Priorité : installateur/DMG > updater tar.gz
      const sorted = [...assets].sort((a, b) => {
        const score = n => n.endsWith('.dmg') || n.endsWith('.exe') ? 0 : n.endsWith('.AppImage') ? 1 : 2;
        return score(a.name) - score(b.name);
      });
      return sorted.find(a => info.match.some(m => a.name.toLowerCase().endsWith(m.toLowerCase())));
    }

    if (principal) {
      const fichier = trouver(os);
      if (fichier && OS_INFO[os]) {
        principal.href = fichier.browser_download_url;
        const ico = document.getElementById('dl-ico');
        const txt = document.getElementById('dl-texte');
        if (ico) ico.textContent = OS_INFO[os].ico;
        if (txt) txt.textContent = `Télécharger pour ${OS_INFO[os].nom}`;
        if (osDetails) osDetails.textContent = `Détecté : ${OS_INFO[os].nom} — ${fichier.name}`;
      } else {
        principal.href = release.html_url;
        const txt = document.getElementById('dl-texte');
        if (txt) txt.textContent = 'Voir toutes les versions';
        if (osDetails) osDetails.textContent = 'Système non détecté — choisissez votre plateforme ci-dessous';
      }
    }

    conteneur.innerHTML = '';
    OS_CARTES.forEach(c => {
      const fichier = trouver(c.key);
      const carte = document.createElement(fichier ? 'a' : 'div');
      carte.className = 'carte-os' + (fichier ? '' : ' indisponible') + (c.key === os ? ' detectee' : '');
      if (fichier) carte.href = fichier.browser_download_url;
      carte.innerHTML = `
        <div class="ico">${c.ico}</div>
        <div class="nom">${c.nom}</div>
        <div class="fmt">${fichier ? c.fmt : 'Indisponible'}</div>
        ${c.key === os ? '<span class="badge-os">Votre OS</span>' : ''}
      `;
      conteneur.appendChild(carte);
    });
  } catch (e) {
    if (badge) badge.textContent = 'Version indisponible';
    conteneur.innerHTML = '<div class="carte-os"><div class="nom">Impossible de charger les liens</div><div class="fmt">Réessayez plus tard ou passez par GitHub</div></div>';
    console.error(e);
  }
}

document.addEventListener('DOMContentLoaded', chargerTelechargements);
