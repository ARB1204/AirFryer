// Copyright (c) 2026 Arnaud B. — Licence GNU GPL-3.0
(function (root) {
  'use strict';

  var AIRFRYER_PRESETS = [
    // 1-14 : Bases
    { id: 'saumon-croustillant', name: 'Saumon croustillant', emoji: '🐟', mode: 'Steam + Airfry', temp: 190, time: 12, water: '150 ml', category: ['Steam + Airfry', 'Low-Carb / Keto'], tip: 'Peau vers le bas les 2 premières minutes ou légère couche d’huile pour une peau ultra-craquante et un cœur fondant.', shake: 'Inutile de retourner' },
    { id: 'poulet-roti-entier', name: 'Poulet rôti entier', emoji: '🍗', mode: 'Steam + Airfry', temp: 180, time: 45, water: 'Réservoir plein', category: ['Steam + Airfry', 'Low-Carb / Keto'], tip: 'La vapeur garde les blancs juteux. Terminez les 5 dernières minutes sans vapeur si vous aimez la peau très dorée.', shake: 'Retourner à 25 min' },
    { id: 'pain-maison-croustillant', name: 'Pain maison croustillant', emoji: '🍞', mode: 'Steam + Airfry', temp: 180, time: 25, water: '150 ml', category: ['Steam + Airfry'], tip: 'La vapeur initiale permet une belle levée au four et une croûte digne d’une boulangerie.', shake: 'Inutile de retourner' },
    { id: 'legumes-rotis-fondants', name: 'Légumes rôtis fondants', emoji: '🥕', mode: 'Steam + Airfry', temp: 190, time: 15, water: '150 ml', category: ['Steam + Airfry'], tip: 'Courgettes, carottes, poivrons : fondants dedans et caramélisés dehors avec une cuillère d’huile d’olive.', shake: 'Secouer à 8 min' },
    { id: 'brocoli-vapeur-parfait', name: 'Brocoli vapeur parfait', emoji: '🥦', mode: 'Vapeur', temp: 100, time: 8, water: 'Réservoir 1/2', category: ['Vapeur', 'Low-Carb / Keto'], tip: 'Reste vert vif et légèrement croquant. Assaisonnez d’un filet d’huile d’olive et citron après cuisson.', shake: 'Inutile de retourner' },
    { id: 'riz-blanc-vapeur', name: 'Riz blanc vapeur', emoji: '🍚', mode: 'Vapeur', temp: 100, time: 25, water: 'Réservoir plein', category: ['Vapeur'], tip: 'Rincez le riz, mettez 1 volume de riz pour 1,5 volume d’eau dans un plat Pyrex résistant à la chaleur.', shake: 'Égrener à la fourchette' },
    { id: 'dim-sum-raviolis-vapeur', name: 'Dim Sum & Raviolis vapeur', emoji: '🥟', mode: 'Vapeur', temp: 100, time: 10, water: 'Réservoir 1/2', category: ['Vapeur'], tip: 'Tapissez la grille d’une feuille de papier cuisson perforée pour éviter que la pâte ne colle.', shake: 'Inutile de retourner' },
    { id: 'filet-cabillaud-vapeur', name: 'Filet de cabillaud vapeur', emoji: '🐠', mode: 'Vapeur', temp: 100, time: 12, water: 'Réservoir 1/2', category: ['Vapeur', 'Low-Carb / Keto'], tip: 'Cuisson ultra-douce avec herbes, rondelle de citron et filet d’huile d’olive. Ne sèche jamais.', shake: 'Inutile de retourner' },
    { id: 'frites-classiques-croustillantes', name: 'Frites classiques croustillantes', emoji: '🍟', mode: 'Airfry', temp: 190, time: 18, water: 'Sans eau', category: ['Airfry'], tip: 'Trempez les frites maison 20 min dans l’eau froide puis séchez-les bien avant de les huiler légèrement.', shake: 'Secouer à 9 min' },
    { id: 'ailes-poulet-epicees', name: 'Ailes de poulet épicées', emoji: '🌶️', mode: 'Airfry', temp: 200, time: 18, water: 'Sans eau', category: ['Airfry', 'Low-Carb / Keto'], tip: 'Paprika fumé, ail en poudre et pincée de levure chimique pour une peau ultra-croustillante.', shake: 'Secouer à 9 min' },
    { id: 'frites-celeri-rave', name: 'Frites de céleri-rave', emoji: '🥬', mode: 'Airfry', temp: 190, time: 20, water: 'Sans eau', category: ['Low-Carb / Keto', 'Airfry'], tip: 'Excellente alternative keto aux frites classiques. Espacez bien les bâtonnets dans le panier.', shake: 'Secouer à 10 min' },
    { id: 'puree-chou-fleur-brocoli', name: 'Purée de chou-fleur & brocoli', emoji: '🥣', mode: 'Vapeur', temp: 100, time: 12, water: 'Réservoir 1/2', category: ['Low-Carb / Keto', 'Vapeur'], tip: 'Mixez encore chaud avec beurre, crème épaisse, sel et noix de muscade pour une texture soyeuse.', shake: 'Inutile de retourner' },
    { id: 'rechauffer-pizza-gratin', name: 'Réchauffer pizza / gratin', emoji: '🍕', mode: 'Steam + Airfry', temp: 160, time: 4, water: '100 ml', category: ['Réchauffage & Soin', 'Steam + Airfry'], tip: 'La vapeur empêche le fromage de durcir et l’air chaud rend la pâte de nouveau croustillante.', shake: 'Inutile de retourner' },
    { id: 'nettoyage-vapeur-cuve', name: 'Nettoyage vapeur cuve', emoji: '🧽', mode: 'Vapeur', temp: 100, time: 15, water: 'Réservoir 1/2', category: ['Réchauffage & Soin', 'Vapeur'], tip: 'Décolle les graisses incrustées sans produit chimique. Laissez tiédir puis essuyez avec une éponge douce.', shake: 'Essuyer après refroidissement' },

    // 15-19 : Gâteaux & Desserts
    { id: 'cake-gateau-yaourt', name: 'Cake / Gâteau au yaourt', emoji: '🍰', mode: 'Steam + Airfry', temp: 160, time: 30, water: '150 ml', category: ['Gâteaux', 'Steam + Airfry'], tip: 'Utilisez un moule silicone ou métal adapté. Piquez le centre avec la lame d’un couteau pour vérifier la cuisson.', shake: 'Couvrir d’alu si le dessus dore trop vite' },
    { id: 'gateau-keto-amande', name: 'Gâteau Keto à la poudre d’amande', emoji: '🥧', mode: 'Steam + Airfry', temp: 155, time: 28, water: '150 ml', category: ['Gâteaux', 'Low-Carb / Keto', 'Steam + Airfry'], tip: 'La vapeur est magique pour les farines d’amande et coco qui ont tendance à sécher au four classique.', shake: 'Vérifier à 22 min' },
    { id: 'muffins-cupcakes', name: 'Muffins & Cupcakes', emoji: '🧁', mode: 'Airfry', temp: 160, time: 14, water: 'Sans eau', category: ['Gâteaux', 'Airfry'], tip: 'Directement dans des caissettes en silicone. Ne remplissez qu’aux 2/3 pour une jolie bosse.', shake: 'Inutile de retourner' },
    { id: 'fondant-chocolat', name: 'Fondant au chocolat', emoji: '🍫', mode: 'Airfry', temp: 160, time: 11, water: 'Sans eau', category: ['Gâteaux', 'Airfry'], tip: '10 à 12 min pour un cœur bien coulant. Servez tiède dès la sortie.', shake: 'Inutile de retourner' },
    { id: 'cheesecake-flan-vapeur', name: 'Cheesecake / Flan vapeur', emoji: '🍮', mode: 'Vapeur', temp: 100, time: 30, water: 'Réservoir plein', category: ['Gâteaux', 'Vapeur'], tip: 'Couvrez le moule de papier sulfurisé ou alu pour éviter les gouttes de condensation. Remplace le bain-marie.', shake: 'Refroidir 2h au frigo' },

    // 20-41 : Recettes supplémentaires
    { id: 'magret-canard', name: 'Magret de canard', emoji: '🦆', mode: 'Steam + Airfry', temp: 190, time: 14, water: '100 ml', category: ['Steam + Airfry', 'Low-Carb / Keto'], tip: 'Quadrillez la peau sans entamer la chair. Départ peau vers le bas pour faire fondre le gras.', shake: 'Retourner à 8 min' },
    { id: 'pave-thon-mi-cuit', name: 'Pavé de thon mi-cuit', emoji: '🍣', mode: 'Airfry', temp: 190, time: 6, water: 'Sans eau', category: ['Airfry', 'Low-Carb / Keto'], tip: 'Saisit l’extérieur en laissant le cœur rosé. Un peu de sésame et sauce soja au service.', shake: 'Retourner à 3 min' },
    { id: 'crevettes-ail', name: 'Crevettes à l’ail', emoji: '🍤', mode: 'Airfry', temp: 190, time: 8, water: 'Sans eau', category: ['Airfry', 'Low-Carb / Keto'], tip: 'Mélangez avec huile d’olive, ail haché, persil et pointe de piment avant cuisson.', shake: 'Secouer à 4 min' },
    { id: 'cote-porc-moelleuse', name: 'Côte de porc moelleuse', emoji: '🥩', mode: 'Steam + Airfry', temp: 185, time: 14, water: '150 ml', category: ['Steam + Airfry', 'Low-Carb / Keto'], tip: 'Fini la viande sèche ! La vapeur conserve toute la tendreté de la côte de porc.', shake: 'Retourner à 7 min' },
    { id: 'boulettes-boeuf-maison', name: 'Boulettes de bœuf maison', emoji: '🧆', mode: 'Steam + Airfry', temp: 185, time: 12, water: '100 ml', category: ['Steam + Airfry', 'Low-Carb / Keto'], tip: 'Bien dorées dehors et moelleuses à cœur. Idéales en meal prep.', shake: 'Secouer à 6 min' },
    { id: 'cuisses-poulet-croustillantes', name: 'Cuisses de poulet croustillantes', emoji: '🍗', mode: 'Airfry', temp: 195, time: 22, water: 'Sans eau', category: ['Airfry', 'Low-Carb / Keto'], tip: 'Séchez bien la peau avec du papier absorbant avant d’assaisonner pour un résultat ultra-croustillant.', shake: 'Retourner à 11 min' },
    { id: 'patates-douces-roties', name: 'Patates douces rôties', emoji: '🍠', mode: 'Steam + Airfry', temp: 190, time: 18, water: '150 ml', category: ['Steam + Airfry'], tip: 'Coupées en cubes réguliers, fondantes au centre et légèrement caramélisées.', shake: 'Secouer à 9 min' },
    { id: 'chou-fleur-roti-curry', name: 'Chou-fleur rôti au curry', emoji: '🥦', mode: 'Airfry', temp: 190, time: 16, water: 'Sans eau', category: ['Airfry', 'Low-Carb / Keto'], tip: 'Enrobez les fleurettes d’huile d’olive, curry, curcuma et sel.', shake: 'Secouer à 8 min' },
    { id: 'courgettes-farcies', name: 'Courgettes farcies', emoji: '🥒', mode: 'Steam + Airfry', temp: 180, time: 20, water: '150 ml', category: ['Steam + Airfry', 'Low-Carb / Keto'], tip: 'La chair reste fondante et le fromage sur le dessus gratine parfaitement.', shake: 'Inutile de retourner' },
    { id: 'asperges-vertes-vapeur', name: 'Asperges vertes vapeur', emoji: '🥬', mode: 'Vapeur', temp: 100, time: 6, water: 'Réservoir 1/2', category: ['Vapeur', 'Low-Carb / Keto'], tip: 'Coupez les pieds ligneux. Juste croquantes avec parmesan râpé ou sauce mousseline.', shake: 'Inutile de retourner' },
    { id: 'haricots-verts-croquants', name: 'Haricots verts croquants', emoji: '🫛', mode: 'Vapeur', temp: 100, time: 8, water: 'Réservoir 1/2', category: ['Vapeur', 'Low-Carb / Keto'], tip: 'Passez-les avec une noisette de beurre et de l’ail persillé en fin de cuisson.', shake: 'Inutile de retourner' },
    { id: 'artichauts-entiers-vapeur', name: 'Artichauts entiers vapeur', emoji: '🌿', mode: 'Vapeur', temp: 100, time: 25, water: 'Réservoir plein', category: ['Vapeur', 'Low-Carb / Keto'], tip: 'Vérifiez la cuisson en tirant une feuille extérieure : elle doit se détacher facilement.', shake: 'Inutile de retourner' },
    { id: 'carottes-glacees-vapeur', name: 'Carottes glacées vapeur', emoji: '🥕', mode: 'Vapeur', temp: 100, time: 12, water: 'Réservoir 1/2', category: ['Vapeur'], tip: 'Rondelles régulières. Mélangez avec un filet de miel ou sirop d’érable et beurre chaud.', shake: 'Inutile de retourner' },
    { id: 'pommes-terre-grenaille', name: 'Pommes de terre grenaille', emoji: '🥔', mode: 'Steam + Airfry', temp: 195, time: 20, water: '150 ml', category: ['Steam + Airfry'], tip: 'Coupez en deux, huile d’olive, romarin et fleur de sel : peau fine et dorée.', shake: 'Secouer à 10 min' },
    { id: 'pain-keto-amande-psyllium', name: 'Pain Keto amande & psyllium', emoji: '🍞', mode: 'Steam + Airfry', temp: 165, time: 35, water: '150 ml', category: ['Low-Carb / Keto', 'Steam + Airfry'], tip: 'Attendez le refroidissement complet avant de trancher pour une mie parfaite.', shake: 'Inutile de retourner' },
    { id: 'chips-parmesan', name: 'Chips de parmesan', emoji: '🧀', mode: 'Airfry', temp: 180, time: 5, water: 'Sans eau', category: ['Low-Carb / Keto', 'Airfry'], tip: 'Petits tas de parmesan râpé sur papier cuisson. Laissez refroidir 2 min pour qu’elles durcissent.', shake: 'Inutile de retourner' },
    { id: 'poivrons-grilles-keto', name: 'Poivrons grillés keto', emoji: '🫑', mode: 'Airfry', temp: 200, time: 14, water: 'Sans eau', category: ['Low-Carb / Keto', 'Airfry'], tip: 'Enfermez-les 5 min dans un bol couvert après cuisson pour peler la peau sans effort.', shake: 'Retourner à 7 min' },
    { id: 'saumon-gravlax-tiedi', name: 'Saumon gravlax tiédi vapeur', emoji: '🐟', mode: 'Vapeur', temp: 80, time: 8, water: '150 ml', category: ['Low-Carb / Keto', 'Vapeur'], tip: 'Cuisson basse température ultra-nacrée, idéale avec une sauce à l’aneth.', shake: 'Inutile de retourner' },
    { id: 'brownie-sans-sucre-keto', name: 'Brownie sans sucre keto', emoji: '🍫', mode: 'Steam + Airfry', temp: 160, time: 18, water: '100 ml', category: ['Gâteaux', 'Low-Carb / Keto', 'Steam + Airfry'], tip: 'Texture dense et fondante. Encore meilleur le lendemain après passage au frais.', shake: 'Inutile de retourner' },
    { id: 'clafoutis-fruits', name: 'Clafoutis aux fruits', emoji: '🍒', mode: 'Airfry', temp: 165, time: 25, water: 'Sans eau', category: ['Gâteaux', 'Airfry'], tip: 'Cerises, pommes ou poires : utilisez un plat en céramique ou Pyrex bien beurré.', shake: 'Inutile de retourner' },
    { id: 'creme-caramel-vapeur', name: 'Crème caramel vapeur', emoji: '🍮', mode: 'Vapeur', temp: 100, time: 22, water: 'Réservoir plein', category: ['Gâteaux', 'Vapeur'], tip: 'Couvrez chaque ramequin de film résistant à la chaleur ou alu pour une surface lisse sans bulles.', shake: 'Refroidir 3h au frigo' },
    { id: 'pommes-roties-cannelle', name: 'Pommes rôties à la cannelle', emoji: '🍎', mode: 'Airfry', temp: 175, time: 16, water: 'Sans eau', category: ['Gâteaux', 'Airfry'], tip: 'Évidez les pommes et glissez une noisette de beurre et de cannelle au centre.', shake: 'Inutile de retourner' },

    // 42-48 : 7 Recettes salées originales
    { id: 'oeufs-mollets-vapeur', name: 'Œufs mollets vapeur', emoji: '🥚', mode: 'Vapeur', temp: 100, time: 8, water: 'Réservoir 1/2', category: ['Recettes', 'Vapeur', 'Low-Carb / Keto'], tip: 'Plongez aussitôt dans l’eau froide. La coquille se retire sans effort grâce à la vapeur.', shake: 'Refroidir à l’eau froide' },
    { id: 'oeufs-durs-vapeur', name: 'Œufs durs vapeur', emoji: '🥚', mode: 'Vapeur', temp: 100, time: 11, water: 'Réservoir 1/2', category: ['Recettes', 'Vapeur', 'Low-Carb / Keto'], tip: 'Sans casserole d’eau bouillante ! Jaune cuit juste comme il faut.', shake: 'Refroidir à l’eau froide' },
    { id: 'cuisse-canard-confite-express', name: 'Cuisse de canard confite express', emoji: '🦆', mode: 'Steam + Airfry', temp: 180, time: 20, water: '150 ml', category: ['Recettes', 'Steam + Airfry', 'Low-Carb / Keto'], tip: 'Attendrit la viande grâce à la vapeur tout en rendant la peau ultra-croustillante.', shake: 'Retourner à 10 min' },
    { id: 'camembert-mont-dor-roti', name: 'Camembert / Mont d’Or rôti', emoji: '🧀', mode: 'Airfry', temp: 180, time: 11, water: 'Sans eau', category: ['Recettes', 'Airfry', 'Low-Carb / Keto'], tip: 'Retirez le plastique, entourez la boîte en bois d’alu. Ajoutez ail et thym.', shake: 'Inutile de retourner' },
    { id: 'aubergines-miso', name: 'Aubergines fondantes façon miso', emoji: '🍆', mode: 'Steam + Airfry', temp: 190, time: 16, water: '150 ml', category: ['Recettes', 'Steam + Airfry', 'Low-Carb / Keto'], tip: 'Quadrillez la chair. 10 min vapeur puis badigeonnez de pâte miso/huile de sésame et finissez à l’airfry.', shake: 'Badigeonner à 10 min' },
    { id: 'gratin-dauphinois-express', name: 'Gratin dauphinois / chou-fleur express', emoji: '🥘', mode: 'Steam + Airfry', temp: 170, time: 25, water: 'Réservoir plein', category: ['Recettes', 'Steam + Airfry'], tip: 'La vapeur cuit les légumes dans la crème sans brûler le fromage sur le dessus.', shake: 'Inutile de retourner' },
    { id: 'nems-samoussas-gyozas', name: 'Nems, samoussas & gyozas', emoji: '🥟', mode: 'Steam + Airfry', temp: 190, time: 10, water: '100 ml', category: ['Recettes', 'Steam + Airfry'], tip: 'Cœur juteux façon restaurant et extérieur doré. Ajoutez un léger spray d’huile.', shake: 'Retourner à 5 min' },

    // 49-55 : 7 Usages malins du quotidien
    { id: 'faire-lever-pate-etuve', name: 'Faire lever une pâte (Étuve)', emoji: '🥖', mode: 'Vapeur', temp: 38, time: 30, water: '150 ml', category: ['Usages Malins', 'Vapeur', 'Gâteaux'], tip: 'Crée une atmosphère chaude et humide qui double le volume de la pâte à pain ou brioche 2x plus vite.', shake: 'Vérifier le volume à 20 min' },
    { id: 'decongeler-sans-cuire-bords', name: 'Décongeler sans cuire les bords', emoji: '❄️', mode: 'Airfry', temp: 80, time: 8, water: 'Sans eau', category: ['Usages Malins', 'Airfry', 'Réchauffage & Soin'], tip: 'Plus homogène et moins caoutchouteux que le micro-ondes pour viandes, poissons ou pain.', shake: 'Retourner à 4 min' },
    { id: 'fondre-chocolat-beurre', name: 'Fondre chocolat ou beurre (Bain-marie)', emoji: '🧈', mode: 'Vapeur', temp: 90, time: 4, water: '150 ml', category: ['Usages Malins', 'Vapeur', 'Gâteaux'], tip: 'Dans un bol Pyrex résistant à la chaleur : remplace le bain-marie sans aucun risque de brûler.', shake: 'Mélanger à la sortie' },
    { id: 'torrefier-fruits-secs', name: 'Torréfier amandes, noisettes & noix', emoji: '🌰', mode: 'Airfry', temp: 160, time: 7, water: 'Sans eau', category: ['Usages Malins', 'Airfry', 'Low-Carb / Keto'], tip: 'Étalez en une seule couche. Parfait pour praliné maison ou toppings croquants.', shake: 'Secouer à 3–4 min' },
    { id: 'steriliser-bocaux', name: 'Stériliser petits bocaux & couvercles', emoji: '🫙', mode: 'Vapeur', temp: 100, time: 10, water: 'Réservoir plein', category: ['Usages Malins', 'Vapeur', 'Réchauffage & Soin'], tip: 'Placez les bocaux propres tête en bas sur la grille. Laissez sécher sur un torchon propre.', shake: 'Inutile de retourner' },
    { id: 'chips-kale-herbes-sechees', name: 'Chips de kale / herbes séchées', emoji: '🌿', mode: 'Airfry', temp: 90, time: 25, water: 'Sans eau', category: ['Usages Malins', 'Airfry', 'Low-Carb / Keto'], tip: 'Basse température pour déshydrater vos herbes aromatiques ou faire des chips de kale croustillantes.', shake: 'Vérifier à 18 min' },
    { id: 'rafraichir-viennoiseries-pain', name: 'Rafraîchir viennoiseries & pain rassis', emoji: '🥐', mode: 'Steam + Airfry', temp: 160, time: 4, water: '100 ml', category: ['Usages Malins', 'Steam + Airfry', 'Réchauffage & Soin'], tip: 'Effet sortie de boulangerie : mie souple et croûte craquante en 4 minutes chrono.', shake: 'Inutile de retourner' }
  ];

  var AIRFRYER_COLLECTIONS = [
    'Gâteaux',
    'Recettes',
    'Usages Malins',
    'Réchauffage & Soin'
  ];

  var AIRFRYER_MODES = [
    'Steam + Airfry',
    'Vapeur',
    'Airfry'
  ];

  var AIRFRYER_MODES_INFO = [
    {
      id: 'steam-airfry',
      title: 'Steam + Airfry (Combo)',
      badge: '160–200°C',
      accent: 'accent',
      description: 'La vapeur cuit le cœur en gardant tout le moelleux tandis que l’air chaud dore l’extérieur. Idéal pour poulet, saumon, pain et gratins.'
    },
    {
      id: 'vapeur',
      title: 'Vapeur seule (Steam)',
      badge: '38–100°C',
      accent: 'varoma',
      description: 'Cuisson douce préservant vitamines et textures. Parfait pour légumes, riz, poissons délicats, œufs vapeur, cheesecakes et stérilisation.'
    },
    {
      id: 'airfry',
      title: 'Airfry seul (Chaleur pulsée)',
      badge: '80–200°C',
      accent: 'amber',
      description: 'Circulation d’air rapide sans eau. Idéal pour frites, ailes épicées, chips de parmesan, camembert rôti et torréfaction.'
    },
    {
      id: 'patisserie',
      title: 'Pâtisserie / Gâteaux',
      badge: '100–175°C',
      accent: 'danger',
      description: 'Baissez de 20°C vs four traditionnel. Utilisez Steam + Airfry pour éviter de dessécher les cakes et gâteaux keto à la poudre d’amande.'
    }
  ];

  var AIRFRYER_HELPER_MAP = {
    juteux: {
      id: 'juteux',
      label: 'Viande / Poisson juteux',
      accent: 'accent',
      title: 'Steam + Airfry (180–190°C)',
      desc: 'Ajoutez 150 ml d’eau : la vapeur préserve le moelleux tandis que l’air chaud dore l’extérieur.',
      filterType: 'mode',
      filterValue: 'Steam + Airfry'
    },
    vapeur: {
      id: 'vapeur',
      label: 'Légumes / Riz vapeur',
      accent: 'varoma',
      title: 'Vapeur seule (100°C)',
      desc: 'Remplissez le réservoir à moitié ou plein selon la durée. Vitamines préservées.',
      filterType: 'mode',
      filterValue: 'Vapeur'
    },
    croustillant: {
      id: 'croustillant',
      label: 'Frites / Croustillant',
      accent: 'amber',
      title: 'Airfry seul (190–200°C)',
      desc: 'Sans eau. Espacez bien les aliments et secouez à mi-cuisson.',
      filterType: 'mode',
      filterValue: 'Airfry'
    },
    gateau: {
      id: 'gateau',
      label: 'Gâteau / Dessert',
      accent: 'danger',
      title: 'Steam + Airfry ou Airfry (155–165°C)',
      desc: 'Baissez de 20°C par rapport à un four classique. Vapeur idéale pour cakes et gâteaux keto.',
      filterType: 'collection',
      filterValue: 'Gâteaux'
    },
    malin: {
      id: 'malin',
      label: 'Étuve / Bain-marie',
      accent: 'keto',
      title: 'Vapeur douce (38–100°C)',
      desc: '38°C pour lever une pâte, 90°C pour fondre le chocolat, 100°C pour stériliser.',
      filterType: 'collection',
      filterValue: 'Usages Malins'
    },
    rechauffer: {
      id: 'rechauffer',
      label: 'Réchauffer / Nettoyer',
      accent: 'neutral',
      title: 'Steam + Airfry (160°C, 4 min)',
      desc: 'Redonne le croustillant aux pizzas et viennoiseries sans les sécher.',
      filterType: 'collection',
      filterValue: 'Réchauffage & Soin'
    }
  };

  var AIRFRYER_CARE_ITEMS = [
    { id: 'care-tank', text: 'Vider et rincer le réservoir d’eau après usage' },
    { id: 'care-basket', text: 'Laver la grille et le tiroir (eau chaude savonneuse)' },
    { id: 'care-steam', text: 'Lancer un cycle Vapeur nettoyage (100°C, 15 min) / semaine' },
    { id: 'care-descale', text: 'Détartrer le circuit vapeur si eau calcaire (1x / mois)' }
  ];

  root.AIRFRYER_PRESETS = AIRFRYER_PRESETS;
  root.AIRFRYER_COLLECTIONS = AIRFRYER_COLLECTIONS;
  root.AIRFRYER_MODES = AIRFRYER_MODES;
  root.AIRFRYER_MODES_INFO = AIRFRYER_MODES_INFO;
  root.AIRFRYER_HELPER_MAP = AIRFRYER_HELPER_MAP;
  root.AIRFRYER_CARE_ITEMS = AIRFRYER_CARE_ITEMS;
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
