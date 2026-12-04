import type { FestiveCourse } from "./types";

export const noelMenu: FestiveCourse[] = [
  {
    titleKey: "festive_course_entree",
    dishes: [
      {
        name: {
          fr: "Vol-au-vent de poulet",
          en: "Chicken vol-au-vent",
          es: "Vol-au-vent de pollo",
        },
        description: {
          fr: "À la crème aux champignons.",
          en: "In a creamy mushroom sauce.",
          es: "Con crema de champiñones.",
        },
      },
      {
        name: {
          fr: "Saumon fumé",
          en: "Smoked salmon",
          es: "Salmón ahumado",
        },
        description: {
          fr: "Avec une crème onctueuse à l'aneth et au citron vert, accompagné d'un pancake doré.",
          en: "With a silky dill and lime cream, served with a golden pancake.",
          es: "Con una crema untuosa de eneldo y lima, acompañado de un pancake dorado.",
        },
      },
      {
        name: {
          fr: "Mini brioche de bœuf effiloché",
          en: "Pulled beef mini brioche",
          es: "Mini brioche de ternera deshilachada",
        },
        description: {
          fr: "Avec des oignons frits croustillants et une sauce maison.",
          en: "With crispy fried onions and a house sauce.",
          es: "Con cebolla frita crujiente y salsa casera.",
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
          fr: "Bœuf Wellington",
          en: "Beef Wellington",
          es: "Solomillo Wellington",
        },
        description: {
          fr: "Filet de bœuf en croûte feuilletée aux champignons, purée onctueuse, légumes de saison poêlés et jus de bœuf.",
          en: "Beef fillet in mushroom puff pastry, creamy mash, pan-fried seasonal vegetables and beef jus.",
          es: "Solomillo de ternera en hojaldre con champiñones, puré cremoso, verduras de temporada salteadas y jugo de carne.",
        },
      },
      {
        name: {
          fr: "Rôti de dinde farci",
          en: "Stuffed roast turkey",
          es: "Asado de pavo relleno",
        },
        description: {
          fr: "Jus de viande maison, purée de pommes de terre et légumes sautés.",
          en: "Homemade gravy, mashed potatoes and sautéed vegetables.",
          es: "Jugo de carne casero, puré de patatas y verduras salteadas.",
        },
      },
      {
        name: {
          fr: "Moussaka végétarienne",
          en: "Vegetarian moussaka",
          es: "Musaka vegetariana",
        },
        description: {
          fr: "Tranches de pommes de terre, d'aubergines et de courgettes nappées de béchamel, avec du riz basmati et une salade verte.",
          en: "Layers of potato, aubergine and courgette topped with béchamel, served with basmati rice and a green salad.",
          es: "Capas de patata, berenjena y calabacín cubiertas de bechamel, con arroz basmati y ensalada verde.",
        },
        veggie: true,
      },
    ],
  },
  {
    titleKey: "festive_course_dessert",
    dishes: [
      {
        name: {
          fr: "Finger cacahuète et caramel",
          en: "Peanut & caramel finger",
          es: "Finger de cacahuete y caramelo",
        },
        description: {
          fr: "Avec un biscuit moelleux, un cœur fondant au caramel et des éclats de cacahuètes.",
          en: "With a soft sponge, a molten caramel centre and crushed peanuts.",
          es: "Con bizcocho esponjoso, corazón fundente de caramelo y trocitos de cacahuete.",
        },
      },
      {
        name: {
          fr: "Trois profiteroles",
          en: "Three profiteroles",
          es: "Tres profiteroles",
        },
        description: {
          fr: "Nappées de coulis au chocolat chaud.",
          en: "Covered in warm chocolate sauce.",
          es: "Bañados en chocolate caliente.",
        },
      },
      {
        name: {
          fr: "Une part de bûche de Noël",
          en: "A slice of Yule log",
          es: "Una porción de tronco de Navidad",
        },
        description: {
          fr: "Aux fruits rouges.",
          en: "With red berries.",
          es: "Con frutos rojos.",
        },
      },
    ],
  },
];
