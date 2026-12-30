# Design Document — Refonte UI AirFryer (Style ThermoKetoMaisPasQue)

Date : 2026-12-30  
Statut : Prêt pour validation  
Auteur : Arnaud B. (`© 2026 Arnaud B.` — Licence GNU GPL-3.0)

### Références sources locales (`ThermoKetoMaisPasQue`)
Le portage visuel et des 19 illustrations SVG s'appuie directement sur les fichiers locaux du projet frère `/Users/arnaud/Documents/Dev/TMX` :
- Tokens & thème Verrière Botanique : `/Users/arnaud/Documents/Dev/TMX/blazor/ThermoKeto.Web/wwwroot/css/theme-verriere.css`
- Coquille, header, catalogue et filtres : `/Users/arnaud/Documents/Dev/TMX/blazor/ThermoKeto.Web/Layout/MainLayout.razor`, `Pages/Home.razor`, `Components/FilterSidebar.razor`, `Components/RecipeCard.razor`, `Components/CookingModeDialog.razor`
- Illustrations SVG botaniques & résolveur : `/Users/arnaud/Documents/Dev/TMX/blazor/ThermoKeto.Web/Components/DishIllustration.razor` et `Services/DishIllustrationResolver.cs`
- Comportement PWA statique & mobile : `/Users/arnaud/Documents/Dev/TMX/index.html` et `/Users/arnaud/Documents/Dev/TMX/sw.js`

---

## 1. Intention & Pourquoi

L'application **AirFryer** (guide et minuteur pour Philips Steam Airfryer 5000 Mega, actuellement un fichier unique `airfryer.html` dépendant du CDN Tailwind avec un thème bleu iOS mono-colonne) doit adopter **exactement la même interface visuelle et ergonomique** que **ThermoKetoMaisPasQue** (système de design **Verrière Botanique**).

Objectif : offrir une expérience cohérente entre les deux applications culinaires sur macOS, iPhone (« Sur l'écran d'accueil »), iPad et Smart TV, tout en rendant AirFryer **100 % autonome et fonctionnelle hors-ligne** sur GitHub Pages.

---

## 2. Objectifs, Non-Objectifs et Anti-Objectifs

