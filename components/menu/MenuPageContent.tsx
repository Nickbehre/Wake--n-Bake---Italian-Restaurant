'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { getMenuForLocation } from '@/lib/utils/menu-filter';
import { toLocalizedCategory, type MenuCategoryPayload } from '@/lib/data/menu-types';
import MenuCategorySection from '@/components/menu/MenuCategorySection';
import MenuPDFButton from '@/components/menu/MenuPDFButton';
import CartDrawer from '@/components/cart/CartDrawer';
import MenuPhotoOverlay from '@/components/menu/MenuPhotoOverlay';
import { SCHIACCIATA_SLOTS, TOGO_SLOTS, type MenuPhotoMap } from '@/lib/data/menu-photos';
import OrderingUnavailable from '@/components/ui/OrderingUnavailable';
import ProductDetailModal from '@/components/menu/ProductDetailModal';
import { useLanguage } from '@/lib/context/LanguageContext';
import { useLocation } from '@/lib/context/LocationContext';
import { ChefHat, ShoppingBag, ChevronDown, MapPin, ArrowRight } from 'lucide-react';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import type { Product } from '@/lib/types/order';

interface MenuPageContentProps {
  /** Server-side opgehaald menu; null als dat niet lukte */
  initialMenu: MenuCategoryPayload[] | null;
  photos: MenuPhotoMap;
}

