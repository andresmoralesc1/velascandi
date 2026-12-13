"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Flame,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import CandleLanterns from "@/components/ui/lanterns";
import { CandleGlassHeader } from "@/components/ui/candle-glass-header";
import { cn, formatCOP } from "@/lib/utils";
import {
  extractInstagramHandle,
  whatsappLinkFor,
  type TenantMeta,
} from "./tenant-layout";
import type { CandleProduct } from "@/lib/brand-data";
import type { ProductItem } from "./client-interactions";

interface VelasCandiBespokeHomeProps {
  meta: TenantMeta;
  products?: (CandleProduct | ProductItem)[];
}

interface ScentProfile {
  id: string;
  index: string;
  name: string;
  shortName: string;
  family: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  moment: string;
  burnTime: string;
  intensity: string;
  intensityLevel: number;
  auraClass: string;
}

const SCENT_PROFILES: ScentProfile[] = [
  {
    id: "lavanda",
    index: "01.",
    name: "Serenidad & Lavanda Silvestre",
    shortName: "Lavanda Silvestre",
    family: "Herbal Calmante",
    topNotes: "Flor de lavanda francesa, ralladura de bergamota",
    heartNotes: "Manzanilla dulce, salvia fresca",
    baseNotes: "Cedro blanco, almizcle botánico suave",
    moment:
      "Ideal para cerrar la jornada, acompañar la lectura nocturna o preparar el espacio antes de dormir.",
    burnTime: "45–50 h",
    intensity: "Suave envolvente",
    intensityLevel: 3,
    auraClass: "from-amber-500/12 via-purple-400/10 to-transparent",
  },
  {
    id: "vainilla",
    index: "02.",
    name: "Calidez, Vainilla & Canela",
    shortName: "Vainilla & Canela",
    family: "Gourmand Especiado",
    topNotes: "Cáscara de naranja dulce, clavo suave",
    heartNotes: "Canela en rama, haba tonka tostada",
    baseNotes: "Vainilla bourbon cremosa, ámbar tibio",
    moment:
      "Pensada para tardes de lluvia en Cali, sobremesas con café recién pasado y veladas en sala.",
    burnTime: "45–50 h",
    intensity: "Cálida intensa",
    intensityLevel: 5,
    auraClass: "from-amber-400/18 via-orange-500/12 to-transparent",
  },
  {
    id: "bosque",
    index: "03.",
    name: "Bosque Andino & Eucalipto",
    shortName: "Bosque & Eucalipto",
    family: "Botánico Fresco",
    topNotes: "Eucalipto recién cortado, hojas de menta piperita",
    heartNotes: "Pino de montaña, romero silvestre",
    baseNotes: "Musgo húmedo, vetiver de raíz",
    moment:
      "Diseñada para despejar la mente en horas de trabajo enfocado, estudio o práctica matutina.",
    burnTime: "45–50 h",
    intensity: "Fresca equilibrada",
    intensityLevel: 4,
    auraClass: "from-emerald-400/12 via-amber-400/10 to-transparent",
  },
];

const WORKSHOP_SCENT_CHOICES = [
  "Vainilla Bourbon & Canela",
  "Serenidad & Lavanda Silvestre",
  "Bosque Andino & Eucalipto",
  "Café de Origen Vallecaucano",
  "Rosas & Peonía Suave",
];

const RITUAL_STEPS = [
  {
    id: "primera",
    step: "01.",
    title: "La primera quemada completa",
    summary: "2 horas continuas",
    detail:
      "Deja que la cera vegetal de soya se funda de manera uniforme hasta los bordes del recipiente. Este hábito evita la formación de túneles y aprovecha el 100% de las 45 a 50 horas de duración.",
  },
  {
    id: "pabilo",
    step: "02.",
    title: "Recorte del pabilo a 5 mm",
    summary: "Llama serena sin hollín",
    detail:
      "Antes de cada encendido, recorta la punta carbonizada del pabilo de algodón orgánico dejándolo en 5 mm. Así la llama baila estable, la cera rinde más y el aroma se difunde sin saturar.",
  },
  {
    id: "apagado",
    step: "03.",
    title: "Apagado por inmersión o tapa",
    summary: "Preserva las notas",
    detail:
      "Evita soplar directamente sobre la llama. Cubre suavemente con la tapa o sumerge el pabilo un segundo en la cera tibia y enderézalo; mantendrás intacta la fragancia limpia en la habitación.",
  },
];

const CLIENT_NOTES = [
  {
    quote:
      "Encargué tres ramos florales para el cumpleaños de mi mamá en Granada; el aroma a vainilla y rosas perfuma toda la sala incluso apagadas.",
    author: "Camila Restrepo",
    context: "Arquitecta · Barrio Granada, Cali",
  },
  {
    quote:
      "Pedí la escultura de poodle como detalle y llegó impecable el mismo día. La cera de soya no deja hollín en las paredes y dura semanas.",
    author: "Andrés Felipe Lozano",
    context: "Cliente habitual · Ciudad Jardín, Cali",
  },
];

interface CartEntry {
  key: string;
  productId: string;
  title: string;
  priceCOP: number;
  imageUrl: string;
  scent: string;
  note: string;
  quantity: number;
}

function normalizeCOP(rawPrice: number): number {
  return rawPrice >= 1000000 ? Math.round(rawPrice / 100) : rawPrice;
}

