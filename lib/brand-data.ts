import type { TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";

export type CandleProduct = ProductItem & {
  collectionTag: "Escultóricas" | "Aromáticas";
  burnTime: string;
  weight: string;
  scentHint: string;
  featuredNote?: string;
};

export const BRAND_META: TenantMeta = {
  title: "Velas Candi Tentación",
  description:
    "Taller artesanal en Granada, Santiago de Cali. Velas vertidas a mano en cera 100% soya vegetal, esculturas de mascotas y ramos florales.",
  avatarUrl: "/media/vendors/velascandi/avatar.webp",
  whatsappPhone: "+573136500646",
  email: "velascandi@gatocolectivo.com",
  ciudad: "Granada, Cali",
  subdomain: "velascandi",
  customDomain: "velascandi.local",
  briefAnswers: {
    redes: {
      instagram: "@velascandi",
    },
    instagram: "@velascandi",
    metodosPago: ["Nequi", "Daviplata", "Bancolombia", "Efectivo en Cali"],
  },
};

export const BRAND_PRODUCTS: CandleProduct[] = [
  {
    id: "velascandi-1",
    title: "Ramo Floral Escultórico en Cera de Soya",
    priceCents: 35000,
    slug: "ramo-floral-escultorico-en-cera-de-soya-aromatica",
    description:
      "Pétalos de rosas y peonías moldeados a mano en cera vegetal de soya sobre vasija cerámica minimalista. Aroma botánico prolongado sin hollín.",
    category: "Escultóricas",
    collectionTag: "Escultóricas",
    burnTime: "45–50 h",
    weight: "280 g",
    scentHint: "Rosas silvestres, peonía y vainilla tibia",
    featuredNote: "Pieza insignia",
    photos: [
      {
        url: "/images/vela-ramo-floral.jpg",
      },
    ],
  },
  {
    id: "velascandi-2",
    title: "Vela Aromática en Vaso de Vidrio con Tapa",
    priceCents: 25000,
    slug: "vela-aromatica-en-vaso-de-vidrio-facetado-con-tapa-220g",
    description:
      "Cera 100% soya vegetal con pabilo de algodón orgánico en vaso reutilizable con tapa hermética para conservar la intensidad de sus aceites esenciales.",
    category: "Aromáticas",
    collectionTag: "Aromáticas",
    burnTime: "45–50 h",
    weight: "220 g",
    scentHint: "Bosque andino, lavanda o vainilla bourbon",
    featuredNote: "Vaso reutilizable",
    photos: [
      {
        url: "/media/vendors/velascandi/avatar.webp",
      },
    ],
  },
  {
    id: "velascandi-3",
    title: "Escultura Mascota: Gato Dormido & Poodle",
    priceCents: 20000,
    slug: "vela-escultorica-mascota-gato-gordo-perro-poodle",
    description:
      "Figura escultórica detallada de acabado aterciopelado en cera pura de soya. Ideal como obsequio conmemorativo o pieza decorativa aromática.",
    category: "Escultóricas",
    collectionTag: "Escultóricas",
    burnTime: "25–30 h",
    weight: "145 g",
    scentHint: "Canela dulce, coco cremoso o café del Valle",
    featuredNote: "Regalo favorito",
    photos: [
      {
        url: "/images/vela-mascota-escultura.jpg",
      },
    ],
  },
];
