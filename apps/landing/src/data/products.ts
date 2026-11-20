import type { ImageMetadata } from "astro";

import rustedSurface from "../assets/abrillantador-y-desincrustador-a-e/superficie-oxidada.jpg";
import rustedPipe from "../assets/abrillantador-y-desincrustador-a-e/tubo-con-oxido.jpg";
import glassBottles from "../assets/aditivo-para-lavadoras-de-botellas/botellas-de-vidrio.jpg";
import bottleFilling from "../assets/aditivo-para-lavadoras-de-botellas/llenado-de-botellas.jpg";
import rotaryFiller from "../assets/aditivo-para-lavadoras-de-botellas/llenadora-rotativa.jpg";
import conveyorChains from "../assets/aplicaciones/cadenas-transportadoras.jpg";
import carbocooler from "../assets/aplicaciones/carbocooler.jpg";
import foodIndustry from "../assets/aplicaciones/industria-alimenticia.jpg";
import beverageIndustry from "../assets/aplicaciones/industria-de-bebidas.jpg";
import processPlants from "../assets/aplicaciones/instalaciones-y-equipo-de-procesos.jpg";
import fillers from "../assets/aplicaciones/llenadoras.jpg";
import steelTanksAndPipes from "../assets/aplicaciones/tanques-y-tuberias-de-acero.jpg";
import tanks from "../assets/aplicaciones/tanques.jpg";
import foamGun from "../assets/desengrasantes-alta-espuma/aplicacion-con-espumador.jpg";
import foamOnTanks from "../assets/desengrasantes-alta-espuma/espuma-en-tanques.jpg";
import tankWashing from "../assets/desengrasantes-alta-espuma/lavado-de-tanques.jpg";
import stoveCleaning from "../assets/desengrasantes-alta-espuma/limpieza-de-estufa.jpg";
import peraceticAcid from "../assets/desinfectantes/acido-peracetico.jpg";
import industrialKitchen from "../assets/detergente-acido-de-alta-espuma/cocina-industrial.jpg";
import steelSheets from "../assets/detergente-acido-de-alta-espuma/laminas-de-acero-inoxidable.jpg";
import floorPolishing from "../assets/detergente-acido-de-alta-espuma/pulido-de-pisos.jpg";
import cipUnit from "../assets/lavado-interior-de-tuberias-y-equip/equipo-cip.jpg";
import processPlant from "../assets/lavado-interior-de-tuberias-y-equip/planta-de-proceso.jpg";
import industrialPipes from "../assets/lavado-interior-de-tuberias-y-equip/tuberias-industriales.jpg";
import conveyorAdjustment from "../assets/lubricante-para-cadenas-transportad/ajuste-de-transportador.jpg";
import modularBelt from "../assets/lubricante-para-cadenas-transportad/banda-modular.jpg";
import plasticChain from "../assets/lubricante-para-cadenas-transportad/cadena-plastica.jpg";
import tireShine from "../assets/productos-automotrices/abrillantador-para-llantas.jpg";
import engineDegreaser from "../assets/productos-automotrices/desengrasante-para-motores.jpg";
import windshieldFluid from "../assets/productos-automotrices/liquido-limpiaparabrisas.jpg";
import siliconeCarShampoo from "../assets/productos-automotrices/shampoo-con-silicon.jpg";
import degreasingCarShampoo from "../assets/productos-automotrices/shampoo-desengrasante.jpg";
import carShampoo from "../assets/productos-automotrices/shampoo-para-autos.jpg";
import algaecide from "../assets/productos-domesticos/alguicida.jpg";
import laundryDetergent from "../assets/productos-domesticos/detergente-lavaropa.jpg";
import dishSoap from "../assets/productos-domesticos/detergente-lavatrastes.jpg";
import allPurposeCleaner from "../assets/productos-domesticos/detergente-multiusos.jpg";
import cisternCleaner from "../assets/productos-domesticos/detergente-para-cisternas.jpg";
import floorCleaner from "../assets/productos-domesticos/detergente-para-pisos.jpg";
import handSanitizer from "../assets/productos-domesticos/gel-alcoholado.jpg";
import glassCleaner from "../assets/productos-domesticos/limpia-vidrios.jpg";
import handSoap from "../assets/productos-domesticos/shampoo-para-manos.jpg";
import chlorineSolution from "../assets/productos-domesticos/solucion-de-cloro.jpg";
import juiceFilling from "../assets/quitapulpas-de-tanques-mezcladores/llenado-de-jugos.jpg";

