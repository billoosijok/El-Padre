import type { FestiveCourse } from "./types";

export const nouvelAnMenu: FestiveCourse[] = [
  {
    titleKey: "festive_course_entree",
    dishes: [
      {
        name: {
          fr: "Tataki de bœuf",
          en: "Beef tataki",
          es: "Tataki de ternera",
        },
        description: {
          fr: "En fines tranches snackées à l'extérieur et fondantes à cœur, délicatement marinées et relevées d'une sauce aux saveurs asiatiques.",
          en: "Thin slices, seared outside and tender inside, gently marinated and lifted with an Asian-style sauce.",
          es: "En finas lonchas marcadas por fuera y tiernas por dentro, delicadamente marinadas y realzadas con una salsa de sabores asiáticos.",
        },
      },
      {
        name: {
          fr: "Mini lobster roll",
          en: "Mini lobster roll",
          es: "Mini lobster roll",
        },
        description: {
          fr: "Avec un petit pain brioché toasté et doré, garni de chair de homard assaisonnée et d'une sauce cocktail onctueuse.",
          en: "A golden toasted brioche bun filled with seasoned lobster meat and a creamy cocktail sauce.",
          es: "Con un panecillo de brioche tostado y dorado, relleno de bogavante sazonado y una cremosa salsa cóctel.",
        },
      },
      {
        name: {
          fr: "Noix de Saint-Jacques au beurre blanc",
          en: "Scallops in beurre blanc",
          es: "Vieiras con beurre blanc",
        },
        description: {
          fr: "Servies avec du pain toasté.",
          en: "Served with toasted bread.",
          es: "Servidas con pan tostado.",
        },
      },
      {
        name: {
          fr: "Ballotine de chapon à la truffe",
          en: "Truffled capon ballotine",
          es: "Ballotine de capón trufado",
        },
        description: {
          fr: "Farcie aux champignons de Paris, avec une sauce truffée maison, des copeaux de truffe et de la purée de pommes de terre.",
          en: "Stuffed with button mushrooms, with a homemade truffle sauce, truffle shavings and mashed potatoes.",
          es: "Rellena de champiñones, con salsa trufada casera, láminas de trufa y puré de patatas.",
        },
      },
      {
        name: {
          fr: "Chou-fleur rôti végétarien",
          en: "Roasted cauliflower",
          es: "Coliflor asada vegetariana",
        },
        description: {
          fr: "Avec une crème de sésame, de la grenade fraîche et des herbes aromatiques.",
          en: "With sesame cream, fresh pomegranate and aromatic herbs.",
          es: "Con crema de sésamo, granada fresca y hierbas aromáticas.",
        },
        veggie: true,
      },
    ],
  },
  {
    titleKey: "festive_course_plat",
    dishes: [
      {
        name: {
          fr: "Filet de bœuf tendre, sauce aux morilles",
          en: "Tender beef fillet, morel sauce",
          es: "Solomillo de ternera, salsa de colmenillas",
        },
        description: {
          fr: "Et purée de pommes de terre maison.",
          en: "With homemade mashed potatoes.",
          es: "Con puré de patatas casero.",
        },
      },
      {
        name: {
          fr: "Carré d'agneau rôti",
          en: "Roast rack of lamb",
          es: "Costillar de cordero asado",
        },
        description: {
          fr: "Purée de pommes de terre maison et jus de viande maison.",
          en: "Homemade mashed potatoes and homemade jus.",
          es: "Puré de patatas casero y jugo de carne casero.",
        },
      },
      {
        name: {
          fr: "Émincé de canard poêlé au foie gras",
          en: "Pan-fried sliced duck with foie gras",
          es: "Pato salteado en tiras con foie gras",
        },
        description: {
          fr: "Pommes de terre sautées et jus de viande maison.",
          en: "Sautéed potatoes and homemade jus.",
          es: "Patatas salteadas y jugo de carne casero.",
        },
      },
      {
        name: {
          fr: "Moussaka végétarienne",
          en: "Vegetarian moussaka",
          es: "Musaka vegetariana",
        },
        description: {
          fr: "Pommes de terre, aubergines et courgettes nappées de béchamel, servies avec du riz basmati et une salade verte.",
          en: "Potato, aubergine and courgette topped with béchamel, served with basmati rice and a green salad.",
          es: "Patata, berenjena y calabacín cubiertos de bechamel, servidos con arroz basmati y ensalada verde.",
        },
        veggie: true,
      },
      {
        name: {
          fr: "Dos de cabillaud au beurre blanc citronné",
          en: "Cod loin in lemon beurre blanc",
          es: "Lomo de bacalao con beurre blanc al limón",
        },
        description: {
          fr: "Riz parfumé et légumes de saison.",
          en: "Fragrant rice and seasonal vegetables.",
          es: "Arroz aromático y verduras de temporada.",
        },
      },
    ],
  },
  {
    titleKey: "festive_course_dessert",
    dishes: [
      {
        name: {
          fr: "Chou maison au praliné noisette",
          en: "Homemade hazelnut praline choux",
          es: "Choux casero de praliné de avellana",
        },
        description: {
          fr: "Garni d'une crème pralinée à la noisette et parsemé d'éclats de noisettes torréfiées.",
          en: "Filled with hazelnut praline cream and topped with roasted hazelnut pieces.",
          es: "Relleno de crema de praliné de avellana y cubierto de trocitos de avellana tostada.",
        },
      },
      {
        name: {
          fr: "Cheesecake à la pistache",
          en: "Pistachio cheesecake",
          es: "Tarta de queso de pistacho",
        },
        description: {
          fr: "Sur biscuit croustillant et nappé d'une crème légère à la pistache.",
          en: "On a crisp biscuit base, topped with a light pistachio cream.",
          es: "Sobre base crujiente y cubierta de una crema ligera de pistacho.",
        },
      },
      {
        name: {
          fr: "Panna cotta au chocolat maison",
          en: "Homemade chocolate panna cotta",
          es: "Panna cotta de chocolate casera",
        },
        description: {
          fr: "Onctueuse et garnie de copeaux de chocolat et d'un coulis gourmand.",
          en: "Silky, topped with chocolate shavings and a rich coulis.",
          es: "Cremosa, con virutas de chocolate y un coulis goloso.",
        },
      },
    ],
  },
];