### Objectifs
- **Identité visuelle identique à ThermoKetoMaisPasQue (Verrière Botanique)** :
  - Mode clair : fond `#F8F5F1`, cartes `#FFFFFF`, surfaces groupées `#EFE9E3`, texte `#221A1F` / `#6E6068`, accent prune `#822F50` (survol `#6A2440`), vert cétogène `#4C7434`, bleu vapeur `#2F6F94`, ambre Airfry/minuteur `#BA7216`, rouge `#C5283D`.
  - Mode sombre (auto `prefers-color-scheme: dark` + bascule manuelle persistée) : fond `#131013`, cartes `#1E191E`, surfaces groupées `#2A232A`, texte `#F6EFF3` / `#B1A2AB`, accent `#D66C95`, vert `#83B85D`, bleu `#63ACD6`, ambre `#F0A948`, rouge `#FF5C72`.
  - Typographie système Apple (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", system-ui, sans-serif`), `font-variant-numeric: tabular-nums` sur tous les compteurs, durées et températures.
- **Architecture de mise en page inspirée de la PWA Blazor `ThermoKetoMaisPasQue`** :
  - Barre supérieure collante translucide (`backdrop-filter: blur(18px)`), panneau de filtres latéral escamotable (`Filtres`), pilules de filtres rapides avec compteurs en direct, grille catalogue multi-colonnes avec **19 illustrations botaniques SVG** sur bandeaux à dégradé sombre, fiche détail modale, éditeur de préréglages personnalisés, et barre d'onglets inférieure translucide sur mobile (`< 960 px`).
- **Parité fonctionnelle complète + continuité des données** :
  - Conserver intégralement les **55 préréglages** existants (noms, modes, températures, durées, eau, catégories, astuces, actions mi-cuisson).
  - Conserver et réutiliser les clés `localStorage` existantes : `psaf_favs`, `psaf_custom`, `psaf_care`, `airfryer_theme`.
  - Préserver les 4 fonctions clés : **Recettes** (avec recherche insensible aux accents, filtres, tri, bannières contextuelles Pâtisserie & Usages Malins, Favoris, création/édition/suppression de préréglages perso), **Modes** (assistant « Que cuisinez-vous ? » + 4 fiches de référence), **Minuteur** (anneau SVG, alerte mi-cuisson, Web Audio débloqué au premier tap, Screen Wake Lock, fonctionnement continu en arrière-plan lors du changement d'onglet), et **Entretien** (checklist persistée + accès rapide au cycle nettoyage vapeur).
- **PWA hors-ligne complète prête pour GitHub Pages, iPhone et Smart TV** :
  - Zéro dépendance externe (suppression complète du CDN Tailwind).
  - `index.html`, `manifest.webmanifest`, `sw.js` (stratégie Network-First, chemins relatifs), icônes PNG (`180×180`, `192×192`, `512×512`), `LICENSE` GNU GPL-3.0 verbatim.
  - Redirection légère dans `airfryer.html` vers `./index.html` afin de ne casser aucun favori existant.
  - Compatibilité Smart TV : JS vanilla ES2019 (sans `?.` ni `??`), `:focus-visible` visible au D-pad, bouton Plein écran (masqué en mode standalone iOS), point de rupture paysage grand écran (`@media (min-width: 820px) and (orientation: landscape)`).

### Non-Objectifs
- Pas de backend, pas d'authentification, pas de synchronisation Google Drive, pas d'IndexedDB.
- Pas d'import/upload de photos ni de pipeline OCR (les 19 illustrations SVG botaniques assurent le rendu visuel sans actifs lourds).
- Pas de chaîne de build (.NET/Blazor, npm, bundler) : fichiers statiques servis directement.
- Pas de réécriture culinaire des 55 recettes existantes.

### Anti-Objectifs
- Toute dépendance CDN (CSS, police, icône) qui dégraderait le rendu hors-ligne.
- Perte des favoris, préréglages personnalisés ou checklist déjà enregistrés dans `localStorage`.
- Syntaxe JS ES2020+ (`?.`, `??`) risquant d'empêcher l'exécution sur des navigateurs Smart TV anciens.
- Mentions « Tous droits réservés » incompatibles avec la licence GNU GPL-3.0.

---

## 3. Contraintes

- **Chemins relatifs** partout (`./index.html`, `./sw.js`, `css/styles.css`, `js/...`, `icons/...`) pour un déploiement transparent sur `https://ARB1204.github.io/AirFryer/`.
- **Licence & Copyright** : `© 2026 Arnaud B.` et `Licence GNU GPL-3.0` dans le pied de page, avec fichier `LICENSE` officiel verbatim à la racine du dépôt.
- **Vérification syntaxique** : tous les fichiers `.js` doivent passer `node --check`.
- **Sécurité XSS** : toutes les chaînes issues de `localStorage` (préréglages personnalisés saisis par l'utilisateur) doivent être échappées avant injection HTML ou insérées via `textContent`.

---

## 4. Approches envisagées

### Pile technique (choisie par l'utilisateur : Option 1)
- **Option 1 — PWA statique zéro dépendance (Retenue)** : HTML/CSS/JS ES2019 natifs, `manifest.webmanifest`, `sw.js` Network-First, icônes PNG. Démarrage instantané, 100 % hors-ligne, aucune étape de compilation, aligné avec les conventions personnelles PWA/GitHub Pages.
- **Option 2 — .NET 11 Blazor WebAssembly + Radzen (Écartée)** : reproduirait l'architecture de `TMX/blazor/`, mais ajoute un poids de téléchargement et une chaîne de build inutiles pour 55 préréglages statiques stockés dans `localStorage`.

### Structure de l'interface (choisie par l'utilisateur : Approche A)
- **Approche A — Coquille `ThermoKetoMaisPasQue` Blazor + barre d'onglets mobile (Retenue)** : barre supérieure translucide unique (`AirFryer`, navigation de vues sur grand écran, thème, plein écran), panneau de filtres latéral escamotable (`Filtres`), pilules de filtres rapides avec compteurs en direct, grille de cartes avec bandeaux SVG botaniques, fiche détail et éditeur en modales, et barre d'onglets inférieure translucide sous `960 px`. Offre une continuité visuelle immédiate avec la version actuelle de ThermoKetoMaisPasQue.
- **Approche B — Barre latérale fixe inspirée de l'ancien `TMX/index.html` (Écartée)** : panneau gauche de 288 px toujours ouvert sur desktop regroupant navigation et filtres ; plus simple, mais moins fidèle à l'ergonomie actuelle de ThermoKetoMaisPasQue.

---

## 5. Architecture & Spécification détaillée

### 5.1 Organisation des fichiers

```text
AirFryer/
├── index.html                  # Point d'entrée principal de la PWA
├── airfryer.html               # Page de redirection légère vers ./index.html
├── manifest.webmanifest        # Manifeste PWA (chemins relatifs, thème #822F50)
├── sw.js                       # Service Worker Network-First (CACHE_NAME = 'airfryer-pwa-v1')
├── LICENSE                     # Texte officiel GNU GPL v3.0
├── css/
│   └── styles.css              # Design system Verrière Botanique complet (clair/sombre/mobile/TV)
├── js/
│   ├── presets.js              # 55 préréglages, catégories, fiches Modes, assistant, checklist Entretien
│   ├── illustrations.js        # 19 illustrations SVG botaniques + dégradés + résolveur de mots-clés FR
│   └── app.js                  # État, filtres/tri, vues, modales, minuteur + Wake Lock + Web Audio, SW
└── icons/
    ├── apple-touch-icon.png    # 180×180 PNG (icône AirFryer dégradé prune Verrière Botanique)
    ├── icon-192.png            # 192×192 PNG
    └── icon-512.png            # 512×512 PNG
```

### 5.2 Navigation & Coquille applicative

- **Barre supérieure collante (`.tk-header`)** :
  - Gauche : icône AirFryer (dégradé `#5C1F38` → `#94385D`) + titre **AirFryer** (clic = retour vue `Recettes`).
  - Centre/Droite (desktop `>= 960 px`) : navigation par vues (`Recettes`, `Modes`, `Minuteur`, `Entretien`). Lorsque le minuteur tourne en arrière-plan, le bouton `Minuteur` affiche le temps restant en direct (`MM:SS`) dans une pastille accentuée.
  - Actions à droite (toutes tailles) : bouton **Thème** (icône lune/soleil, cycles clair ↔ sombre, sauvegardé dans `airfryer_theme`), bouton **Plein écran** (masqué automatiquement en mode standalone iOS ou si l'API Fullscreen est indisponible).
- **Barre d'onglets mobile (`< 960 px`, `.mobile-tabbar`)** :
  - Fixe en bas, fond translucide, `padding-bottom: calc(6px + env(safe-area-inset-bottom))`, 4 onglets : `Recettes`, `Modes`, `Minuteur` (avec badge live quand actif), `Entretien`.
- **Pied de page (`.tk-footer`)** :
  - `© 2026 Arnaud B. — AirFryer — 100 % local & hors-ligne — Licence GNU GPL-3.0`

### 5.3 Vue 1 : Recettes (Catalogue)

- **Disposition `.tk-home-layout`** :
  - Sur desktop (`>= 960 px`) : grille `270px 1fr` lorsque le panneau de filtres est ouvert (ouvert par défaut), `1fr` lorsqu'il est masqué.
  - Sur mobile (`< 960 px`) : panneau fermé par défaut ; son ouverture affiche le panneau au-dessus de la grille en 1 colonne.
- **Panneau latéral de filtres (`FilterSidebar`) — Source unique de vérité (zéro contradiction)** :
  Les filtres sont organisés en 3 groupes distincts et complémentaires (chaque contrôle du panneau latéral et des pilules rapides partage le même état) :
  1. **Collections / Catégories** (sélection unique `.tk-cat-btn` avec compteur) :
     - `Toutes les recettes` (défaut)
     - `Gâteaux`
     - `Recettes`
     - `Usages Malins`
     - `Réchauffage & Soin`
  2. **Modes de cuisson** (interrupteurs `.switch` multi-sélection inclusifs — OU logique entre modes cochés ; si aucun coché, tous les modes sont affichés) :
     - `Steam + Airfry`
     - `Vapeur`
     - `Airfry`
  3. **Filtres rapides** (interrupteurs `.switch` en ET logique avec Collection, Modes, Durée max et Recherche) :
     - `Low-Carb / Keto`
     - `Favoris`
  - **Durée maximale** (`<select>`) : `Toutes les durées`, `≤ 10 min`, `≤ 20 min`, `≤ 30 min`.
  - **Trier par** (`<select>`) : `Nom (A → Z)` (défaut), `Durée (croissante)`, `Température (croissante)`.
  - **Compteur de filtres actifs** : somme des filtres actifs (`collection !== null ? 1 : 0` + nombre de modes sélectionnés + `ketoOnly ? 1 : 0` + `favoritesOnly ? 1 : 0` + `maxTime !== 'all' ? 1 : 0`).
  - Bouton `Réinitialiser les filtres` affiché dès qu'au moins un filtre ou une recherche est actif.
  - *Exemples de combinaisons naturelles* : `Gâteaux` + `Low-Carb / Keto` (gâteaux keto), `Usages Malins` + `Vapeur` (étuve, bain-marie, stérilisation), `Steam + Airfry` + `Favoris`.
- **Barre d'outils du catalogue** :
  - Bouton `Filtres` (icône réglage + badge du nombre de filtres actifs si > 0).
  - Champ de recherche instantanée avec bouton d'effacement `×` (normalisation NFD sans accents, recherche sur nom, mode, catégories, astuce, action mi-cuisson).
  - Compteur `X / Y recettes` et bouton primaire `+ Nouveau` (ouvre la modale d'ajout de préréglage).
- **Pilules de filtres rapides horizontales (`.tk-quick-pills`)** :
  - `Low-Carb / Keto`, `Steam + Airfry`, `Vapeur`, `Airfry`, `Favoris`, chacune avec son compteur, directement synchronisées avec les interrupteurs du panneau latéral, plus une pilule `✕ Réinitialiser` si des filtres sont actifs.
- **Bannières contextuelles** :
  - Si la collection `Gâteaux` est sélectionnée : encart Verrière Botanique **Astuces Pâtisserie** (moule silicone/Pyrex/métal, -20 °C vs four classique, papier alu à mi-cuisson).
  - Si la collection `Usages Malins` est sélectionnée : encart **Usages Malins & Gains de temps** (étuve, bain-marie, déshydrateur, stérilisateur).
- **Cartes recettes (`.tk-recipe-card`)** :
  - Grille `repeat(auto-fill, minmax(265px, 1fr))` (`minmax(285px, 1fr)` en paysage Smart TV).
  - **Bandeau supérieur (`150 px`)** : dégradé sombre chaleureux spécifique au plat + illustration SVG botanique centrée (portage des 19 illustrations de `ThermoKetoMaisPasQue`), badge mode en haut à gauche (`Steam + Airfry` prune, `Vapeur` bleu, `Airfry` ambre), bouton favori en haut à droite (étoile dorée `--tk-amber` active / contour inactif, `stopPropagation`).
  - **Corps** : titre, badges (`Keto` vert si catégorie `Low-Carb / Keto`, badge `Perso` si préréglage personnalisé, catégorie principale), ligne de métadonnées en pied de carte (`🌡 190°C`, `⏱ 12 min`, `💧 150 ml`).

### 5.4 Modale Détail d'une recette

- Ouverture au clic sur une carte (plein écran sur `< 960 px`, feuille centrée `max-width: 780 px` sur desktop, fermeture par `← Retour`, clic sur l'arrière-plan ou touche `Escape`).
- **Barre supérieure modale** : `← Retour`, titre, bouton Favori, boutons `Modifier` et `Supprimer` (affichés uniquement pour les préréglages personnalisés), bouton primaire `Minuteur`.
- **Contenu** :
  - Grand bandeau SVG botanique (`210 px`, `180 px` sur mobile) + titre + badges (mode, Keto, catégories, Perso).
  - Grille 3 cartes métriques : **Température** (`°C`), **Durée** (`min`), **Eau** (`Sans eau` / `100 ml` / `150 ml` / `Réservoir 1/2` / `Réservoir plein`).
  - Encart **Astuce pro** (accentué) et encart **Action mi-cuisson**.
  - Bouton d'action principal pleine largeur : **Lancer dans le Minuteur** — charge la durée, le nom, le sous-titre (`Mode • Temp°C`), et l'instruction de mi-cuisson dans le minuteur (prêt à démarrer sans décompter avant que les aliments soient dans le tiroir), ferme la modale et ouvre la vue `Minuteur`.

### 5.5 Modale Création / Édition de préréglage personnalisé

- Accessible via `+ Nouveau` dans le catalogue ou `Modifier` depuis la fiche détail d'un préréglage personnalisé.
- Champs :
  - Nom du plat (obligatoire)
  - Mode (`Steam + Airfry`, `Vapeur`, `Airfry`)
  - Catégorie principale (liste des 8 catégories)
  - Case à cocher `Low-Carb / Keto`
  - Température (`35–200 °C`, défaut `180`)
  - Durée (`1–90 min`, défaut `15`)
  - Eau (`Sans eau`, `100 ml`, `150 ml`, `Réservoir 1/2`, `Réservoir plein`)
  - Astuce pro (optionnel)
  - Action mi-cuisson (optionnel, défaut `Vérifier à mi-cuisson`)
- Sauvegarde dans `psaf_custom` (tableau JSON compatible avec les anciens préréglages déjà enregistrés). Suppression avec confirmation modale dédiée (pas de `window.confirm`).

### 5.6 Vue 2 : Modes (Guide interactif)

- **Assistant « Que cuisinez-vous ? »** : panneau `.panel-box` contenant les 6 boutons thématiques (`Viande / Poisson juteux`, `Légumes / Riz vapeur`, `Frites / Croustillant`, `Gâteau / Dessert`, `Étuve / Bain-marie`, `Réchauffer / Nettoyer`).
- Clic sur un besoin : affiche la recommandation détaillée (mode, plage de température, conseil) + bouton rapide **Voir les recettes associées** qui applique le filtre correspondant et bascule vers `Recettes`.
- **4 fiches de référence des modes** en grille 2 colonnes sur desktop (1 colonne sur mobile) avec bordure gauche sémantique : `Steam + Airfry (Combo)`, `Vapeur seule (Steam)`, `Airfry seul`, `Pâtisserie / Gâteaux`.

### 5.7 Vue 3 : Minuteur

- **Disposition** : carte centrale sur mobile/desktop, passage en **2 colonnes équilibrées** sur grand écran paysage Smart TV (`>= 820 px` landscape : anneau + temps à gauche, contrôles + raccourcis + rappel mi-cuisson à droite).
- **Anneau de progression SVG** (`r="96"`, circonférence `603.19`, piste `--tk-grouped`, progression `--tk-accent`), affichage `MM:SS` en `tabular-nums`, badge d'alerte mi-cuisson ambre (`Mi-cuisson : <shake>`) déclenché automatiquement à la moitié du temps pour les cuissons `>= 2 min`.
- **Précision du décompte** : basé sur l'horodatage `Date.now()` (évite toute dérive si Safari met en pause `setInterval` en arrière-plan).
- **Contrôles** : `Démarrer` / `Pause` / `Reprendre`, `+1 min`, `Réinitialiser`, et 6 raccourcis (`4`, `8`, `12`, `15`, `20`, `30 min`).
- **Audio & Écran** :
  - Déblocage Web Audio API (`AudioContext.resume()` + buffer silencieux) dès le premier tap utilisateur ; carillon doux 2 notes à mi-cuisson et 3 notes en fin de cuisson.
  - Screen Wake Lock (`navigator.wakeLock.request('screen')`) avec interrupteur « Garder l'écran allumé » (activé par défaut au démarrage du minuteur) et ré-acquisition automatique sur `visibilitychange`.
- **Continuité inter-vues** : si l'utilisateur retourne consulter une recette pendant que le minuteur tourne, le compte à rebours continue et son temps restant s'affiche sur l'onglet `Minuteur`.

### 5.8 Vue 4 : Entretien

- **Checklist d'entretien** (4 étapes d'origine persistées dans `psaf_care`) avec indicateur de progression (`X / 4 effectuées`) et bouton `Réinitialiser`.
- **Raccourci Nettoyage vapeur** : carte dédiée permettant de charger directement le programme `Nettoyage vapeur cuve (Vapeur • 100°C • 15 min)` dans le Minuteur.
- **Résumé Favoris & Préréglages perso** : compteurs rapides et liens vers les vues filtrées correspondantes (`Voir mes favoris`, `Ajouter un préréglage`).

### 5.9 Illustrations SVG botaniques (`js/illustrations.js`)

- Portage intégral des 19 illustrations SVG et de leurs dégradés sombres chaleureux depuis `ThermoKetoMaisPasQue` (`DishIllustration.razor` & `DishIllustrationResolver.cs`) : `plat`, `soupe`, `poisson`, `crevettes`, `viande`, `porc`, `volaille`, `oeufs`, `legumes`, `salade`, `fromage`, `burger`, `pizza`, `cake`, `chocolat`, `millefeuille`, `pain`, `beurre`, `boisson`.
- Résolveur de mots-clés enrichi pour couvrir proprement tous les 55 préréglages AirFryer (y compris frites/pommes de terre/patates douces → `legumes`, dim sum/nems/riz → `plat`, viennoiseries/étuve pâte → `pain`, pommes rôties/clafoutis/muffins → `cake`, crème caramel/cheesecake → `millefeuille`, chocolat fondu/fondant → `chocolat`, bocaux/nettoyage vapeur/décongélation → illustration dédiée ou `plat` avec accent vapeur, laissé au constructeur pour ajouter 1 ou 2 icônes utilitaires harmonisées si utile).

---

## 6. Ce qui est laissé au constructeur

- Génération des 3 fichiers PNG d'icônes (`icons/apple-touch-icon.png`, `icons/icon-192.png`, `icons/icon-512.png`) dans la palette prune Verrière Botanique (`#5C1F38` → `#94385D`) avec pictogramme AirFryer blanc/crème épuré.
- Détails fins d'espacement, d'animations de transition et d'icônes SVG inline d'interface (loupe, réglages, étoile, minuteur, entretien, soleil/lune, plein écran).
- Choix d'ajouter ou non 1–2 illustrations botaniques/utilitaires supplémentaires (ex. vapeur/entretien) dans `js/illustrations.js` tant que le style reste 100 % cohérent avec les 19 illustrations de ThermoKetoMaisPasQue.
- Gestion des raccourcis clavier Smart TV / desktop (`Escape` pour fermer les modales, `MediaPlayPause` pour le minuteur).