export type Audience = "industria" | "hogar-negocio";

export interface Photo {
  src: ImageMetadata;
  alt: string;
}

// Applications and line items always show their label next to the image, so the image needs no alt text.
export interface LabeledImage {
  label: string;
  image: ImageMetadata;
}

interface Variant {
  brand: string;
  // Shown under the brand, so the description opens with what the product does, not what it is.
  type: string;
  // What it is for, in a few words; compares variants when a page has more than one.
  use?: string;
  description: [string, ...string[]];
  features: string[];
  // A main photo and up to two smaller ones.
  photos: [Photo] | [Photo, Photo] | [Photo, Photo, Photo];
}

interface ProductBase {
  slug: string;
  audience: Audience;
  title: string;
  summary: string;
  cover: ImageMetadata;
  // Listed on the home page; every product is listed in /productos.
  featured?: boolean;
}

export interface IndustrialProduct extends ProductBase {
  kind: "industrial";
  variants: [Variant, ...Variant[]];
  advantages?: string[];
  applications: LabeledImage[];
}

// A line with a single untitled group shows its items without a group heading.
interface ItemGroup {
  title?: string;
  items: [LabeledImage, ...LabeledImage[]];
}

export interface ProductLine extends ProductBase {
  kind: "line";
  // One sentence that adds to the title and summary, never repeats them.
  blurb?: string;
  groups: [ItemGroup, ...ItemGroup[]];
}

export type Product = IndustrialProduct | ProductLine;

export const AUDIENCES: {
  id: Audience;
  title: string;
  description: string;
  // One line on the home page's photo panel; the photo appears nowhere else on that page.
  tagline: string;
  // Replaces the description on the home page, which lists only featured products.
  homeIntro?: string;
  cover: ImageMetadata;
  // Completes "Ver las N …" on the home page when it lists only some of the audience's products.
  linesLabel: string;
  contactPrompt: string;
}[] = [
  {
    id: "industria",
    title: "Industria",
    description:
      "Detergentes, desengrasantes y lubricantes especializados para plantas de bebidas y alimentos.",
    tagline: "Detergentes para plantas de bebidas y alimentos",
    // Restates the high-foam degreasers' advantages, so it stays a fact about foam application.
    homeIntro:
      "Nuestros desengrasantes de alta espuma se aplican con espumador y evitan el desarmado de los equipos, lo que favorece la productividad y reduce los costos por paros de limpieza.",
    cover: foodIndustry,
    linesLabel: "líneas industriales",
    contactPrompt:
      "Contáctenos y con gusto le asesoramos para elegir el detergente adecuado para los equipos de su planta.",
  },
  {
    id: "hogar-negocio",
    title: "Hogar y negocio",
    description:
      "Productos domésticos, automotrices y desinfectantes para su casa, su auto y su negocio.",
    tagline: "Limpieza para su casa, su auto y su negocio",
    cover: dishSoap,
    linesLabel: "líneas para hogar y negocio",
    contactPrompt:
      "Contáctenos y con gusto le asesoramos para elegir el producto adecuado para su casa, su auto o su negocio.",
  },
];

const BEVERAGES = "Industria de bebidas";

const BEVERAGES_AND_MORE =
  "Industria de bebidas, cervecera, licores, leche, etc.";

const PROCESS_PLANTS = "Instalaciones y equipo de procesos";

const PLANT_APPLICATIONS: LabeledImage[] = [
  { label: BEVERAGES, image: beverageIndustry },
  { label: "Cadenas transportadoras", image: conveyorChains },
  { label: PROCESS_PLANTS, image: processPlants },
  { label: "Llenadoras", image: fillers },
  { label: "Tanques", image: tanks },
];

