# NEOSTRATIS — Compte rendu : travaux restants avant mise en ligne

*Audit du projet au 13 décembre 2026 — basé sur l'inspection du code actuel
(`index.html`, `styles.css`, `script.js`, `assets/`), pas sur des suppositions.*

---

## 1. Où on en est (déjà fait)

- Site one-page FR/EN complet : hero (sphère 3D canvas verte), marquee philosophie,
  4 projets en cartes sticky, compteurs odomètre, vision + carrousel, services en
  accordéon (4 domaines), méthode, FAQ, formulaire de contact, footer.
- Système de marque officiel appliqué : tokens CSS (`--neo-green` `#00E51A`,
  `--neo-black` `#071014`, etc.), logo officiel détouré (header/footer/favicon),
  Montserrat + Inter.
- Animations type Cosmos : Lenis, SplitText, fade-in 3D, navbar masquée au scroll,
  scrollspy, tilt 3D des cartes, timeline scrubée, icônes animées, parallaxe,
  lightbox, chat widget, favicon animé, compteurs, marquees.
- Sélecteur de langue FR/EN persistant, entièrement traduit (textes, placeholders,
  aria, titres de sections splittées, chat).
- 58 assertions fonctionnelles jsdom vertes, versionnées dans `tests/`
  (`cd tests && npm install && npm test`) — voir §4.

**Le site est une maquette avancée, pas encore un site publiable** : les contenus
réels et le back-end manquent, comme détaillé ci-dessous.

---

## 2. P0 — Bloquant avant mise en ligne

### Contenus réels à fournir/intégrer
- [ ] **Projets** : visuels réels intégrés le 14/12 (Jokko Reserve, Jàppal Job,
  Kopar + logo NEOSTRATIS, optimisés dans `assets/projects/`) — reste à valider :
  noms/descriptions affichés, liens publics des projets (URLs visibles sur les
  visuels : jokko-reserve.site, jappal-job.vercel.app…), et rédaction d'études
  de cas complètes si une page par projet est créée. C'est le contenu n°1 d'un
  site de studio.
- [ ] **Coordonnées réelles** : `hello@neostratis.com` est un placeholder
  (index.html ×2, script.js, réponses du chat). Fournir : vrai email pro,
  téléphone/WhatsApp, adresse précise au Sénégal, ville/pays affichés.
- [x] **Réseaux sociaux** (16/12) : LinkedIn
  (`linkedin.com/in/neostratis-tech-33190b456`), Instagram
  (`instagram.com/neostratis`) et TikTok (`tiktok.com/@neostratis`)
  intégrés (nouvel onglet, `noopener noreferrer`) ; Behance et X/Twitter
  (liens morts) retirés.
- [ ] **Bouton « Réserver un appel »** : il défile vers le formulaire, il n'y a
  aucune vraie réservation. Brancher un outil (Calendly, Google Calendar…) ou
  renommer le bouton.

### Formulaire et chat fonctionnels
- [ ] **Back-end du formulaire** : actuellement démo (message « ceci est un
  formulaire de démonstration »). Choisir et brancher : Formspree / Netlify Forms /
  endpoint custom + notifications email + CRM éventuel.
- [ ] **Anti-spam** : honeypot ou CAPTCHA/Turnstile avant exposition publique.
- [ ] **Chat widget** : réponses fixes par mots-clés (pas un vrai support).
  Décider : l'assumer comme FAQ automatique (le signaler aux visiteurs),
  le brancher sur WhatsApp Business / un service de chat, ou sur un backend IA.
  Tester la couverture des questions FR/EN fréquentes.

### Base légale et publication
- [ ] **Mentions légales** (raison sociale, RCCM, adresse, directeur de publication)
  et **politique de confidentialité** (formulaire + chat collectent des données).
- [ ] **Hébergement + domaine + HTTPS** : choisir l'hébergeur, le nom de domaine,
  configurer les emails pro (MX/SPF/DKIM si envoi depuis le domaine).
- [ ] **Bandeau cookies** si un outil de mesure/audience est ajouté (visiteurs UE).

---

## 3. P1 — Confiance et conversion (fortement recommandé)

- [ ] **Preuve sociale** : témoignages clients réels (noms, entreprises, photos),
  logos clients, notes vérifiées éventuelles. Aujourd'hui le carrousel présente
  mission/vision/philosophie — aucun avis client.
- [ ] **Page/section « À propos » étoffée** : histoire de NEOSTRATIS (année de
  création, ville), fondateurs et équipe (noms, rôles, photos réelles — la photo
  actuelle est une stock Unsplash), valeurs détaillées, partenaires.
- [ ] **Offres claires** : tarifs ou fourchettes, délais types, livrables par
  domaine — ou décision explicite de ne communiquer que sur devis (à formuler).
  La FAQ actuelle donne des repères génériques à valider par l'équipe.
