# NEOSTRATIS — site (modèle fidèle à cosmos.studio, animations comprises)

Reproduction de la structure **et des animations** de [cosmos.studio](https://www.cosmos.studio/),
avec les informations NEOSTRATIS. Les projets sont des **placeholders** (« Coming soon »),
à compléter au fur et à mesure du développement.

## Identité visuelle officielle appliquée

Système de design centralisé en tokens CSS dans `:root` de `styles.css` —
aucune couleur codée en dur dans les composants :

| Token | Valeur | Usage |
|---|---|---|
| `--neo-green` | `#00E51A` | CTA primaires, badges, détails lumineux |
| `--neo-green-deep` | `#00B814` | Survols, dégradé, états actifs |
| `--neo-green-light` | `#79FF36` | Dégradé uniquement (jamais en texte) |
| `--neo-black` | `#071014` | Titres, sections sombres, footer |
| `--neo-white` | `#FFFFFF` | Fonds clairs (60 %) |
| `--neo-gray` | `#A7B0B4` | Textes secondaires sur fond sombre |
| `--neo-gradient` | `115deg #00B814 → #00E51A → #79FF36` | Soulignements, filets, orbite |

- **Typographie** : Montserrat ExtraBold (titres) / Inter (texte)
- **Boutons primaires** : fond `#00E51A`, texte `#071014`, rayon 10 px, survol `#00B814`
- `--neo-green-text` (`#00960F`) : nuance accessible du vert profond pour les mots
  surlignés sur fond blanc (le `#00E51A` pur n'a pas un contraste suffisant sur blanc)
- **Logo** (`assets/`) : `logo-mark.png` (header, fond clair), `logo-full-light.png`
  (footer : N et wordmark en blanc, orbite verte), `logo-full.png`, `favicon.png`
  — détourés en transparence depuis le logo officiel (fond blanc retiré)
- Surfaces/bordures dérivées uniquement par `color-mix()` du noir et du gris officiels

## Ouvrir le site

```bash
cd neostratis
python3 -m http.server 8001
# http://localhost:8001
```

HTML / CSS / JS vanilla — aucune installation.

## Langues FR / EN

Sélecteur **FR | EN** dans le header (et « Français / English » dans le menu mobile) :

- Traduction complète de tous les textes visibles (navigation, hero, sections,
  services, FAQ, formulaire, footer, attributs `alt`/`aria`/`placeholder`, titre et meta description)
- Choix **mémorisé** dans `localStorage` (`neo-lang`), restauré à chaque visite
- Langue par défaut : choix mémorisé, sinon langue du navigateur (FR si navigateur français)
- Le `<html lang>` est mis à jour (accessibilité / SEO)
- Moteur : dictionnaire `FR` en fin de `script.js` (capture des nœuds texte anglais,
  bascule EN ⇄ FR sans rechargement). Pour ajouter une 3ᵉ langue : dupliquer le
  dictionnaire et ajouter un bouton `data-set-lang`.

## Animations reproduites (étudiées dans le CSS/HTML de Cosmos)

| Animation Cosmos | Notre reproduction |
|---|---|
| Liens nav/boutons/footer à **texte double qui roule** au survol + dot orange | `.roll-inner` coulissant `cubic-bezier(.614,.001,.333,.995)` + `.roll-dot` |
| CTA **bordure dégradée conique rotative** (6 s, 1,6 s au survol) | `@property --ba` + `spin-ba` |
| **Halo lumineux qui voyage** sur le pourtour du bouton (4 s) | `.glow-run` avec `offset-path: rect(...)` |
| **Cartes projets sticky empilées** qui rétrécissent/s'assombrissent au scroll | `.stack-item{position:sticky}` + JS rAF scale/brightness |
| **Compteurs odomètre** (chiffres qui défilent) | `.odo-strip` translateY par digit, déclenché en intersection |
| Hero : pills en cascade, **titre ligne par ligne** masqué, showreel | `.fade-item` en `--d`, `.line>span` translateY(112%→0), slideshow Ken Burns |
| **Orbites contra-rotatives** (40 s cw / 40 s ccw, badges toujours lisibles) | `.orbit-ring` / `.sat-in` |
| **Marquee** logos 60 s linéaire infini | `.marquee-group` 60 s, groupe dupliqué, pause au survol |
| Carrousel avis avec compteur `01 / 03` | Vision : Mission / Vision / Philosophy |
| Accordéon services numéroté, `+` qui pivote à 45° | Idem, 4 domaines NEOSTRATIS |
| **Copie email** avec micro-animation check | Bouton copie + « Copied ✓ » 1,4 s |
| Mot géant du footer, **lettres qui montent** en cascade | `.footer-giant span` décalées `--i` |
| Bouton retour-haut qui apparaît au scroll | `.scroll-top.show` après 700 px |
| Entrées en fondu/montée au scroll (IX3) | `.reveal` IntersectionObserver |

Palette mesurée sur Cosmos : fond `#f5f5f5`, encre `#0f1011`, gris `#707070/#666`, orange `#c92a07` (variables `--*` en tête de `styles.css`).

## Animations ajoutées (couche 2, issues de cosmos.studio)

Après analyse des scripts Cosmos (`cs-ix-home`, `cs-navbar`, `cs-works`, `cs-fadein`,
`cs-chat`, `cs-lightbox`, `timeline`, GSAP/ScrollTrigger/SplitText, Lenis) :

- **Lenis** : défilement fluide inertiel (CDN jsdelivr, désactivé si `prefers-reduced-motion`)
- **SplitText maison** : les titres `h2` sont découpés en mots masqués qui montent en cascade au scroll (re-splittés à chaque changement de langue)
- **Fade-in 3D** (`cs-fadein`) : les révélations partent d'un `rotateX` en perspective
- **Navbar intelligente** (`cs-navbar`) : se masque au scroll descendant, revient au scroll montant, padding réduit une fois scrollé
- **Scrollspy** : lien de nav actif avec point vert selon la section visible
- **Dropdown services** : liens en cascade à l'ouverture
- **Cartes projets 3D** : en plus du scale, inclinaison `rotateX` quand la carte suivante arrive
- **Timeline scrubée** : ligne de progression de la méthode qui se remplit au scroll, étapes qui s'allument
- **Icônes animées style Lottie** : loupe qui pulse, slash code qui cligne, plume qui se dessine, flèche circulaire
- **Parallaxe** : showreel et photo studio décalés au scroll
- **Lightbox** (`cs-lightbox`) : clic sur un projet pour l'ouvrir en plein écran (✕, ←/→, Échap)
- **Chat widget** (`cs-chat`) : bouton bas-gauche, panneau animé, typing dots, réponses automatiques FR/EN sur les services, tarifs, contact, implantation, démarrage
- **Favicon animé** (`tabattn`) : onglet caché → le favicon épelle NEOSTRATIS et le titre change (« 👋 Revenez chez NEOSTRATIS »)
- **Note marquee** : bandeau défilant inverse « Innover ✦ Connecter ✦ Avancer ✦ Beyond Ideas ✦ Into Impact »

- **Sphère 3D du hero** : reproduction canvas de la sphère de référence (géodésique
  wireframe + cœur lumineux contre-rotatif), aux couleurs NEOSTRATIS — aucun fichier
  vidéo, dessin procédural 60 fps, pause hors écran et si `prefers-reduced-motion`

- **Mode sombre** : bouton lune/soleil dans le header, suit `prefers-color-scheme`,
  choix mémorisé (`localStorage neo-theme`), appliqué dès le premier paint
  (script inline) ; le logo header bascule sur sa version claire en mode sombre.

Vérification fonctionnelle : suite de tests jsdom dans `tests/`
(58 assertions : split, FR/EN, chat, lightbox, thème, pièges à focus,
SEO, images responsive auto-hébergées…) — toutes vertes. Rejouer avec `cd tests && npm install && npm test`
(jsdom uniquement pour les tests, le site reste sans dépendance).

## Prêt à publier — technique (14/12)

- **SEO/social** : Open Graph + Twitter cards (image `assets/og.jpg` 1200×630),
  JSON-LD `Organization`, `robots.txt` ; URLs à passer en absolu et
  `sitemap.xml` à activer dès le domaine définitif
- **Accessibilité** : skip link « Aller au contenu », pièges à focus
  lightbox/chat avec retour du focus, `visibility:hidden` sur les panneaux
  fermés, repli `<noscript>` (logo) pour la sphère 3D sans JavaScript
- **Performance** : `loading="lazy"` partout où il faut, logos/icônes
  redimensionnés (~565 Ko au lieu de ~2 Mo, visuels projets exclus),
  `favicon.ico` multi-tailles ; originaux sauvegardés
  dans `~/neostratis-backup-assets-20261214/`. Les 5 dernières images
  externes (Vision + 4 services) sont auto-hébergées le 14/12 avec
  `srcset` responsive 3 variantes chacune (`assets/studio-team-*.jpg`,
  `assets/services/*.jpg`, 27–116 Ko/variante) : zéro hotlink Unsplash
  (photos toujours stock, à remplacer par des visuels NEOSTRATIS — voir
  `COMPTE-RENDU.md` P1)

## Hébergement — Netlify

Site 100 % statique hébergé sur **Netlify** (choisi le 14/12) : `netlify.toml`
à la racine déclare `publish = "."` et aucun build (`command = ""`). Une fois
le site créé sur Netlify et relié au dépôt GitHub, chaque push sur `main`
redéploie la production (HTTPS automatique). Le formulaire de contact reste
une démo tant qu'il n'est pas branché (Netlify Forms ou autre backend —
voir `COMPTE-RENDU.md` P0).

## À compléter plus tard

- **Projets** : visuels réels intégrés (Jokko Reserve, Jàppal Job, Kopar,
  identité NEOSTRATIS dans `assets/projects/`) — restent les URLs publiques
  des projets et d'éventuelles études de cas détaillées
- **Email** : `hello@neostratis.com` est un placeholder (2 endroits dans `index.html` + `EMAIL` dans `script.js`)
- **Réseaux sociaux** : LinkedIn et Instagram du footer sont branchés (16/12) ; reste l'URL TikTok
- **Showreel** : remplacer le slideshow photo par votre vidéo réelle dans `.sr-slides`
- **Formulaire** : démo — brancher sur votre boîte mail / CRM (fin de `script.js`)
- **Photos d'équipe** : section Vision