export const PRODUCTS: Product[] = [
  {
    kind: "industrial",
    slug: "lavado-interior-de-tuberias-y-equip",
    audience: "industria",
    title: "Lavado interior de tuberías y equipos (CIP)",
    summary: "Limpieza interna de tuberías y bombas",
    cover: industrialPipes,
    featured: true,
    variants: [
      {
        brand: "MEGACIP",
        type: "Detergente alcalino no iónico para limpieza interna (CIP)",
        description: [
          "Mejora la limpieza interna de tuberías y bombas en líneas de pasteurización y líneas de llenado de producto.",
          "Facilita la penetración y desprendimiento de biopelículas.",
          "Deja el acero interno de las tuberías completamente limpio.",
          "Funciona perfectamente por inundación y recirculación dentro de las tuberías.",
        ],
        features: [
          "Gran poder humectante",
          "Emulsificante",
          "Nula o baja espuma",
          "Baja toxicidad",
          "Evita las incrustaciones",
          "Remueve las incrustaciones",
          "Remueve la suciedad",
          "Fácil enjuague",
        ],
        photos: [
          {
            src: industrialPipes,
            alt: "Red de tuberías industriales de acero",
          },
          {
            src: cipUnit,
            alt: "Equipo de lavado CIP con dos tanques de acero inoxidable",
          },
          {
            src: processPlant,
            alt: "Planta de proceso con tanques de acero inoxidable",
          },
        ],
      },
    ],
    applications: [
      ...PLANT_APPLICATIONS,
      { label: "Carbocooler", image: carbocooler },
    ],
  },
  {
    kind: "industrial",
    slug: "desengrasantes-alta-espuma",
    audience: "industria",
    title: "Desengrasantes de alta espuma",
    summary: "Eliminación de cochambre, grasa y gomas",
    cover: tankWashing,
    featured: true,
    variants: [
      {
        brand: "ESPALT-100",
        type: "Detergente alcalino no iónico de alta espuma",
        use: "Para cochambre, grasas pesadas y gomas",
        description: [
          "Suspende, remueve y elimina cochambre, grasas pesadas y gomas adheridas a la superficie interior y exterior de los equipos.",
          "Se aplica con espumador.",
        ],
        features: [
          "Gran poder humectante",
          "Emulsificante",
          "Excelente formación de espuma",
          "Baja toxicidad",
          "Evita las incrustaciones",
          "Remueve la suciedad",
          "Fácil enjuague",
        ],
        photos: [
          {
            src: foamOnTanks,
            alt: "Operario aplica espuma desengrasante sobre tanques de acero inoxidable",
          },
          {
            src: stoveCleaning,
            alt: "Limpieza con guantes del frente de una estufa de acero",
          },
        ],
      },
      {
        brand: "ESPACLOR",
        type: "Detergente alcalino clorado de alta espuma",
        use: "Para la industria alimentaria",
        description: [
          "Se utiliza en la industria alimentaria.",
          "Está formulado con ingredientes que le dan propiedades de humectación y una alta formación de espuma, lo cual le permite ser aplicado fácilmente con equipos espumadores.",
        ],
        features: [
          "Gran poder humectante",
          "Emulsificante",
          "Alta formación de espuma",
          "Alta concentración de cloro",
          "Libre de incrustaciones",
          "Libre de gérmenes por acción del cloro",
          "Blanquea superficies",
          "Remueve la suciedad",
        ],
        photos: [
          {
            src: tankWashing,
            alt: "Operario con traje protector lava un tanque a presión",
          },
          {
            src: foamGun,
            alt: "Aplicación de espuma con espumador sobre un equipo",
          },
        ],
      },
    ],
    advantages: [
      "Tiene una alta capacidad de penetración en las estructuras de los equipos.",
      "Por sus características de humectación, llega a lugares donde el lavado a mano con cepillos y fibras no es práctico.",
      "Evita el desarmado de los equipos, lo que favorece la productividad y reduce los costos por paros de limpieza.",
    ],
    applications: [
      { label: BEVERAGES_AND_MORE, image: beverageIndustry },
      ...PLANT_APPLICATIONS.slice(1),
    ],
  },
  {
    kind: "industrial",
    slug: "detergente-acido-de-alta-espuma",
    audience: "industria",
    title: "Detergente ácido de alta espuma",
    summary: "Limpieza de equipos de acero inoxidable",
    cover: industrialKitchen,
    variants: [
      {
        brand: "ESPALAC",
        type: "Detergente ácido de alta espuma",
        description: [
          "Elimina incrustaciones depositadas sobre las superficies exteriores de los equipos de acero inoxidable. Además de limpiar, abrillanta las superficies, dejándolas con un acabado tipo espejo.",
          "Es excelente para limpiar y abrillantar cocinas industriales de acero y pisos.",
        ],
        features: [
          "Gran poder humectante",
          "Emulsificante",
          "Excelente formación de espuma",
          "Baja toxicidad",
          "Evita las incrustaciones",
          "Remueve la suciedad",
          "Fácil enjuague",
          "Limpia el acero dejándolo con un acabado tipo pulido",
          "Limpia los vidrios dejándolos brillantes",
        ],
        photos: [
          {
            src: industrialKitchen,
            alt: "Cocina industrial de acero inoxidable",
          },
          {
            src: steelSheets,
            alt: "Láminas de acero inoxidable con acabado brillante",
          },
          { src: floorPolishing, alt: "Máquina pulidora limpiando un piso" },
        ],
      },
    ],
    applications: PLANT_APPLICATIONS,
  },
  {
    kind: "industrial",
    slug: "abrillantador-y-desincrustador-a-e",
    audience: "industria",
    title: "Abrillantador y desincrustador de alta espuma",
    summary: "Eliminación de óxidos en superficies de acero",
    cover: rustedPipe,
    variants: [
      {
        brand: "BRILOGEN",
        type: "Abrillantador de acero inoxidable",
        description: [
          "Sus propiedades de limpieza dan brillo y eliminan el óxido de las superficies de acero.",
          "Puede aplicarse fácilmente de forma manual o mediante el uso de cepillos o aspersores.",
        ],
        features: [
          "Gran poder humectante",
          "Baja toxicidad",
          "Evita las incrustaciones minerales",
          "Remueve la suciedad",
          "Remueve el óxido",
          "Fácil enjuague",
          "Limpia el acero, dejándolo brillante",
        ],
        photos: [
          { src: rustedPipe, alt: "Limpieza del óxido de un tubo de acero" },
          {
            src: rustedSurface,
            alt: "Superficie oxidada tallada con una esponja",
          },
          {
            src: tankWashing,
            alt: "Operario con traje protector lava un tanque a presión",
          },
        ],
      },
    ],
    advantages: [
      "Tiene una alta capacidad de penetración en equipos de llenado, tuberías, tanques y estructuras.",
      "Por sus características de humectación, elimina incrustaciones de sarro, óxidos y suciedad.",
      "Deja las superficies de acero limpias y brillantes.",
    ],
    applications: [
      { label: BEVERAGES_AND_MORE, image: beverageIndustry },
      { label: PROCESS_PLANTS, image: processPlants },
      { label: "Llenadoras", image: fillers },
      {
        label:
          "Superficies externas e internas de tanques y tuberías de acero inoxidable",
        image: steelTanksAndPipes,
      },
    ],
  },
  {
    kind: "industrial",
    slug: "aditivo-para-lavadoras-de-botellas",
    audience: "industria",
    title: "Aditivo para lavadoras de botellas",
    summary: "Lavado de envases de vidrio",
    cover: glassBottles,
    featured: true,
    variants: [
      {
        brand: "ADILEV-500",
        type: "Detergente para lavado de envases de vidrio",
        description: [
          "Elimina suciedad y residuos adheridos a las superficies de envases de vidrio de la industria embotelladora de agua y refresco.",
        ],
        features: [
          "Ayuda a mejorar el poder germicida",
          "Baja formación de espuma",
          "Mejora el escurrimiento de las botellas en el lavado",
          "Mejora el brillo del vidrio en la botella",
          "Disminuye la agresividad de la sosa en los logotipos de las botellas de vidrio",
          "Mejora el enjuague de las botellas de vidrio lavadas",
        ],
        photos: [
          {
            src: glassBottles,
            alt: "Botellas de vidrio verde en una línea de lavado",
          },
          { src: bottleFilling, alt: "Llenado de botellas de vidrio ámbar" },
          { src: rotaryFiller, alt: "Llenadora rotativa de acero inoxidable" },
        ],
      },
    ],
    applications: [
      {
        label: "Industria de bebidas: jugos, refrescos, leche, etc.",
        image: beverageIndustry,
      },
    ],
  },
  {
    kind: "industrial",
    slug: "quitapulpas-de-tanques-mezcladores",
    audience: "industria",
    title: "Quitapulpas de tanques mezcladores",
    summary: "Eliminación de residuos azucarados",
    cover: juiceFilling,
    variants: [
      {
        brand: "QP-7",
        type: "Quitapulpas para tanques mezcladores",
        description: [
          "Tiene un gran poder de humectación y formación de espuma, lo cual permite aplicarlo con facilidad mediante el uso de equipos espumadores o cepillos sobre la superficie a limpiar.",
        ],
        features: [
          "Gran poder humectante",
          "Emulsificante",
          "Excelente formación de espuma",
          "Baja toxicidad",
          "Evita las incrustaciones",
          "Remueve la suciedad",
          "Fácil enjuague",
        ],
        photos: [
          { src: juiceFilling, alt: "Línea de llenado de jugo en botellas" },
          {
            src: foamOnTanks,
            alt: "Operario aplica espuma sobre tanques de acero inoxidable",
          },
          {
            src: foamGun,
            alt: "Aplicación de espuma con espumador sobre un equipo",
          },
        ],
      },
    ],
    applications: PLANT_APPLICATIONS,
  },
  {
    kind: "industrial",
    slug: "lubricante-para-cadenas-transportad",
    audience: "industria",
    title: "Lubricante para cadenas transportadoras",
    summary: "Lubricación de cadenas",
    cover: plasticChain,
    variants: [
      {
        brand: "TRANLUB",
        type: "Lubricante para transportadores de cadenas plásticas",
        description: [
          "Mantiene lubricadas las cadenas de transportadores de la industria de bebidas y alimentos sin generar espuma, disminuyendo el desgaste de las mismas.",
        ],
        features: [
          "Gran poder de lubricación",
          "Evita el desgaste de las cadenas plásticas",
          "Baja o nula formación de espuma",
          "Baja toxicidad",
          "Contribuye a la vida del equipo",
          "Fácil enjuague",
        ],
        photos: [
          {
            src: plasticChain,
            alt: "Tramo de cadena plástica para transportador",
          },
          { src: modularBelt, alt: "Mantenimiento de una banda modular" },
          {
            src: conveyorAdjustment,
            alt: "Ajuste manual de un transportador de acero",
          },
        ],
      },
    ],
    applications: [
      { label: BEVERAGES, image: beverageIndustry },
      { label: "Industria alimenticia", image: foodIndustry },
    ],
  },
  {
    kind: "line",
    slug: "productos-domesticos",
    audience: "hogar-negocio",
    title: "Productos domésticos",
    summary:
      "Para superficies, pisos, cocina, ropa, manos, albercas y cisternas",
    cover: floorCleaner,
    featured: true,
    // Groups of three and two alternate so each pair fills one desktop row.
    groups: [
      {
        title: "Superficies y pisos",
        items: [
          { label: "Detergente multiusos", image: allPurposeCleaner },
          { label: "Detergente para pisos con pino", image: floorCleaner },
          { label: "Limpiavidrios", image: glassCleaner },
        ],
      },
      {
        title: "Higiene de manos",
        items: [
          { label: "Shampoo para manos Sanideb-100", image: handSoap },
          { label: "Gel alcoholado", image: handSanitizer },
        ],
      },
      {
        title: "Cocina y ropa",
        items: [
          { label: "Detergente lavatrastes", image: dishSoap },
          { label: "Detergente lavaropa", image: laundryDetergent },
          { label: "Solución de cloro", image: chlorineSolution },
        ],
      },
      {
        title: "Albercas y cisternas",
        items: [
          { label: "Alguicida", image: algaecide },
          { label: "Detergente para cisternas", image: cisternCleaner },
        ],
      },
    ],
  },
  {
    kind: "line",
    slug: "productos-automotrices",
    audience: "hogar-negocio",
    title: "Productos automotrices",
    summary: "Cuidado, limpieza y protección de su automóvil",
    cover: carShampoo,
    featured: true,
    blurb:
      "Limpian y cuidan la carrocería, el motor, las llantas y el parabrisas.",
    groups: [
      {
        title: "Lavado",
        items: [
          { label: "Shampoo para autos", image: carShampoo },
          {
            label: "Shampoo desengrasante para autos",
            image: degreasingCarShampoo,
          },
          {
            label: "Shampoo para autos con silicón",
            image: siliconeCarShampoo,
          },
        ],
      },
      {
        title: "Motor, llantas y parabrisas",
        items: [
          { label: "Desengrasante para motores", image: engineDegreaser },
          { label: "Abrillantador para llantas", image: tireShine },
          { label: "Líquido para limpiaparabrisas", image: windshieldFluid },
        ],
      },
    ],
  },
  {
    kind: "line",
    slug: "desinfectantes",
    audience: "hogar-negocio",
    title: "Desinfectantes",
    summary: "Ácido peracético al 5, 10 y 15%",
    cover: peraceticAcid,
    featured: true,
    // One photo covers the three concentrations in the summary, so they share one item instead of repeating it.
    groups: [
      {
        items: [{ label: "Ácido peracético", image: peraceticAcid }],
      },
    ],
  },
];

export function productHref(product: Product): string {
  return `/productos/${product.slug}`;
}

export function productsFor(audience: Audience): Product[] {
  return PRODUCTS.filter((product) => product.audience === audience);
}