- [ ] **Pages services détaillées** (recommandé si SEO visé) : aujourd'hui les
  services sont des ancres accordéon en une page. Cosmos a une page par service.
  Décider : rester en one-page ou passer en multipages.
- [ ] **Contenus visuels réels** : les 13 images du site sont auto-hébergées
  (14/12) mais restent des photos stock (services, photo d'équipe) ou des
  visuels promotionnels des projets — les remplacer par des visuels
  NEOSTRATIS (réalisations, bureaux, production photo/vidéo) — cohérence,
  droits.
- [ ] **Coordonnées cliquables partout** : `tel:`/`wa.me` en plus de l'email
  (usage WhatsApp très répandu au Sénégal), carte/adresse si bureau ouvert au public.

---

## 4. P2 — Technique, performance, accessibilité, SEO

### Performance et dépendances
- [x] **Images** : projets auto-hébergés et optimisés dans `assets/projects/`
  (14/12) ; `loading="lazy" decoding="async"` sur les 13 images du site
  (14/12) ; les 5 dernières images externes (section Vision + 4 services)
  auto-hébergées le 14/12 dans `assets/studio-team-*.jpg` et
  `assets/services/*.jpg`, en 3 variantes responsive chacune (640/900/1200
  et 640/1024/1400, `srcset` + `sizes`, 27–116 Ko par variante) — plus aucun
  hotlink Unsplash. Ce sont toujours des photos stock : les remplacer par
  des visuels NEOSTRATIS reste en P1 (§3).
- [x] **Logos surdimensionnés** (14/12) : logos redimensionnés/compressés
  (`logo-mark*.png` 885→512 px, `logo-full-light.png` 1621→1024 px) :
  logos + icônes passés de ~2 Mo à ~565 Ko (visuels projets exclus).
  `logo-full.png` (inutilisé) déplacé
  hors repo dans `~/neostratis-backup-assets-20261214/` avec les originaux.
- [ ] **Dépendances externes** : Google Fonts + Lenis via jsDelivr. Acceptable,
  mais l'auto-hébergement des polices est préférable (vie privée, offline,
  pas de dépendance tierce). Lenis a déjà un repli propre si le CDN tombe.
- [ ] **Objectif Lighthouse** à fixer (ex. ≥90 perf/a11y/SEO) et à mesurer
  après optimisation des images.

### Accessibilité et robustesse
- [x] **Lien « aller au contenu »** (skip link) : ajouté le 14/12 (visible au
  focus clavier, traduit FR/EN, cible `#top` focusable).