export default function MenuPageContent({ initialMenu, photos }: MenuPageContentProps) {
  const { t, language } = useLanguage();
  const { locationId, location, otherLocation, switchLocation } = useLocation();
  const photosOnly = location.menuPhotosOnly;
  const schiacciatMenuPhotos = SCHIACCIATA_SLOTS[locationId].map((slot) => photos[slot]);
  const togoMenuPhotos = TOGO_SLOTS.map((slot) => photos[slot]);

  // Menu komt uit Supabase (beheerbaar via het dashboard)
  const [menuData, setMenuData] = useState<MenuCategoryPayload[] | null>(initialMenu);
  const [menuError, setMenuError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/products', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.success) setMenuData(data.categories);
        else throw new Error(data.error);
      })
      // Met het server-side menu al in beeld is een mislukte verversing geen fout
      .catch(() => { if (!cancelled && !initialMenu) setMenuError(true); });
    return () => { cancelled = true; };
  }, [initialMenu]);

  const menuLoading = menuData === null && !menuError;

  // Per-filiaal menu (display only): Xpress toont standaard alleen het to-go menu.
  const visibleSchiacciata = useMemo(() => {
    if (!menuData) return [];
    const localized = menuData
      .filter((c) => c.menu === 'schiacciata')
      .map((c) => toLocalizedCategory(c, language));
    return getMenuForLocation(localized, locationId);
  }, [menuData, language, locationId]);
  const visibleTogo = useMemo(() => {
    if (!menuData) return [];
    const localized = menuData
      .filter((c) => c.menu === 'togo')
      .map((c) => toLocalizedCategory(c, language));
    return getMenuForLocation(localized, locationId);
  }, [menuData, language, locationId]);
  const hasSchiacciata = visibleSchiacciata.length > 0;
  const hasTogo = visibleTogo.length > 0;

  const [schiacciatOverlayOpen, setSchiacciatOverlayOpen] = useState(false);
  const [schiacciatOverlayIndex, setSchiacciatOverlayIndex] = useState(0);
  const [togoOverlayOpen, setTogoOverlayOpen] = useState(false);
  const [togoOverlayIndex, setTogoOverlayIndex] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [showFloatingButtons, setShowFloatingButtons] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'schiacciata' | 'togo' | null>(null);

  // Show floating buttons only after scrolling down
  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingButtons(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!openDropdown) return;
    const handleClick = () => setOpenDropdown(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [openDropdown]);

  const openSchiacciatOverlay = (index: number) => {
    setSchiacciatOverlayIndex(index);
    setSchiacciatOverlayOpen(true);
  };

  const openTogoOverlay = (index: number) => {
    setTogoOverlayIndex(index);
    setTogoOverlayOpen(true);
  };

  const handleProductClick = useCallback((product: Product) => {
    setSelectedProduct(product);
    setProductModalOpen(true);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setOpenDropdown(null);
  };

  const toggleDropdown = (menu: 'schiacciata' | 'togo', e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenDropdown(openDropdown === menu ? null : menu);
  };

  return (
    <div className="min-h-screen bg-flour pt-36 md:pt-40 pb-20">
      {/* Floating Menu Navigation Buttons — appear on scroll (verborgen als er alleen een menukaart is) */}
      {!photosOnly && (
      <AnimatePresence>
        {showFloatingButtons && (
          <>
            {/* Desktop */}
            <div className="fixed left-3 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-3">
              {hasSchiacciata && (
                <motion.button
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  onClick={() => scrollTo('schiacciata-menu')}
                  className="group w-14 h-14 bg-crust text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-110 hover:bg-crust/90"
                  title={t('menuPage.schiacciatMenuTitle')}
                >
                  <ChefHat className="w-6 h-6" />
                </motion.button>
              )}
              {hasTogo && (
                <motion.button
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.05 }}
                  onClick={() => scrollTo('togo-menu')}
                  className="group w-14 h-14 bg-pistachio text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-110 hover:bg-pistachio/90"
                  title={t('menuPage.togoMenuTitle')}
                >
                  <ShoppingBag className="w-6 h-6" />
                </motion.button>
              )}
            </div>

            {/* Mobile */}
            <div className="fixed bottom-24 right-4 z-40 md:hidden flex flex-col gap-2">
              {hasSchiacciata && (
                <motion.button
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  onClick={() => scrollTo('schiacciata-menu')}
                  className="w-12 h-12 bg-crust text-white rounded-full shadow-lg flex items-center justify-center"
                  title={t('menuPage.schiacciatMenuTitle')}
                >
                  <ChefHat className="w-5 h-5" />
                </motion.button>
              )}
              {hasTogo && (
                <motion.button
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.05 }}
                  onClick={() => scrollTo('togo-menu')}
                  className="w-12 h-12 bg-pistachio text-white rounded-full shadow-lg flex items-center justify-center"
                  title={t('menuPage.togoMenuTitle')}
                >
                  <ShoppingBag className="w-5 h-5" />
                </motion.button>
              )}
            </div>
          </>
        )}
      </AnimatePresence>
      )}

      <div className="container mx-auto px-4">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16 mt-4 md:mt-8"
        >
          <SplitTextReveal
            as="h1"
            type="chars"
            immediate
            className="font-comodo text-5xl md:text-7xl mb-6 text-espresso"
          >
            {t('menuPage.title')}
          </SplitTextReveal>
          <SplitTextReveal
            as="p"
            type="lines"
            immediate
            delay={0.3}
            className="text-xl text-espresso/80 max-w-2xl mx-auto font-lato"
          >
            {t('menuPage.subtitle')}
          </SplitTextReveal>
        </motion.div>

        {/* Locatie-banner — maakt direct duidelijk welk filiaal je bekijkt */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-col items-center gap-3 mb-16"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent/10 px-5 py-2">
            <MapPin className="w-4 h-4 text-accent" />
            <span className="font-oswald text-[11px] uppercase tracking-widest text-espresso/55">
              {t('menuPage.viewingMenuOf')}
            </span>
            <span className="font-oswald font-bold text-sm uppercase tracking-wider text-accent">
              {location.name} · {location.address.area}
            </span>
          </div>
          <button
            onClick={() => switchLocation()}
            className="group inline-flex items-center gap-1.5 font-oswald text-xs uppercase tracking-wider text-espresso/50 hover:text-accent transition-colors"
          >
            {t('loc.switchTo')} {otherLocation.shortName}
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.div>

        {photosOnly ? (
          /* ─── Xpress: menukaart als foto, nog niet online te bestellen ─── */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-block font-oswald text-xs uppercase tracking-[0.2em] text-accent mb-4">
              {t('menuPage.photosTag')}
            </span>
            <h2 className="font-comodo text-4xl md:text-5xl text-espresso mb-5">
              {t('menuPage.photosTitle')}
            </h2>
            <p className="font-lato text-lg text-espresso/70 leading-relaxed mb-10">
              {t('menuPage.photosBody')}
            </p>
            <div className="space-y-8 mb-10">
              {schiacciatMenuPhotos.map((photo, i) => (
                <button
                  key={photo.src}
                  onClick={() => openSchiacciatOverlay(i)}
                  aria-label={`${photo.label} — ${t('story.clickToEnlarge')}`}
                  className="relative block w-full aspect-[715/1000] rounded-2xl overflow-hidden shadow-xl cursor-pointer"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    priority={i === 0}
                    className="object-cover"
                    sizes="(max-width: 704px) 100vw, 672px"
                  />
                </button>
              ))}
            </div>
            <div className="flex flex-col items-center gap-5">
              <MenuPDFButton />
              <button
                onClick={() => switchLocation('original')}
                className="inline-flex items-center gap-3 bg-accent text-white font-oswald font-bold uppercase tracking-wider px-8 py-4 rounded-full transition-all duration-300 hover:shadow-2xl group"
              >
                {t('menuPage.photosCta')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        ) : menuLoading ? (
          /* ─── Menu wordt geladen uit Supabase ─── */
          <div className="max-w-5xl mx-auto space-y-10 animate-pulse" aria-busy="true">
            <div className="h-48 md:h-64 rounded-2xl bg-espresso/10" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="aspect-[4/3] bg-espresso/10" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 w-2/3 bg-espresso/10 rounded" />
                    <div className="h-4 w-full bg-espresso/5 rounded" />
                    <div className="h-10 w-full bg-espresso/5 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : menuError ? (
          <OrderingUnavailable />
        ) : (
        <>

        {/* Sticky Category Navigation */}
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="sticky top-24 z-30 bg-flour/95 backdrop-blur-sm py-4 mb-16 -mx-4 px-4 border-b border-espresso/10"
        >
          <div className="flex flex-wrap justify-center gap-2 md:gap-3 max-w-5xl mx-auto">
            {/* Schiacciata dropdown */}
            {hasSchiacciata && (
            <div className="relative">
              <button
                onClick={(e) => toggleDropdown('schiacciata', e)}
                className="px-4 py-2 bg-crust text-white shadow-sm font-oswald font-bold text-sm uppercase tracking-wider rounded-full whitespace-nowrap flex items-center gap-1.5 hover:bg-crust/80 transition-colors"
              >
                <ChefHat className="w-3.5 h-3.5" />
                Schiacciata
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'schiacciata' ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openDropdown === 'schiacciata' && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-xl border border-espresso/10 overflow-hidden min-w-[200px] z-50"
                  >
                    {visibleSchiacciata.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => scrollTo(cat.id)}
                        className="block w-full text-left px-4 py-2.5 text-sm font-lato text-espresso hover:bg-crust/10 transition-colors"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            )}

            {/* To-Go dropdown */}
            {hasTogo && (
            <div className="relative">
              <button
                onClick={(e) => toggleDropdown('togo', e)}
                className="px-4 py-2 bg-pistachio text-white shadow-sm font-oswald font-bold text-sm uppercase tracking-wider rounded-full whitespace-nowrap flex items-center gap-1.5 hover:bg-pistachio/80 transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                To-Go
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'togo' ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openDropdown === 'togo' && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-xl border border-espresso/10 overflow-hidden min-w-[200px] z-50"
                  >
                    {visibleTogo.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => scrollTo(cat.id)}
                        className="block w-full text-left px-4 py-2.5 text-sm font-lato text-espresso hover:bg-pistachio/10 transition-colors"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            )}

          </div>
        </motion.nav>

        {/* ═══════════════════════════════════════════ */}
        {/* SCHIACCIATA MENU — Made to Order           */}
        {/* ═══════════════════════════════════════════ */}
        {hasSchiacciata && (
        <div id="schiacciata-menu" className="scroll-mt-40">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mb-16 rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => openSchiacciatOverlay(0)}
              className="relative h-48 md:h-64 w-full cursor-pointer group/banner"
            >
              <Image
                src={photos.togo.src}
                alt="Schiacciata Menu"
                fill
                className="object-cover group-hover/banner:scale-[1.02] transition-transform duration-500"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-espresso/80 via-espresso/60 to-espresso/40 group-hover/banner:from-espresso/70 group-hover/banner:via-espresso/50 transition-colors duration-300" />
              <div className="absolute inset-0 flex items-center">
                <div className="px-8 md:px-12 text-left">
                  <span className="inline-flex items-center gap-2 bg-crust text-white font-oswald text-xs md:text-sm uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
                    <ChefHat className="w-4 h-4" />
                    {t('menuPage.schiacciatMenuTag')}
                  </span>
                  <h2 className="font-comodo text-4xl md:text-5xl lg:text-6xl text-white mb-2">
                    {t('menuPage.schiacciatMenuTitle')}
                  </h2>
                  <p className="font-lato text-white/80 text-base md:text-lg max-w-lg">
                    {t('menuPage.schiacciatMenuSubtitle')}
                  </p>
                </div>
              </div>
            </button>
          </motion.div>

          <div className="space-y-24">
            {visibleSchiacciata.map((category) => (
              <MenuCategorySection key={category.id} category={category} onProductClick={handleProductClick} />
            ))}
          </div>
        </div>
        )}

        {/* Divider */}
        {hasSchiacciata && hasTogo && (
        <div className="my-24 flex items-center gap-6">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-espresso/20 to-espresso/20" />
          <span className="text-espresso/30 text-4xl">&#9830;</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent via-espresso/20 to-espresso/20" />
        </div>
        )}

        {/* ═══════════════════════════════════════════ */}
        {/* WAKE N' BAKE MENU — To Go                  */}
        {/* ═══════════════════════════════════════════ */}
        {hasTogo && (
        <div id="togo-menu" className="scroll-mt-40">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mb-16 rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => openTogoOverlay(0)}
              className="relative h-48 md:h-64 w-full cursor-pointer group/banner"
            >
              <Image
                src={photos.coffee.src}
                alt="Wake N' Bake Menu"
                fill
                className="object-cover group-hover/banner:scale-[1.02] transition-transform duration-500"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-espresso/80 via-espresso/60 to-espresso/40 group-hover/banner:from-espresso/70 group-hover/banner:via-espresso/50 transition-colors duration-300" />
              <div className="absolute inset-0 flex items-center">
                <div className="px-8 md:px-12 text-left">
                  <span className="inline-flex items-center gap-2 bg-pistachio text-white font-oswald text-xs md:text-sm uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
                    <ShoppingBag className="w-4 h-4" />
                    {t('menuPage.togoMenuTag')}
                  </span>
                  <h2 className="font-comodo text-4xl md:text-5xl lg:text-6xl text-white mb-2">
                    {t('menuPage.togoMenuTitle')}
                  </h2>
                  <p className="font-lato text-white/80 text-base md:text-lg italic">
                    {t('menuPage.togoMenuSubtitle')}
                  </p>
                </div>
              </div>
            </button>
          </motion.div>

          <div className="space-y-24">
            {visibleTogo.map((category) => (
              <MenuCategorySection key={category.id} category={category} onProductClick={handleProductClick} />
            ))}
          </div>
        </div>
        )}


        {/* Allergen Info */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-24 p-8 md:p-12 bg-gradient-to-br from-mortadella/20 to-flour rounded-2xl text-center"
        >
          <div className="max-w-2xl mx-auto">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <span className="text-2xl">&#9888;&#65039;</span>
            </div>
            <h3 className="font-montserrat font-bold text-2xl mb-4 text-espresso">
              {t('menuPage.allergenTitle')}
            </h3>
            <p className="text-espresso/80 font-lato leading-relaxed">
              {t('menuPage.allergenText')}
            </p>
          </div>
        </motion.div>

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-espresso/70"
        >
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-xs">&#127807;</span>
            <span>{t('menuPage.vegetarian')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-xs">&#127793;</span>
            <span>{t('menuPage.vegan')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-xs">&#127798;&#65039;</span>
            <span>{t('menuPage.spicy')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center text-xs">&#129372;</span>
            <span>{t('menuPage.containsNuts')}</span>
          </div>
        </motion.div>

        {/* Download Menu Button */}
        <div className="mt-16 text-center">
          <MenuPDFButton />
        </div>
        </>
        )}
      </div>

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Schiacciata Menu Photo Overlay */}
      <MenuPhotoOverlay
        isOpen={schiacciatOverlayOpen}
        onClose={() => setSchiacciatOverlayOpen(false)}
        photos={schiacciatMenuPhotos}
        initialIndex={schiacciatOverlayIndex}
      />

      {/* To-Go Menu Photo Overlay */}
      <MenuPhotoOverlay
        isOpen={togoOverlayOpen}
        onClose={() => setTogoOverlayOpen(false)}
        photos={togoMenuPhotos}
        initialIndex={togoOverlayIndex}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
      />
    </div>
  );
}
