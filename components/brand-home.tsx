'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Flame,
  Sparkles,
  Heart,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
  ArrowRight,
  Sun,
  Moon,
  Wind,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, formatCOP } from '@/lib/utils';
import {
  TenantShell,
  whatsappLinkFor,
  type TenantMeta,
} from './tenant-layout';
import { type ProductItem } from './client-interactions';

interface VelasCandiBespokeHomeProps {
  meta: TenantMeta;
  products?: ProductItem[];
}

const SCENT_PROFILES = [
  {
    id: 'lavanda',
    name: 'Serenidad & Lavanda Silvestre',
    notes: 'Lavanda francesa, manzanilla dulce y cedro blanco',
    moment: 'Para la hora del descanso, lectura nocturna o después de un día ajetreado.',
    burnTime: '45-50 horas',
    icon: Moon,
  },
  {
    id: 'vainilla',
    name: 'Calidez, Vainilla & Canela',
    notes: 'Vainilla bourbon, canela en rama y cáscara de naranja',
    moment: 'Para tardes de café, recibir visitas y crear una atmósfera acogedora.',
    burnTime: '45-50 horas',
    icon: Sun,
  },
  {
    id: 'bosque',
    name: 'Bosque Andino & Eucalipto',
    notes: 'Eucalipto fresco, menta piperita y pino de montaña',
    moment: 'Para despejar la mente, jornadas de concentración o yoga matutino.',
    burnTime: '45-50 horas',
    icon: Wind,
  },
];