- [x] **Pièges à focus** (14/12) : Tab/Shift+Tab bouclent dans la lightbox et
  le chat ; le focus est rendu à l'élément déclencheur à la fermeture
  (Échap inclus). Correctif associé : `visibility:hidden` sur chat/lightbox
  fermés (ils restaient focusables au clavier malgré l'opacité 0).
- [x] **Sans JavaScript** (14/12) : repli `<noscript>` — le logo NEOSTRATIS
  remplit le panneau du showreel, canvas et bouton pause masqués.
- [ ] **Contrastes à revérifier** sur cas réels (vert texte sur blanc déjà
  corrigé via `--neo-green-text` ; valider l'ensemble au clavier complet).
- [x] **Responsive revu** (15/12, retours utilisateurs) : header réparé
  (logo tronqué, bouton menu hors écran ≤430px, nav sur le logo à 1024px —
  désormais nav masquée ≤1080px, logo-word masqué ≤430px), showreel forcé
  à 400px supprimé, accordéons dé-clipés, menu mobile scrollable, affiches
  projets en `contain` ≤880px, typo mobile, zones tactiles. Vérifié en
  navigateur piloté (Firefox) à 320/360/390/430/560/640/768/880/1024/1080/
  1280/1440px : aucun débordement, burger dans l'écran partout.
- [ ] **Tests navigateurs/appareils réels** : Chrome (headless, captures
  hero/projets vérifiées le 14/12) et Firefox (headless, responsive 15/12)
  OK ; restent Safari iOS et mobile/tablette réels (+ jsdom 58 assertions
  dans `tests/`).
  Points sensibles : cartes sticky, Lenis tactile, panneau chat mobile,
  `offset-path` du halo de bouton (non supporté partout, repli invisible OK).

### SEO et mesure
- [x] **Open Graph / Twitter cards** (14/12) : titres, descriptions et image
  de partage 1200×630 (`assets/og.jpg`, logo officiel sur fond `--neo-black`).
  URLs encore relatives → les passer en absolu dès le domaine définitif.
- [x] **Données structurées schema.org** (14/12) : JSON-LD `Organization`
  (nom, slogan, logo, zones desservies, domaines d'activité ; aucun contact
  fictif publié).
- [ ] **`hreflang`** FR/EN : le switch est en JS sur une seule URL — pour le SEO
  bilingue, prévoir soit des URLs par langue, soit au minimum les balises hreflang.
- [x] **`robots.txt`** créé le 14/12 (`Allow: /`) ; `sitemap.xml` en attente du
  domaine définitif (ligne commentée dans robots.txt). Erreur 404 : seulement
  si passage en multipages.
- [ ] **Analytique** (Plausible/GA) + Search Console : aucun outil intégré.
- [x] **Favicon** : `favicon.ico` multi-tailles (16–64 px) ajouté le 14/12 en
  complément du PNG existant.

### Code et maintenance
- [x] **Versionning** : `git init` le 14/12 (+ `.gitignore`, durci avant
  publication : `.env*`, `*.pem/*.key`, `id_rsa*`… ignorés) ; premier commit
  et push le 14/12 sur le dépôt **public** GitHub
  `sokuna23-beep/neostratis` (branche `main`), après audit secrets
  (aucune clé/token dans les 35 fichiers versionnés).
- [x] **Tests dans le projet** (14/12) : suite jsdom déplacée dans `tests/`
  (58 assertions, dont P2) — `cd tests && npm install && npm test`.
- [x] **Nettoyage** (14/12) : `assets/logo-full.png` inutilisé déplacé hors
  repo (sauvegarde `~/neostratis-backup-assets-20261214/`) ; originaux des
  logos redimensionnés conservés au même endroit.
- [ ] **Nom de domaine des emails** dans le code : la constante `EMAIL` de
  `script.js` et les 2 occurrences HTML + les réponses du chat sont à synchroniser
  depuis une seule source quand l'email réel sera connu.

---

## 5. P3 — Évolutions optionnelles (après lancement)

- [ ] **Blog / actualités** (Cosmos en a un) : utile SEO et preuve d'expertise,
  mais exige une discipline de publication — décider avant de promettre.
- [ ] **Multipage** (pages services, études de cas, à propos) si le one-page
  devient trop dense ; prévoir alors la navigation et les URLs dès le départ.
- [ ] **Prise de rendez-vous intégrée** (calendrier, rappels email/SMS).
- [ ] **Newsletter** (collecte consentie, double opt-in) + lead magnets éventuels.
- [ ] **3ᵉ langue** (wolof/arabe) : le moteur i18n le permet (dictionnaire + bouton),
  mais le contenu doit être relu par des natifs — les traductions FR/EN actuelles
  méritent aussi une relecture humaine avant publication.
- [x] **Mode sombre** : intégré — bouton lune/soleil dans le header, suit
  `prefers-color-scheme`, choix mémorisé (`neo-theme`), logo clair sur fond sombre.
- [ ] **Animations Lottie réelles** pour les icônes (aujourd'hui recréées en
  CSS/SVG) si une identité motion est commandée.

---

## 6. Décisions à prendre par NEOSTRATIS

1. Liste réelle des projets à publier (noms, clients, autorisations, visuels) ?
2. Email pro, téléphone/WhatsApp, adresse exacte au Sénégal ?
3. URLs des réseaux sociaux officiels ?
4. Le bouton « Réserver un appel » ouvre quoi : calendrier, WhatsApp, formulaire ?
5. Le chat reste un FAQ automatique assumé, ou devient un vrai canal humain/IA ?
6. Tarifs publics ou devis uniquement ? Délais et process à afficher ?
7. Qui sont les fondateurs/équipe à présenter (noms, photos, bios) ?
8. One-page ou multipages ? Blog oui/non ?
9. Nom de domaine + hébergeur visés ?
10. Langues finales du site : FR/EN suffit-il, ou wolof/arabe aussi ?

---

## 7. Checklist « prêt à publier »

- [ ] Contenus réels intégrés (projets, équipe, coordonnées, réseaux)
- [ ] Formulaire branché et testé de bout en bout (+ anti-spam, notifications)
- [ ] Chat : statut clair (FAQ auto ou canal réel branché)
- [ ] Mentions légales + confidentialité publiées
- [ ] Domaine + HTTPS + emails pro fonctionnels
- [x] Images auto-hébergées/optimisées, logo nettoyé, `loading=lazy`
  → lazy + logos + 5 images Vision/services en `srcset` OK (14/12) ;
  photos encore stock (P1)
- [ ] OG/Twitter/shéma/robots/sitemap en place, analytique installée
  → OG/Twitter/schema/robots OK (14/12) ; sitemap + analytique en attente
- [x] Skip link, pièges à focus, repli sans JS (14/12) — contrastes restants
- [ ] Tests Chrome/Safari/Firefox + mobile réel, Lighthouse ≥ cible
  → Chrome/Firefox headless OK (14/12) ; Safari/mobile/Lighthouse restants
- [x] Git initialisé, tests versionnés, README à jour, dépôt GitHub public
  publié (14/12)
- [ ] Relecture humaine FR et EN par des natifs

---

*Ce document est vivant : cochez les cases au fur et à mesure. Les sections
§2–§3 dépendent d'informations que seule NEOSTRATIS peut fournir ; la partie
technique (§4) peut avancer indépendamment.*