function enrichProduct(item: CandleProduct | ProductItem): CandleProduct {
  const maybe = item as Partial<CandleProduct>;
  const isJar =
    item.title.toLowerCase().includes("vaso") ||
    maybe.collectionTag === "Aromáticas";
  return {
    ...item,
    priceCents: normalizeCOP(item.priceCents),
    collectionTag: maybe.collectionTag ?? (isJar ? "Aromáticas" : "Escultóricas"),
    burnTime: maybe.burnTime ?? (isJar ? "45–50 h" : "30–45 h"),
    weight: maybe.weight ?? (isJar ? "220 g" : "180 g"),
    scentHint: maybe.scentHint ?? "Aroma botánico personalizable en taller",
    featuredNote: maybe.featuredNote,
  };
}

function ResilientCandleImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#231914] via-[#18110E] to-[#110C0A] p-6 text-center",
          className
        )}
      >
        <Flame className="h-7 w-7 text-amber-300/70 mb-2" />
        <span className="font-display text-sm text-[#D6CBC0]">{alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

export function VelasCandiBespokeHome({
  meta,
  products = [],
}: VelasCandiBespokeHomeProps) {
  const normalizedProducts = useMemo(
    () => products.map(enrichProduct),
    [products]
  );

  const [categoryFilter, setCategoryFilter] = useState<
    "Todas" | "Escultóricas" | "Aromáticas"
  >("Todas");
  const [activeScent, setActiveScent] = useState<ScentProfile>(SCENT_PROFILES[1]);
  const [activeRitualId, setActiveRitualId] = useState<string>(RITUAL_STEPS[0].id);

  // Interactive Quick-View & Bag State
  const [selectedProduct, setSelectedProduct] = useState<CandleProduct | null>(
    null
  );
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deliveryZone, setDeliveryZone] = useState<"Cali" | "Nacional">("Cali");

  // Lock background scroll while Quick-View modal or Cart drawer is open
  useEffect(() => {
    if (!selectedProduct && !cartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedProduct, cartOpen]);

  // Escape key closes Cart Drawer cleanly
  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen]);

  // Restore saved selection from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("velascandi_bag_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("velascandi_bag_v1", JSON.stringify(cart));
    } catch {
      // Ignore storage failures
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const filteredProducts = useMemo(() => {
    if (categoryFilter === "Todas") return normalizedProducts;
    return normalizedProducts.filter((p) => p.collectionTag === categoryFilter);
  }, [normalizedProducts, categoryFilter]);

  const totalItemsCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const totalPriceCOP = useMemo(
    () => cart.reduce((acc, item) => acc + item.priceCOP * item.quantity, 0),
    [cart]
  );

  const addToCart = (
    product: CandleProduct,
    scent: string,
    quantity = 1,
    note = ""
  ) => {
    const cleanNote = note.trim();
    const key = `${product.id}::${scent}::${cleanNote}`;
    setCart((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, quantity: Math.min(20, entry.quantity + quantity) }
            : entry
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          title: product.title,
          priceCOP: product.priceCents,
          imageUrl: product.photos?.[0]?.url || "/images/vela-ramo-floral.jpg",
          scent,
          note: cleanNote,
          quantity,
        },
      ];
    });
    setToastMessage(`"${product.title}" agregada`);
  };

  const updateCartQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key
            ? { ...entry, quantity: Math.max(0, Math.min(20, entry.quantity + delta)) }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handleCardSpotlight = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  const directWaUrl = whatsappLinkFor(meta, {
    customMessage: `¡Hola ${meta.title}! Vi tu vitrina artesanal y quisiera recibir asesoría para encargar una vela en cera de soya.`,
  });

  const scentWaUrl = whatsappLinkFor(meta, {
    customMessage: `¡Hola ${meta.title}! Me encantó el perfil aromático "${activeScent.name}". ¿Qué velas tienes disponibles con esta fragancia?`,
  });

  const cartWaUrl = useMemo(() => {
    if (cart.length === 0) return directWaUrl;
    const lines = cart
      .map((item) => {
        const notePart = item.note ? ` — Nota: "${item.note}"` : "";
        return `• ${item.quantity}x ${item.title} (${item.scent}) · ${formatCOP(
          item.priceCOP * item.quantity
        )} COP${notePart}`;
      })
      .join("\n");
    const deliveryText =
      deliveryZone === "Cali"
        ? "Domicilio en Santiago de Cali"
        : "Envío nacional asegurado";
    const msg = `¡Hola ${meta.title}! Quisiera confirmar mi selección artesanal:\n\n${lines}\n\nTotal estimado: ${formatCOP(
      totalPriceCOP
    )} COP\nModalidad: ${deliveryText}\n\n¿Me confirmas disponibilidad para coordinar pago y entrega? ¡Gracias!`;
    return whatsappLinkFor(meta, { customMessage: msg });
  }, [cart, deliveryZone, directWaUrl, meta, totalPriceCOP]);

  const igHandle = extractInstagramHandle(
    meta.briefAnswers?.redes?.instagram || meta.briefAnswers?.instagram
  );
  const igUrl = igHandle ? `https://instagram.com/${igHandle}` : null;

  return (
    <div className="min-h-screen bg-[#0B0807] text-[#F4EFE6] flex flex-col">
      {/* Top-Tier Frosted Glass 3-Zone Header */}
      <CandleGlassHeader
        brandName="Velas Candi"
        cartCount={totalItemsCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {/* ============================================================
            1. LIVING CANDLE-FLAMES HERO SANCTUARY
            ============================================================ */}
        <section
          id="inicio"
          className="relative isolate flex min-h-[92svh] flex-col justify-between overflow-hidden pt-24 sm:pt-32"
        >
          {/* WebGL2 Candle Flames & Rising Embers Shader */}
          <CandleLanterns />

          {/* Measured Optical Scrim for Effortless WCAG AA Legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_66%_56%_at_50%_44%,rgba(11,8,7,0.72)_0%,rgba(11,8,7,0.38)_58%,rgba(11,8,7,0.74)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0807] via-[#0B0807]/75 to-transparent"
          />

          {/* Centered Editorial Focal Anchor */}
          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-12 text-center sm:px-6 lg:px-8">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-[11px] sm:text-xs font-medium tracking-[0.14em] text-amber-200/90 mb-5"
            >
              Santiago de Cali · Cera 100% Soya Vegetal · Vertido a Mano
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.5rem,5.4vw,4.9rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[#FCF8F2] max-w-3xl text-balance"
            >
              Luz limpia, aromas botánicos y{" "}
              <span className="italic font-normal text-amber-200">
                calma encendida.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 sm:mt-6 max-w-xl text-[15px] sm:text-base leading-[1.68] text-[#DED5CA]"
            >
              Esculturas florales, figuras de mascotas y vasos aromáticos vertidos
              en pequeños lotes en nuestro taller de Granada, con pabilo de
              algodón puro y cero parafina de petróleo.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 sm:mt-10 flex w-full max-w-sm sm:max-w-none flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
            >
              <a
                href="#coleccion"
                className="group inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-amber-400 px-7 py-3 text-[13px] font-semibold text-[#17100B] shadow-[0_14px_38px_-10px_rgba(245,158,11,0.55)] transition-all duration-200 hover:bg-amber-300 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0807]"
              >
                <span>Explorar la colección</span>
                <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
              </a>

              {directWaUrl && (
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-amber-100/20 bg-[#140E0B]/60 px-6 py-3 text-[13px] font-medium text-[#F4EFE6] backdrop-blur-xl transition-all duration-200 hover:border-amber-200/45 hover:bg-[#1E1510]/75 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
                >
                  <MessageCircle className="h-4 w-4 text-amber-300" />
                  <span>Personalizar por WhatsApp</span>
                </a>
              )}
            </motion.div>
          </div>

          {/* Full-Width Hairline Atelier Specifications Strip (Balanced 2x2 Mobile / 4-col Desktop) */}
          <div className="relative z-10 border-t border-amber-100/[0.09] bg-[#0B0807]/62 backdrop-blur-xl">
            <div className="mx-auto grid max-w-6xl grid-cols-2 sm:grid-cols-4 px-4 sm:px-6 lg:px-8">
              {[
                { label: "Materia prima", value: "100% Soya Vegetal" },
                { label: "Combustión lenta", value: "45–50 Horas" },
                { label: "Pabilo ecológico", value: "Algodón Sin Plomo" },
                { label: "Taller & entregas", value: "Granada, Cali" },
              ].map((spec, idx) => (
                <div
                  key={spec.label}
                  className={cn(
                    "flex flex-col items-start justify-center py-4 sm:py-5",
                    idx % 2 === 0
                      ? "pr-3 border-r border-amber-100/[0.07] sm:pr-5"
                      : "pl-4 sm:pl-5 sm:border-r sm:border-amber-100/[0.07]",
                    idx < 2 ? "border-b border-amber-100/[0.07] sm:border-b-0" : "",
                    idx === 0 ? "sm:pl-0" : "",
                    idx === 3 ? "sm:border-r-0 sm:pr-0" : ""
                  )}
                >
                  <span className="text-[11px] text-[#A89F96]">
                    {spec.label}
                  </span>
                  <span className="mt-0.5 font-display text-[17px] sm:text-lg font-medium text-[#FAF5EC] tabular-nums">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            2. COLECCIÓN ESCULTÓRICA & AROMÁTICA
            ============================================================ */}
        <section
          id="coleccion"
          className="relative py-16 sm:py-24 lg:py-28 border-t border-amber-100/[0.06]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10 sm:mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-[0.14em] text-amber-300/85 mb-2">
                  Colección del Taller
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.1] text-[#FCF8F2] text-balance">
                  Piezas vertidas a mano para cada rincón
                </h2>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#B0A79E]">
                  Elige una creación lista para encender o personaliza su aroma
                  botánico y dedicatoria directamente antes de pedir.
                </p>
              </div>

              {/* Functional Interactive Segmented Filter Bar (>=44px touch height on mobile) */}
              <div
                role="tablist"
                aria-label="Filtrar colección"
                className="inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-1 rounded-full border border-amber-100/[0.1] bg-[#150F0C] p-1"
              >
                {(["Todas", "Escultóricas", "Aromáticas"] as const).map(
                  (tab) => {
                    const active = categoryFilter === tab;
                    return (
                      <button
                        key={tab}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setCategoryFilter(tab)}
                        className={cn(
                          "relative flex-1 sm:flex-none min-h-[44px] sm:min-h-[38px] rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70",
                          active
                            ? "text-[#17100B]"
                            : "text-[#B5ABA0] hover:text-[#FAF5EC]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="collection-filter-pill"
                            transition={{
                              type: "spring",
                              stiffness: 440,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-full bg-amber-300"
                          />
                        )}
                        <span className="relative z-10">{tab}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Uniform 3-Column Luxury Product Grid */}
            <div className="grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const photo =
                  product.photos?.[0]?.url || "/images/vela-ramo-floral.jpg";
                return (
                  <article
                    key={product.id}
                    onMouseMove={handleCardSpotlight}
                    className="candle-spotlight glass-panel group flex flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/25"
                  >
                    {/* Product Photography (Dominant 1:1 Frame) */}
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="relative block aspect-square w-full overflow-hidden bg-[#140E0C] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300"
                    >
                      <ResilientCandleImage
                        src={photo}
                        alt={product.title}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0807]/55 via-transparent to-transparent opacity-70 transition-opacity duration-200 group-hover:opacity-85"
                      />
                      {/* Desktop-only hover hint (avoids sticky hover state on touch devices) */}
                      <span className="pointer-events-none hidden sm:inline-flex absolute bottom-3.5 right-3.5 items-center gap-1.5 rounded-full border border-amber-100/20 bg-[#0B0807]/72 px-3.5 py-1.5 text-[11px] font-medium text-[#FAF5EC] backdrop-blur-md opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
                        <SlidersHorizontal className="h-3 w-3 text-amber-300" />
                        <span>Elegir aroma</span>
                      </span>
                    </button>

                    {/* Clean Structured Product Details */}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#ABA197]">
                          <span>{product.collectionTag}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{product.weight}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {product.burnTime}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-[22px] font-medium leading-snug text-[#FCF8F2]">
                          {product.title}
                        </h3>

                        <p className="mt-2 text-[13px] leading-relaxed text-[#B0A79E] line-clamp-2">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-6 pt-5 border-t border-amber-100/[0.08]">
                        <div className="flex items-baseline justify-between gap-3 mb-4">
                          <span className="font-mono text-lg font-medium text-amber-200 tabular-nums">
                            {formatCOP(product.priceCents)}
                          </span>
                          <span className="text-[11px] text-[#9E948A]">
                            {product.featuredNote || "Disponible en Cali"}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              addToCart(
                                product,
                                activeScent.shortName,
                                1,
                                ""
                              )
                            }
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-[#17100B] transition-all duration-150 hover:bg-amber-300 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Agregar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-100/[0.16] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#EFE8DF] transition-all duration-150 hover:border-amber-200/35 hover:bg-white/[0.07] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
                          >
                            <span>Personalizar</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            3. LABORATORIO OLFATIVO INTERACTIVO
            ============================================================ */}
        <section
          id="aromas"
          className="relative py-16 sm:py-24 lg:py-28 border-t border-amber-100/[0.06] bg-[#0F0A08]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8 lg:mb-12">
              <p className="text-xs font-medium tracking-[0.14em] text-amber-300/85 mb-2">
                Arquitectura Aromática
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.1] text-[#FCF8F2] text-balance">
                Familias olfativas compuestas para cada atmósfera
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#B0A79E]">
                Explora la pirámide de notas de nuestras esencias puras sin
                ftalatos y solicita cualquiera de nuestras velas en el aroma que
                resuene contigo.
              </p>
            </div>

            {/* Mobile One-Tap Scent Selector Strip (keeps pyramid immediately visible without scrolling) */}
            <div
              role="tablist"
              aria-label="Seleccionar aroma"
              className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4"
            >
              {SCENT_PROFILES.map((scent) => {
                const selected = activeScent.id === scent.id;
                return (
                  <button
                    key={scent.id}
                    role="tab"
                    aria-selected={selected}
                    type="button"
                    onClick={() => setActiveScent(scent)}
                    className={cn(
                      "min-h-[44px] rounded-full border px-4 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300",
                      selected
                        ? "border-amber-300 bg-amber-300 text-[#17100B] font-semibold"
                        : "border-amber-100/14 bg-white/[0.03] text-[#CFC6BC]"
                    )}
                  >
                    {scent.shortName}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
              {/* Desktop Left Selector Column */}
              <div className="hidden lg:flex lg:col-span-5 flex-col justify-between gap-3.5">
                {SCENT_PROFILES.map((scent) => {
                  const selected = activeScent.id === scent.id;
                  return (
                    <button
                      key={scent.id}
                      type="button"
                      onClick={() => setActiveScent(scent)}
                      className={cn(
                        "group relative flex w-full flex-col items-start rounded-2xl p-6 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300",
                        selected
                          ? "glass-panel-elevated border-amber-300/40"
                          : "border border-amber-100/[0.08] bg-white/[0.015] hover:border-amber-100/20 hover:bg-white/[0.035]"
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-3">
                        <span className="text-xs text-[#ABA197]">
                          {scent.index} {scent.family}
                        </span>
                        <span className="font-mono text-xs text-amber-200/80 tabular-nums">
                          {scent.burnTime}
                        </span>
                      </div>

                      <h3
                        className={cn(
                          "mt-2 font-display text-2xl font-medium transition-colors",
                          selected
                            ? "text-[#FCF8F2]"
                            : "text-[#D4CBC1] group-hover:text-[#FCF8F2]"
                        )}
                      >
                        {scent.name}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-[#A59B91] line-clamp-2">
                        {scent.topNotes}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right Elevated Frosted Glass Olfactory Atelier Panel */}
              <div className="lg:col-span-7 flex">
                <div className="glass-panel-elevated relative flex w-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-10">
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-br blur-3xl transition-opacity duration-500",
                      activeScent.auraClass
                    )}
                  />

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeScent.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="relative z-10 flex h-full flex-col justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200/85">
                          <span>
                            {activeScent.family} · {activeScent.intensity}
                          </span>
                          <span className="font-mono tabular-nums text-[#C9BEB2]">
                            Duración {activeScent.burnTime}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-2xl sm:text-[34px] font-medium leading-tight text-[#FCF8F2]">
                          {activeScent.name}
                        </h3>

                        <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D4CBC1]">
                          {activeScent.moment}
                        </p>

                        {/* Olfactory Pyramid Separated by Hairlines */}
                        <dl className="mt-7 divide-y divide-amber-100/[0.08] border-y border-amber-100/[0.08]">
                          <div className="grid grid-cols-1 gap-1 py-3.5 sm:py-4 sm:grid-cols-12 sm:items-baseline">
                            <dt className="sm:col-span-3 text-xs font-medium text-amber-300/90">
                              Notas de salida
                            </dt>
                            <dd className="sm:col-span-9 text-sm text-[#EDE6DD]">
                              {activeScent.topNotes}
                            </dd>
                          </div>
                          <div className="grid grid-cols-1 gap-1 py-3.5 sm:py-4 sm:grid-cols-12 sm:items-baseline">
                            <dt className="sm:col-span-3 text-xs font-medium text-amber-300/90">
                              Corazón
                            </dt>
                            <dd className="sm:col-span-9 text-sm text-[#EDE6DD]">
                              {activeScent.heartNotes}
                            </dd>
                          </div>
                          <div className="grid grid-cols-1 gap-1 py-3.5 sm:py-4 sm:grid-cols-12 sm:items-baseline">
                            <dt className="sm:col-span-3 text-xs font-medium text-amber-300/90">
                              Fondo persistente
                            </dt>
                            <dd className="sm:col-span-9 text-sm text-[#EDE6DD]">
                              {activeScent.baseNotes}
                            </dd>
                          </div>
                        </dl>

                        {/* Clean Diffusion Scale */}
                        <div className="mt-6 flex items-center justify-between gap-4">
                          <span className="text-xs text-[#ABA197]">
                            Intensidad en estancia
                          </span>
                          <div
                            className="flex items-center gap-1.5"
                            aria-label={`Intensidad ${activeScent.intensityLevel} de 5`}
                          >
                            {[1, 2, 3, 4, 5].map((level) => (
                              <span
                                key={level}
                                className={cn(
                                  "h-1.5 w-6 sm:w-7 rounded-full transition-colors duration-200",
                                  level <= activeScent.intensityLevel
                                    ? "bg-amber-300"
                                    : "bg-amber-100/12"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Direct Actions for the Selected Scent */}
                      <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                        {normalizedProducts[1] && (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart(
                                normalizedProducts[1],
                                activeScent.shortName,
                                1,
                                ""
                              )
                            }
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-xs font-semibold text-[#17100B] transition-all duration-150 hover:bg-amber-300 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>
                              Agregar vaso 220g ({activeScent.shortName})
                            </span>
                          </button>
                        )}

                        {scentWaUrl && (
                          <a
                            href={scentWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-amber-100/18 bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-[#F4EFE6] transition-all duration-150 hover:border-amber-200/40 hover:bg-white/[0.07] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
                          >
                            <span>Consultar este aroma</span>
                            <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
                          </a>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            4. EL TALLER & RITUAL DEL BUEN ENCENDIDO
            ============================================================ */}
        <section
          id="ritual"
          className="relative py-16 sm:py-24 lg:py-28 border-t border-amber-100/[0.06]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
              {/* Left Editorial Workshop Photograph */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-[520px] overflow-hidden rounded-2xl border border-amber-100/[0.1] bg-[#140E0C]">
                  <ResilientCandleImage
                    src="/images/taller-velas-cali.jpg"
                    alt="Mesa artesanal del taller Velas Candi en Granada, Santiago de Cali"
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0807]/88 via-[#0B0807]/20 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                    <p className="text-xs text-amber-200/90">
                      Granada, Santiago de Cali · Lotes pequeños
                    </p>
                    <p className="mt-1.5 font-display text-xl sm:text-2xl font-medium text-[#FCF8F2]">
                      Cada vela se vierte, cura y etiqueta a mano en nuestro
                      taller.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Interactive 3-Step Care Ritual & Adjacent Proof */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-9">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] text-amber-300/85 mb-2">
                    Guía de Cuidado Artesanal
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-medium leading-[1.12] text-[#FCF8F2] text-balance">
                    El ritual del buen encendido
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#B0A79E]">
                    La cera de soya vegetal tiene memoria de quemado. Tres
                    gestos simples prolongan su luminosidad y preservan la
                    pureza del aroma.
                  </p>

                  {/* Interactive Accordion-Style Ritual Steps with Explicit Chevron Affordance */}
                  <div className="mt-7 divide-y divide-amber-100/[0.09] border-y border-amber-100/[0.09]">
                    {RITUAL_STEPS.map((item) => {
                      const open = activeRitualId === item.id;
                      return (
                        <div key={item.id} className="py-0.5">
                          <button
                            type="button"
                            onClick={() => setActiveRitualId(item.id)}
                            aria-expanded={open}
                            className="flex min-h-[56px] w-full items-center justify-between gap-3 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 rounded-lg"
                          >
                            <div className="flex items-baseline gap-3 min-w-0">
                              <span className="font-mono text-xs text-amber-300 tabular-nums shrink-0">
                                {item.step}
                              </span>
                              <span className="font-display text-xl sm:text-[22px] font-medium text-[#FAF5EC] leading-snug">
                                {item.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-xs text-[#9E948A] hidden sm:inline whitespace-nowrap">
                                {item.summary}
                              </span>
                              <ChevronDown
                                className={cn(
                                  "h-4 w-4 text-amber-300/80 transition-transform duration-200",
                                  open ? "rotate-180" : ""
                                )}
                              />
                            </div>
                          </button>

                          <AnimatePresence initial={false}>
                            {open && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{
                                  duration: 0.2,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="overflow-hidden"
                              >
                                <p className="pb-5 pl-7 text-sm leading-relaxed text-[#C9BEB2]">
                                  {item.detail}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Adjacent Attributable Client Voices (Claim-to-Proof) */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {CLIENT_NOTES.map((note) => (
                    <figure
                      key={note.author}
                      className="glass-panel rounded-2xl p-5 flex flex-col justify-between"
                    >
                      <blockquote className="text-[13px] leading-relaxed text-[#E2DAD0]">
                        “{note.quote}”
                      </blockquote>
                      <figcaption className="mt-4 pt-3 border-t border-amber-100/[0.08]">
                        <p className="text-xs font-semibold text-[#FAF5EC]">
                          {note.author}
                        </p>
                        <p className="text-[11px] text-[#A59B91]">
                          {note.context}
                        </p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============================================================
          REFINED DARK-GLASS FOOTER
          ============================================================ */}
      <footer className="border-t border-amber-100/[0.09] bg-[#080605] pt-14 pb-[max(3rem,env(safe-area-inset-bottom))] text-[#B0A79E]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 pb-10 border-b border-amber-100/[0.07] md:grid-cols-12">
            <div className="md:col-span-5 space-y-3.5">
              <p className="font-display text-2xl font-medium text-[#FCF8F2]">
                {meta.title}
              </p>
              <p className="text-sm leading-relaxed max-w-sm">
                {meta.description}
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs text-[#CFC6BC]">
                <MapPin className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>{meta.ciudad || "Granada, Cali"}, Valle del Cauca</span>
              </p>
            </div>

            <div className="md:col-span-3 space-y-2">
              <h3 className="text-xs font-semibold tracking-wider text-[#EDE6DD] mb-2">
                Contacto directo
              </h3>
              <ul className="space-y-0.5 text-sm">
                {directWaUrl && (
                  <li>
                    <a
                      href={directWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 text-[#D8CFC4] hover:text-amber-200 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>WhatsApp del taller</span>
                    </a>
                  </li>
                )}
                {igUrl && (
                  <li>
                    <a
                      href={igUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 text-[#D8CFC4] hover:text-amber-200 transition-colors"
                    >
                      <Instagram className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>@{igHandle}</span>
                    </a>
                  </li>
                )}
                {meta.email && (
                  <li>
                    <a
                      href={`mailto:${meta.email}`}
                      className="inline-flex min-h-[44px] items-center gap-2 text-[#D8CFC4] hover:text-amber-200 transition-colors"
                    >
                      <Mail className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>{meta.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm leading-relaxed">
              <h3 className="text-xs font-semibold tracking-wider text-[#EDE6DD]">
                Envíos y métodos de pago
              </h3>
              <p>
                Domicilios el mismo día en Santiago de Cali y envíos protegidos
                a todo el país.
              </p>
              <p className="text-xs text-[#CFC6BC]">
                Nequi · Daviplata · Bancolombia · Efectivo en entregas en Cali
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#8E857B]">
            <p>
              © {new Date().getFullYear()} {meta.title}. Hecho a mano en
              Santiago de Cali.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <a
                href="#inicio"
                className="inline-flex min-h-[44px] sm:min-h-[32px] items-center hover:text-[#DED5CA] transition-colors"
              >
                Inicio
              </a>
              <a
                href="#coleccion"
                className="inline-flex min-h-[44px] sm:min-h-[32px] items-center hover:text-[#DED5CA] transition-colors"
              >
                Colección
              </a>
              <a
                href="#aromas"
                className="inline-flex min-h-[44px] sm:min-h-[32px] items-center hover:text-[#DED5CA] transition-colors"
              >
                Aromas
              </a>
              <a
                href="#ritual"
                className="inline-flex min-h-[44px] sm:min-h-[32px] items-center hover:text-[#DED5CA] transition-colors"
              >
                El Ritual
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ============================================================
          PRODUCT CUSTOMIZER GLASS MODAL (BOTTOM SHEET ON MOBILE)
          ============================================================ */}
      <AnimatePresence>
        {selectedProduct && (
          <CandleQuickViewModal
            meta={meta}
            product={selectedProduct}
            defaultScent={activeScent.shortName}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={(scent, qty, note) => {
              addToCart(selectedProduct, scent, qty, note);
              setSelectedProduct(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* ============================================================
          SLIDE-OVER FROSTED GLASS BAG / QUOTE DRAWER
          ============================================================ */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mi selección de velas"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-[#070504]/76 backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-elevated flex h-full w-full max-w-md flex-col justify-between border-l border-amber-100/15 p-5 sm:p-7 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-amber-100/[0.09]">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#FCF8F2]">
                    Mi Selección
                  </h3>
                  <p className="text-xs text-[#A59B91] tabular-nums">
                    {totalItemsCount}{" "}
                    {totalItemsCount === 1
                      ? "pieza artesanal"
                      : "piezas artesanales"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Cerrar selección"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-amber-100/14 bg-white/[0.04] text-[#D8CFC4] hover:bg-white/[0.1] hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Cart Items List */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4">
                {cart.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center px-4">
                    <Flame className="h-8 w-8 text-amber-300/60 mb-3" />
                    <p className="font-display text-xl text-[#FCF8F2]">
                      Tu selección está vacía
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#A59B91] max-w-xs">
                      Explora nuestras velas en cera de soya o escríbenos
                      directamente para un encargo personalizado en Cali.
                    </p>
                    <a
                      href="#coleccion"
                      onClick={() => setCartOpen(false)}
                      className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-amber-400 px-6 py-2.5 text-xs font-semibold text-[#17100B] hover:bg-amber-300 transition-colors"
                    >
                      Ver colección
                    </a>
                  </div>
                ) : (
                  cart.map((entry) => (
                    <div
                      key={entry.key}
                      className="flex gap-3.5 pb-4 border-b border-amber-100/[0.07] last:border-b-0"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-amber-100/10 bg-[#150F0C]">
                        <ResilientCandleImage
                          src={entry.imageUrl}
                          alt={entry.title}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display text-base font-medium leading-snug text-[#FAF5EC] truncate pt-1">
                            {entry.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeCartItem(entry.key)}
                            aria-label={`Quitar ${entry.title}`}
                            className="inline-flex h-11 w-11 -mr-2 -mt-1.5 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#9E948A] hover:bg-white/[0.06] hover:text-amber-200 transition-colors shrink-0"
                          >
                            <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                          </button>
                        </div>

                        <p className="text-xs text-amber-200/85">
                          Aroma: {entry.scent}
                        </p>
                        {entry.note && (
                          <p className="text-[11px] text-[#A59B91] mt-0.5 truncate">
                            Nota: “{entry.note}”
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-xl border border-amber-100/15 bg-white/[0.03]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(entry.key, -1)}
                              aria-label="Disminuir cantidad"
                              className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center text-[#D4CBC1] hover:text-white active:scale-95"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs tabular-nums text-[#FAF5EC]">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(entry.key, 1)}
                              aria-label="Aumentar cantidad"
                              className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center text-[#D4CBC1] hover:text-white active:scale-95"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="font-mono text-sm font-medium text-amber-200 tabular-nums">
                            {formatCOP(entry.priceCOP * entry.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer Checkout Summary */}
              <div className="pt-4 border-t border-amber-100/[0.1] space-y-4">
                {cart.length > 0 && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#ABA197]">Entrega</span>
                      <div className="inline-flex rounded-full border border-amber-100/12 bg-white/[0.03] p-0.5">
                        {(["Cali", "Nacional"] as const).map((zone) => (
                          <button
                            key={zone}
                            type="button"
                            onClick={() => setDeliveryZone(zone)}
                            className={cn(
                              "min-h-[38px] sm:min-h-[34px] rounded-full px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap",
                              deliveryZone === zone
                                ? "bg-amber-300 text-[#17100B]"
                                : "text-[#B5ABA0] hover:text-white"
                            )}
                          >
                            {zone === "Cali"
                              ? "Domicilio Cali"
                              : "Envío Colombia"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-[#B5ABA0]">
                        Total estimado
                      </span>
                      <span className="font-mono text-xl font-medium text-[#FCF8F2] tabular-nums">
                        {formatCOP(totalPriceCOP)}{" "}
                        <span className="text-xs text-[#9E948A] font-sans">
                          COP
                        </span>
                      </span>
                    </div>
                  </>
                )}

                {cartWaUrl && (
                  <a
                    href={cartWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-xs font-semibold text-[#17100B] transition-all duration-150 hover:bg-amber-300 active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {cart.length > 0
                        ? "Confirmar pedido por WhatsApp"
                        : "Consultar encargo por WhatsApp"}
                    </span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================
          SAFE-AREA MICRO-FEEDBACK TOAST
          ============================================================ */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-4 sm:inset-x-auto sm:right-5 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex items-center justify-between gap-3 rounded-2xl glass-panel-elevated px-4 py-3 text-xs text-[#FAF5EC] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Check className="h-4 w-4 text-amber-300 shrink-0" />
              <span className="truncate">{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setCartOpen(true);
              }}
              className="min-h-[36px] px-2.5 font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Ver bolsa
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
   FROSTED GLASS PRODUCT CUSTOMIZER (BOTTOM SHEET ON MOBILE / DIALOG ON DESKTOP)
   ============================================================================ */
function CandleQuickViewModal({
  meta,
  product,
  defaultScent,
  onClose,
  onAddToCart,
}: {
  meta: TenantMeta;
  product: CandleProduct;
  defaultScent: string;
  onClose: () => void;
  onAddToCart: (scent: string, quantity: number, note: string) => void;
}) {
  const initialScent =
    WORKSHOP_SCENT_CHOICES.find((s) =>
      s.toLowerCase().includes(defaultScent.toLowerCase().split(" ")[0])
    ) || WORKSHOP_SCENT_CHOICES[0];

  const [selectedScent, setSelectedScent] = useState(initialScent);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const subtotal = product.priceCents * quantity;
  const directOrderUrl = whatsappLinkFor(meta, {
    customMessage: `¡Hola ${meta.title}! Quiero encargar ${quantity}x "${
      product.title
    }" con aroma "${selectedScent}" (${formatCOP(subtotal)} COP)${
      note.trim() ? `. Nota o dedicatoria: "${note.trim()}"` : ""
    }.`,
  });

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Personalizar ${product.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#070504]/80 sm:p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 36 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-elevated relative flex max-h-[92svh] w-full max-w-2xl flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden"
      >
        {/* Mobile Drag Handle Affordance */}
        <div
          aria-hidden="true"
          className="sm:hidden flex justify-center pt-3 pb-1 shrink-0"
        >
          <span className="h-1 w-10 rounded-full bg-amber-100/25" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar personalizador"
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-amber-100/14 bg-[#140E0C]/85 text-[#D8CFC4] hover:bg-white/[0.12] hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 overflow-y-auto px-5 pt-3 pb-5 sm:p-8">
          <div className="grid grid-cols-1 gap-5 sm:gap-6 sm:grid-cols-12 items-start">
            {/* Compact Photo on Mobile, Full Square on Desktop */}
            <div className="sm:col-span-5 flex sm:block items-center gap-4">
              <div className="h-24 w-24 sm:h-auto sm:w-full sm:aspect-square shrink-0 overflow-hidden rounded-xl border border-amber-100/10 bg-[#140E0C]">
                <ResilientCandleImage
                  src={product.photos?.[0]?.url || "/images/vela-ramo-floral.jpg"}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="sm:hidden min-w-0 pr-10">
                <p className="text-[11px] text-[#A59B91]">
                  {product.collectionTag} · {product.weight}
                </p>
                <h3 className="mt-0.5 font-display text-xl font-medium leading-snug text-[#FCF8F2]">
                  {product.title}
                </h3>
                <p className="mt-1 font-mono text-lg font-medium text-amber-200 tabular-nums">
                  {formatCOP(product.priceCents)}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="sm:col-span-7 space-y-5">
              <div className="hidden sm:block pr-8">
                <p className="text-xs text-[#A59B91]">
                  {product.collectionTag} · {product.weight} · {product.burnTime}
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium leading-snug text-[#FCF8F2]">
                  {product.title}
                </h3>
                <p className="mt-2 font-mono text-xl font-medium text-amber-200 tabular-nums">
                  {formatCOP(product.priceCents)}
                </p>
              </div>

              <p className="text-xs leading-relaxed text-[#C4BAB0]">
                {product.description}
              </p>

              {/* Aroma Selection (>=44px mobile touch height) */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#EDE6DD]">
                  Elige el aroma en cera de soya
                </label>
                <div className="flex flex-wrap gap-2">
                  {WORKSHOP_SCENT_CHOICES.map((scent) => {
                    const active = selectedScent === scent;
                    return (
                      <button
                        key={scent}
                        type="button"
                        onClick={() => setSelectedScent(scent)}
                        className={cn(
                          "min-h-[44px] sm:min-h-[38px] rounded-xl border px-3.5 py-2 text-xs transition-all duration-150",
                          active
                            ? "border-amber-300 bg-amber-300/18 text-amber-100 font-medium"
                            : "border-amber-100/14 bg-white/[0.02] text-[#BDB3A8] hover:border-amber-100/30 hover:text-[#FAF5EC]"
                        )}
                      >
                        {scent}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Subtotal (44px stepper on mobile) */}
              <div className="flex items-center justify-between pt-3 border-t border-amber-100/[0.08]">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#B5ABA0]">Cantidad</span>
                  <div className="inline-flex items-center rounded-xl border border-amber-100/15 bg-white/[0.03]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Restar unidad"
                      className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center text-[#D4CBC1] hover:text-white active:scale-95"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs tabular-nums text-[#FAF5EC]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Sumar unidad"
                      className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center text-[#D4CBC1] hover:text-white active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] text-[#A59B91]">
                    Subtotal
                  </span>
                  <span className="font-mono text-base font-medium text-amber-200 tabular-nums">
                    {formatCOP(subtotal)}
                  </span>
                </div>
              </div>

              {/* Optional Dedication (16px font on mobile prevents iOS Safari auto-zoom) */}
              <div>
                <label
                  htmlFor="candle-note"
                  className="block text-xs font-medium text-[#EDE6DD] mb-1.5"
                >
                  Tarjeta o dedicatoria (opcional)
                </label>
                <input
                  id="candle-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ej. Feliz cumpleaños, con cariño..."
                  className="w-full min-h-[46px] sm:min-h-[42px] rounded-xl border border-amber-100/16 bg-white/[0.03] px-3.5 py-2.5 text-base sm:text-xs text-[#FAF5EC] placeholder:text-[#8E857B] focus:border-amber-300/50 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Thumb-Zone Action Footer */}
        <div className="shrink-0 border-t border-amber-100/[0.09] bg-[#120D0B]/95 px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-5">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => onAddToCart(selectedScent, quantity, note)}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-xs font-semibold text-[#17100B] transition-all duration-150 hover:bg-amber-300 active:scale-[0.98] whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Agregar a mi selección · {formatCOP(subtotal)}</span>
            </button>

            {directOrderUrl && (
              <a
                href={directOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-amber-100/18 bg-white/[0.03] px-5 py-3 text-xs font-medium text-[#FAF5EC] transition-all duration-150 hover:border-amber-200/40 hover:bg-white/[0.07] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-amber-300" />
                <span>Pedir por WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