export function VelasCandiBespokeHome({ meta, products = [] }: VelasCandiBespokeHomeProps) {
  const [activeScent, setActiveScent] = useState(SCENT_PROFILES[0]);
  const basePath = meta.customDomain ? '' : `/${meta.subdomain}`;

  const ctaWaUrl = whatsappLinkFor(meta, {
    customMessage: `¡Hola Velas Candi! Vi tu vitrina de velas artesanales en El Gato Colectivo. Quisiera consultar sobre el aroma "${activeScent.name}".`,
  });

  return (
    <TenantShell meta={meta} currentPath={basePath || '/'}>
      {/* 1. CANDLE SANCTUARY HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#181210] via-[#221814] to-[#140e0c] text-stone-100 pt-20 pb-24 sm:pt-28 sm:pb-32 border-b border-amber-900/40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(245,158,11,0.2),rgba(255,255,255,0))]" />

        <div className="container relative z-10 max-w-5xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-950/60 border border-amber-500/30 text-amber-300 text-xs font-mono uppercase tracking-widest mb-6">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span>Santiago de Cali · Cera 100% Soya Vegetal</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white max-w-3xl mx-auto leading-tight">
            Luz limpia, aromas botánicos &{' '}
            <span className="italic font-normal bg-gradient-to-r from-amber-200 via-orange-200 to-amber-400 bg-clip-text text-transparent">
              momentos de paz.
            </span>
          </h1>

          <p className="mt-6 text-sm sm:text-base text-stone-300 max-w-2xl mx-auto leading-relaxed">
            Vertidas a mano en Cali con cera vegetal de soya libre de parafina de petróleo, pabilos de algodón ecológico y esencias aromáticas puras. Diseños escultóricos para iluminar tu templo personal.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="bg-amber-600 hover:bg-amber-500 text-white rounded-full min-h-[46px] px-7 text-xs font-bold gap-2 shadow-[0_0_25px_rgba(245,158,11,0.35)]"
            >
              <a href={ctaWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                <span>Pedir velitas por WhatsApp</span>
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-amber-500/30 bg-amber-950/30 text-amber-200 hover:bg-amber-900/40 rounded-full min-h-[46px] px-6 text-xs font-semibold"
            >
              <Link href="#aromas">Guía de aromas</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. SENSORY SCENT PROFILES */}
      <section id="aromas" className="py-16 sm:py-24 bg-[#140e0c] text-stone-100 border-b border-amber-900/30">
        <div className="container max-w-5xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono tracking-widest uppercase text-amber-400 font-semibold block mb-2">
              Aromaterapia del Taller
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Familias Olfativas Diseñadas para Cada Estado
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-stone-400 leading-relaxed">
              Selecciona una familia aromática para conocer sus notas olfativas y el momento del día ideal para encenderla.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {SCENT_PROFILES.map((scent) => {
              const isSelected = activeScent.id === scent.id;
              const Icon = scent.icon;
              return (
                <div
                  key={scent.id}
                  onClick={() => setActiveScent(scent)}
                  className={cn(
                    'cursor-pointer rounded-3xl p-6 sm:p-7 border transition-all flex flex-col justify-between',
                    isSelected
                      ? 'border-amber-500 bg-amber-950/40 shadow-xl shadow-amber-950/50 ring-1 ring-amber-500/40'
                      : 'border-amber-950 bg-stone-950/40 hover:border-amber-800'
                  )}
                >
                  <div>
                    <div className="h-10 w-10 rounded-2xl bg-amber-950/80 text-amber-300 flex items-center justify-center mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-mono text-amber-400 uppercase tracking-wider block mb-1">
                      {scent.burnTime}
                    </span>
                    <h3 className="font-display text-lg font-bold text-white mb-2">
                      {scent.name}
                    </h3>
                    <p className="text-xs text-amber-200/80 font-medium mb-3">
                      Notas: {scent.notes}
                    </p>
                    <p className="text-xs text-stone-400 leading-relaxed">
                      {scent.moment}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SHOWCASE */}
      <section id="catalogo" className="py-16 sm:py-24 bg-[#0e0908] text-stone-100 border-b border-amber-900/30">
        <div className="container max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono tracking-widest uppercase text-amber-400 font-semibold block mb-1">
                Colección en Cera de Soya
              </span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                Velas Escultóricas & Vasos de Lujo
              </h2>
              <p className="text-xs sm:text-sm text-stone-400 mt-1">
                Esculturas con forma de perritos y gatitos dormidos, ramos florales y vasos reutilizables.
              </p>
            </div>
            <Link
              href={`${basePath}/catalogo`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.slice(0, 6).map((prod) => {
              const photo = prod.photos?.[0]?.url || meta.avatarUrl || '/media/vendors/velascandi/vela-mascota.webp';
              const prodWaUrl = whatsappLinkFor(meta, {
                customMessage: `¡Hola Velas Candi! Me interesa encargar la vela "${prod.title}".`,
              });

              return (
                <div
                  key={prod.id}
                  className="rounded-3xl border border-amber-950/60 bg-stone-950/60 overflow-hidden shadow-lg hover:border-amber-700/60 transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-square overflow-hidden bg-stone-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt={prod.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 bg-stone-950/90 border border-amber-500/20 text-amber-200 text-[11px] font-mono px-2.5 py-1 rounded-full">
                      100% Soya Vegetal
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <h3 className="font-display font-bold text-base text-white">
                          {prod.title}
                        </h3>
                        <span className="font-mono font-bold text-sm text-amber-300 shrink-0">
                          {formatCOP(prod.priceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
                        {prod.description || 'Vela artesanal en cera de soya de combustión lenta y sin humo negro.'}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-stone-800">
                      <Button
                        asChild
                        size="sm"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold min-h-[40px] gap-1.5"
                      >
                        <a href={prodWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Pedir por WhatsApp</span>
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. BURN CARE RITUAL */}
      <section className="py-16 sm:py-20 bg-[#160f0d] text-stone-100 border-b border-amber-900/40">
        <div className="container max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl p-8 sm:p-10 bg-amber-950/30 border border-amber-500/20 text-center">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 block mb-2">
              Guía del Taller
            </span>
            <h2 className="font-display text-2xl font-bold text-white mb-4">
              El Ritual del Buen Encendido
            </h2>
            <div className="grid sm:grid-cols-3 gap-6 text-left pt-4">
              <div className="bg-stone-900/60 p-4 rounded-2xl border border-stone-800">
                <span className="font-mono text-xs text-amber-400 font-bold block mb-1">01. La Primera Quemada</span>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Permite que la cera se derrita hasta los bordes del vaso (2 horas) para evitar la formación de túneles.
                </p>
              </div>
              <div className="bg-stone-900/60 p-4 rounded-2xl border border-stone-800">
                <span className="font-mono text-xs text-amber-400 font-bold block mb-1">02. Corta el Pabilo</span>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Recorta el pabilo de algodón a 5 mm antes de cada encendido para una llama limpia y sin chispas.
                </p>
              </div>
              <div className="bg-stone-900/60 p-4 rounded-2xl border border-stone-800">
                <span className="font-mono text-xs text-amber-400 font-bold block mb-1">03. Apagado sin Humo</span>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Sumerge el pabilo suavemente en la cera derretida o cúbrelo con una tapa para no llenar la estancia de humo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </TenantShell>
  );
}
