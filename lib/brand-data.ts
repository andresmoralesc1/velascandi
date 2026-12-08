import type { TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";

export const BRAND_META: TenantMeta = {
  "title": "Velas Candi Tentación",
  "description": "Cera vegetal 100% soya, velas escultóricas de mascotas y ramos florales",
  "avatarUrl": "/media/vendors/velascandi/avatar.webp",
  "whatsappPhone": "+573136500646",
  "email": "velascandi@gatocolectivo.com",
  "ciudad": "Granada, Cali",
  "subdomain": "velascandi",
  "customDomain": "velascandi.local",
  "briefAnswers": {
    "instagram": "@velascandi"
  }
};

export const BRAND_PRODUCTS: ProductItem[] = [
  {
    "id": "velascandi-1",
    "title": "Ramo Floral Escultórico en Cera de Soya Aromática",
    "priceCents": 3500000,
    "slug": "ramo-floral-escultorico-en-cera-de-soya-aromatica",
    "description": "Ramo Floral Escultórico en Cera de Soya Aromática — $35.000 COP",
    "category": "Velas en Cera de Soya & Esculturas",
    "photos": [
      {
        "url": "/media/vendors/velascandi/ramo-floral.webp"
      }
    ]
  },
  {
    "id": "velascandi-2",
    "title": "Vela Aromática en Vaso de Vidrio Facetado con Tapa (220g)",
    "priceCents": 2500000,
    "slug": "vela-aromatica-en-vaso-de-vidrio-facetado-con-tapa-220g",
    "description": "Vela Aromática en Vaso de Vidrio Facetado con Tapa (220g) — $25.000 COP",
    "category": "Velas en Cera de Soya & Esculturas",
    "photos": [
      {
        "url": "/media/vendors/velascandi/vela-mascota.webp"
      }
    ]
  },
  {
    "id": "velascandi-3",
    "title": "Vela Escultórica Mascota (Gato Gordo & Perro Poodle)",
    "priceCents": 2000000,
    "slug": "vela-escultorica-mascota-gato-gordo-perro-poodle",
    "description": "Vela Escultórica Mascota (Gato Gordo & Perro Poodle) — $20.000 COP",
    "category": "Velas en Cera de Soya & Esculturas",
    "photos": [
      {
        "url": "/media/vendors/velascandi/vela-vaso-lujo.webp"
      }
    ]
  }
];
