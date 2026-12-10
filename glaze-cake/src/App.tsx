import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Layers, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import {
  type CakeCrown,
  type CakeLayerConfig,
  type CakeStand,
  type CakeTheme,
  type CakeViewMode,
  type MenuCategory,
  type SweetnessLevel,
  CAKE_THEMES,
  INGREDIENT_STORIES,
  MATERIAL_BY_ID,
  MAX_LAYERS,
  MIN_LAYERS,
  calculateCakePrice,
  createLayerId,
  hydrateThemeLayers,
} from './data/cakeData';
import { CakeStage } from './three/CakeStage';
import { generateStudioSnapshots, type StudioSnapshots } from './three/studioSnapshots';
import {
  DripTransitionCurtain,
  GlazeWordmark,
  HeroDripDivider,
  MeltingFooterWordmark,
} from './components/DripElements';
import { LayerBuilderPanel } from './components/LayerBuilderPanel';
import { type BagItem, CartDrawer } from './components/CartDrawer';

const CAKE_IMAGE_MAP: Record<string, string> = {
  'cherry-velvet': './assets/cake-cherry.jpg',
  'pistachio-silk': './assets/cake-pistachio.jpg',
  'banoffee-hour': './assets/cake-banoffee.jpg',
  'cotton-cloud': './assets/cake-cloud.jpg',
  'ube-moon': './assets/cake-ube.jpg',
  'blackout-malt': './assets/cake-blackout.jpg',
};

const INGREDIENT_IMAGE_MAP: Record<string, string> = {
  'ing-cherry': './assets/ing-cherry.jpg',
  'ing-pistachio': './assets/ing-pistachio.jpg',
  'ing-banana': './assets/ing-banana.jpg',
  'ing-cream': './assets/ing-cream.jpg',
  'ing-ube': './assets/ing-ube.jpg',
  'ing-cocoa': './assets/ing-cocoa.jpg',
};

const MANIFESTO_WORDS =
  'A cake is a slow thing. Layered one crumb at a time, balanced between sponge, cream, and crunch, and worth the long way to the bottom of the plate.'.split(
    ' '
  );

const MARQUEE_ITEMS = [
  { label: 'CHERRY', color: '#E55B70', filled: false },
  { label: 'PISTACHIO', color: '#B5CA8E', filled: false },
  { label: 'BANOFFEE', color: '#E8CC68', filled: true },
  { label: 'CLOUD', color: '#A9CBEE', filled: false },
  { label: 'UBE', color: '#9E78E0', filled: false },
  { label: 'BLACKOUT', color: '#F5EDE0', filled: true },
];

export default function App() {
  const [themeIndex, setThemeIndex] = useState(2); // Open on Banoffee Hour (golden editorial warmth)
  const theme: CakeTheme = CAKE_THEMES[themeIndex];

  const [layers, setLayers] = useState<CakeLayerConfig[]>(() =>
    hydrateThemeLayers(CAKE_THEMES[2])
  );
  const [selectedLayerId, setSelectedLayerId] = useState<string>('');
  const [crown, setCrown] = useState<CakeCrown>(CAKE_THEMES[2].defaultCrown);
  const [stand, setStand] = useState<CakeStand>(CAKE_THEMES[2].defaultStand);
  const [sweetness, setSweetness] = useState<SweetnessLevel>(
    CAKE_THEMES[2].defaultSweetness
  );
  const [viewMode, setViewMode] = useState<CakeViewMode>('whole');
  const [quantity, setQuantity] = useState(1);
  const [pulseKey, setPulseKey] = useState(0);

  // Drip transition curtain state when switching colour worlds
  const [curtainColor, setCurtainColor] = useState(CAKE_THEMES[2].bgPrimary);
  const [curtainActive, setCurtainActive] = useState(false);

  // Menu filtering
  const [menuFilter, setMenuFilter] = useState<MenuCategory>('All');

  // Bag / Cart state
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Toast notification for adding an ingredient layer from below
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Scrolled header separation & scroll-driven manifesto progress
  const [scrolled, setScrolled] = useState(false);
  const [manifestoProgress, setManifestoProgress] = useState(0.35);
  const manifestoRef = useRef<HTMLElement | null>(null);

  // Newsletter form state
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Studio 3D offscreen snapshots for ingredients + empty glass stand
  const [snapshots, setSnapshots] = useState<StudioSnapshots | null>(null);

  useEffect(() => {
    setSelectedLayerId((prev) =>
      layers.some((l) => l.id === prev) ? prev : layers[layers.length - 1]?.id ?? ''
    );
  }, [layers]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setSnapshots(generateStudioSnapshots());
      } catch {
        // Fallback safely if offscreen WebGL is unavailable
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
      if (manifestoRef.current) {
        const rect = manifestoRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const raw = (vh * 0.85 - rect.top) / (rect.height + vh * 0.25);
        setManifestoProgress(Math.max(0.08, Math.min(1, raw)));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const switchTheme = (nextIdx: number, scrollToTop = false) => {
    const safeIdx = ((nextIdx % CAKE_THEMES.length) + CAKE_THEMES.length) % CAKE_THEMES.length;
    const nextTheme = CAKE_THEMES[safeIdx];
    setCurtainColor(nextTheme.dripColor);
    setCurtainActive(true);

    window.setTimeout(() => {
      const nextLayers = hydrateThemeLayers(nextTheme);
      setThemeIndex(safeIdx);
      setLayers(nextLayers);
      setSelectedLayerId(nextLayers[nextLayers.length - 1].id);
      setCrown(nextTheme.defaultCrown);
      setStand(nextTheme.defaultStand);
      setSweetness(nextTheme.defaultSweetness);
      setQuantity(1);
      setPulseKey((k) => k + 1);
      if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 220);

    window.setTimeout(() => {
      setCurtainActive(false);
    }, 760);
  };

  const totalPrice = useMemo(
    () => calculateCakePrice(layers, crown),
    [layers, crown]
  );

  const handleUpdateLayer = (id: string, patch: Partial<CakeLayerConfig>) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setPulseKey((k) => k + 1);
  };

  const handleAddLayer = () => {
    if (layers.length >= MAX_LAYERS) return;
    const top = layers[layers.length - 1];
    // Alternate nicely between cream/sponge/compote so stacking feels curated
    const nextCat =
      top?.category === 'sponge'
        ? 'cream'
        : top?.category === 'cream'
        ? 'compote'
        : 'sponge';
    const nextMat =
      nextCat === 'cream'
        ? 'whipped-mascarpone'
        : nextCat === 'compote'
        ? 'dark-cherry-compote'
        : 'madagascar-vanilla';
    const newLayer: CakeLayerConfig = {
      id: createLayerId(),
      category: nextCat,
      materialId: nextMat,
      diameter: layers.length >= 6 ? 'sm' : top?.diameter ?? 'md',
      thickness: nextCat === 'compote' ? 'thin' : 'classic',
      finish: nextCat === 'cream' ? 'ribbed' : 'smooth',
      drip: 'none',
      garnish: 'none',
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
    setPulseKey((k) => k + 1);
  };

  const handleDuplicateLayer = (id: string) => {
    if (layers.length >= MAX_LAYERS) return;
    const idx = layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const clone: CakeLayerConfig = { ...layers[idx], id: createLayerId() };
    const next = [...layers];
    next.splice(idx + 1, 0, clone);
    setLayers(next);
    setSelectedLayerId(clone.id);
    setPulseKey((k) => k + 1);
  };

  const handleRemoveLayer = (id: string) => {
    if (layers.length <= MIN_LAYERS) return;
    const idx = layers.findIndex((l) => l.id === id);
    const next = layers.filter((l) => l.id !== id);
    setLayers(next);
    const fallback = next[Math.max(0, idx - 1)] ?? next[0];
    if (fallback) setSelectedLayerId(fallback.id);
    setPulseKey((k) => k + 1);
  };

  const handleMoveLayer = (id: string, dir: 'up' | 'down') => {
    const idx = layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const target = dir === 'up' ? idx + 1 : idx - 1;
    if (target < 0 || target >= layers.length) return;
    const next = [...layers];
    [next[idx], next[target]] = [next[target], next[idx]];
    setLayers(next);
    setPulseKey((k) => k + 1);
  };

  const handleAddIngredientAsLayer = (
    materialId: string,
    category: CakeLayerConfig['category']
  ) => {
    const mat = MATERIAL_BY_ID[materialId];
    if (!mat) return;
    if (layers.length >= MAX_LAYERS) {
      // Replace the currently selected layer when at 9 layers
      handleUpdateLayer(selectedLayerId, { category, materialId });
      showToast(`Updated active layer to ${mat.shortName} (at 9-layer max)`);
    } else {
      const top = layers[layers.length - 1];
      const newLayer: CakeLayerConfig = {
        id: createLayerId(),
        category,
        materialId,
        diameter: top?.diameter ?? 'md',
        thickness: category === 'compote' || category === 'crunch' ? 'thin' : 'classic',
        finish: category === 'ganache' || category === 'compote' ? 'glossy' : 'smooth',
        drip: 'none',
        garnish: 'none',
      };
      setLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(newLayer.id);
      setPulseKey((k) => k + 1);
      showToast(`Added Layer ${layers.length + 1}: ${mat.shortName}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddCurrentToBag = () => {
    const item: BagItem = {
      id: `bag-${Date.now()}`,
      name: `${theme.name} Custom`,
      themeColor: theme.bgPrimary,
      layers: layers.map((l) => ({ ...l })),
      crown,
      sweetness,
      unitPrice: totalPrice,
      quantity,
    };
    setBagItems((prev) => [item, ...prev]);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
    setCartOpen(true);
  };

  const handleQuickAddSignature = (sigTheme: CakeTheme) => {
    const sigLayers = hydrateThemeLayers(sigTheme);
    const price = calculateCakePrice(sigLayers, sigTheme.defaultCrown);
    const item: BagItem = {
      id: `bag-${Date.now()}-${sigTheme.id}`,
      name: sigTheme.name,
      themeColor: sigTheme.bgPrimary,
      layers: sigLayers,
      crown: sigTheme.defaultCrown,
      sweetness: sigTheme.defaultSweetness,
      unitPrice: price,
      quantity: 1,
    };
    setBagItems((prev) => [item, ...prev]);
    showToast(`Added ${sigTheme.name} (${sigLayers.length} layers) to box`);
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const filteredThemes =
    menuFilter === 'All'
      ? CAKE_THEMES
      : CAKE_THEMES.filter((t) => t.menuCategory === menuFilter);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const uniqueMaterialsSummary = useMemo(() => {
    const names = Array.from(
      new Set(layers.map((l) => MATERIAL_BY_ID[l.materialId]?.shortName).filter(Boolean))
    );
    return names.slice(0, 3);
  }, [layers]);

  return (
    <div className="glaze-app">
      {/* Liquid Frosting Drip Transition Curtain */}
      <DripTransitionCurtain color={curtainColor} active={curtainActive} />

      {/* Live Toast Feedback */}
      {toastMsg && (
        <div className="glaze-toast" role="status" aria-live="polite">
          <Sparkles size={14} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Single-Line Top Navigation */}
      <header
        className={`top-nav ${scrolled ? 'is-scrolled' : ''}`}
        style={{
          color: scrolled ? '#F7F1E7' : theme.textPrimary,
        }}
      >
        <a href="#builder" className="nav-brand" aria-label="GLAZE Home">
          <GlazeWordmark />
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#builder">Builder</a>
          <a href="#menu">Menu</a>
          <a href="#ingredients">Ingredients</a>
          <a href="#visit">Visit</a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-bag-btn"
            style={{
              borderColor: scrolled
                ? 'rgba(247, 241, 231, 0.24)'
                : theme.panelBorder,
              color: scrolled ? '#F7F1E7' : theme.textPrimary,
            }}
            onClick={() => setCartOpen(true)}
            aria-label={`Open cake box (${totalBagCount} items)`}
          >
            <ShoppingBag size={16} />
            {totalBagCount > 0 && (
              <span className="nav-bag-count">{totalBagCount}</span>
            )}
          </button>

          <button
            type="button"
            className="nav-cta-btn"
            style={{
              background: scrolled ? '#F5EDE0' : theme.accentBg,
              color: scrolled ? '#141012' : theme.accentText,
            }}
            onClick={() => setCartOpen(true)}
          >
            ORDER NOW
          </button>
        </div>
      </header>

      {/* SECTION 1: FULL-VIEWPORT COLOR-WORLD 3D HERO & 9-LAYER BUILDER */}
      <section
        id="builder"
        className="hero-stage"
        style={{
          background: `radial-gradient(circle at 48% 46%, ${theme.bgRadial} 0%, ${theme.bgPrimary} 56%, ${theme.bgDeep} 100%)`,
          color: theme.textPrimary,
        }}
      >
        {/* Giant Background Watermark Typography */}
        <div className="hero-watermark" aria-hidden="true">
          <span>{theme.watermark}</span>
        </div>

        <div className="hero-grid">
          {/* Left Editorial Column */}
          <div className="hero-editorial">
            <div className="hero-meta-line" style={{ color: theme.textMuted }}>
              <span className="hero-index-num">{theme.index}</span>
              <span className="hero-meta-dash" style={{ background: theme.textMuted }} />
              <span className="hero-subtitle-text">{theme.subtitle}</span>
            </div>

            <h1 className="hero-title">{theme.name}</h1>

            <p className="hero-tagline">{theme.tagline}</p>

            <p className="hero-description" style={{ color: theme.textMuted }}>
              {theme.description}
            </p>

            {/* Live active ingredients list (plain typographic hierarchy, crisp contrast) */}
            <div className="hero-tasting-list" style={{ color: theme.textMuted }}>
              <span className="hero-layer-readout" style={{ color: theme.textPrimary }}>
                <Layers size={14} />
                {layers.length} / {MAX_LAYERS} layers stacked
              </span>
              <span className="hero-material-summary">
                {uniqueMaterialsSummary.join(' · ')}
              </span>
            </div>

            <div className="hero-price-block">
              <span className="hero-price-label" style={{ color: theme.textMuted }}>
                YOUR BUILD
              </span>
              <span className="hero-price-value">${totalPrice.toFixed(2)}</span>
            </div>

            {/* 3D Cross-Section / Exploded View Control */}
            <div className="view-mode-wrap">
              <span className="view-mode-label" style={{ color: theme.textMuted }}>
                Inspect interior
              </span>
              <div
                className="view-mode-switch"
                role="radiogroup"
                aria-label="3D cake inspection view"
                style={{ background: theme.pillBg, borderColor: theme.panelBorder }}
              >
                {(
                  [
                    { id: 'whole', label: 'Whole' },
                    { id: 'slice', label: 'Slice Cut' },
                    { id: 'exploded', label: 'Exploded' },
                  ] as { id: CakeViewMode; label: string }[]
                ).map((mode) => {
                  const active = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`view-mode-btn ${active ? 'is-active' : ''}`}
                      style={
                        active
                          ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                          : { color: theme.textPrimary }
                      }
                      onClick={() => setViewMode(mode.id)}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center Interactive 3D Cake Stage */}
          <div className="hero-center-stage">
            <CakeStage
              layers={layers}
              crown={crown}
              stand={stand}
              viewMode={viewMode}
              selectedLayerId={selectedLayerId}
              onSelectLayer={setSelectedLayerId}
              theme={theme}
              pulseKey={pulseKey}
            />
          </div>

          {/* Right Glassmorphic 9-Layer Configurator */}
          <div className="hero-builder-col">
            <LayerBuilderPanel
              theme={theme}
              layers={layers}
              selectedLayerId={selectedLayerId}
              onSelectLayer={setSelectedLayerId}
              onUpdateLayer={handleUpdateLayer}
              onAddLayer={handleAddLayer}
              onDuplicateLayer={handleDuplicateLayer}
              onRemoveLayer={handleRemoveLayer}
              onMoveLayer={handleMoveLayer}
              crown={crown}
              onChangeCrown={setCrown}
              sweetness={sweetness}
              onChangeSweetness={setSweetness}
              stand={stand}
              onChangeStand={setStand}
              quantity={quantity}
              onChangeQuantity={setQuantity}
              totalPrice={totalPrice}
              onAddToBag={handleAddCurrentToBag}
              justAdded={justAdded}
            />
          </div>
        </div>

        {/* Bottom Flavour Carousel Bar */}
        <div className="hero-carousel-bar">
          <div className="carousel-controls-row">
            <button
              type="button"
              className="carousel-arrow"
              style={{ borderColor: theme.panelBorder, color: theme.textPrimary }}
              onClick={() => switchTheme(themeIndex - 1)}
              aria-label="Previous signature cake"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="carousel-medallions" role="tablist" aria-label="Signature cake colour worlds">
              {CAKE_THEMES.map((item, idx) => {
                const isCurrent = idx === themeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={item.name}
                    className={`carousel-medallion ${isCurrent ? 'is-active' : ''}`}
                    style={{
                      backgroundColor: item.bgPrimary,
                      borderColor: isCurrent ? theme.textPrimary : 'transparent',
                    }}
                    onClick={() => switchTheme(idx)}
                  >
                    <img
                      src={snapshots?.cakes[item.id] ?? CAKE_IMAGE_MAP[item.id]}
                      alt={item.name}
                      loading="eager"
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="carousel-arrow"
              style={{ borderColor: theme.panelBorder, color: theme.textPrimary }}
              onClick={() => switchTheme(themeIndex + 1)}
              aria-label="Next signature cake"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="carousel-progress-row" style={{ color: theme.textMuted }}>
            <span className="carousel-index-text">
              {theme.index} / 0{CAKE_THEMES.length}
            </span>
            <span className="carousel-progress-track" style={{ background: theme.panelBorder }}>
              <span
                className="carousel-progress-fill"
                style={{
                  width: `${((themeIndex + 1) / CAKE_THEMES.length) * 100}%`,
                  background: theme.textPrimary,
                }}
              />
            </span>
            <span className="carousel-drag-hint">CLICK ANY LAYER OR DRAG TO ORBIT</span>
          </div>
        </div>
      </section>

      {/* MELTING DRIP CURTAIN TRANSITION INTO CREAM MENU */}
      <HeroDripDivider color={theme.dripColor} />

      {/* SECTION 2: ON THE COUNTER — FILTERABLE SIGNATURE CAKES */}
      <section id="menu" className="counter-section">
        <div className="section-container">
          <div className="counter-header">
            <h2 className="extruded-heading">
              ON THE
              <br />
              COUNTER
            </h2>

            <div className="counter-filter-bar">
              <div
                className="filter-pill-group"
                role="tablist"
                aria-label="Filter cakes by flavour family"
              >
                {(['All', 'Fruit', 'Nut', 'Cream', 'Cocoa'] as MenuCategory[]).map(
                  (cat) => {
                    const active = menuFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`filter-pill ${active ? 'is-active' : ''}`}
                        onClick={() => setMenuFilter(cat)}
                      >
                        {cat}
                      </button>
                    );
                  }
                )}
              </div>

              <a href="#builder" className="counter-sub-link">
                Stack up to 9 custom layers ↑
              </a>
            </div>
          </div>

          <div className="signature-cake-grid">
            {filteredThemes.map((item) => {
              const sigIdx = CAKE_THEMES.findIndex((t) => t.id === item.id);
              const sigPrice = calculateCakePrice(
                hydrateThemeLayers(item),
                item.defaultCrown
              );
              return (
                <article
                  key={item.id}
                  className="signature-card"
                  style={{
                    background: `linear-gradient(165deg, ${item.bgRadial} 0%, ${item.bgPrimary} 55%, ${item.bgDeep} 100%)`,
                    color: item.textPrimary,
                  }}
                >
                  <div className="signature-card-visual">
                    <span className="card-watermark" aria-hidden="true">
                      {item.watermark}
                    </span>
                    <img
                      src={snapshots?.cakes[item.id] ?? CAKE_IMAGE_MAP[item.id]}
                      alt={`${item.name} multi-layer cake`}
                      className="signature-cake-photo is-3d-render"
                      loading="lazy"
                    />
                  </div>

                  <div className="signature-card-body">
                    <div className="signature-card-top">
                      <div>
                        <p
                          className="signature-card-sub"
                          style={{ color: item.textMuted }}
                        >
                          {item.defaultLayers.length} layers · {item.menuCategory}
                        </p>
                        <h3 className="signature-card-title">{item.name}</h3>
                      </div>
                      <span className="signature-card-price">
                        ${sigPrice.toFixed(2)}
                      </span>
                    </div>

                    <p
                      className="signature-card-desc"
                      style={{ color: item.textMuted }}
                    >
                      {item.description}
                    </p>

                    <div className="signature-card-actions">
                      <button
                        type="button"
                        className="card-explore-btn"
                        style={{
                          borderColor: item.panelBorder,
                          color: item.textPrimary,
                        }}
                        onClick={() => switchTheme(sigIdx, true)}
                      >
                        CUSTOMIZE LAYERS
                      </button>
                      <button
                        type="button"
                        className="card-add-btn"
                        style={{
                          background: item.accentBg,
                          color: item.accentText,
                        }}
                        onClick={() => handleQuickAddSignature(item)}
                      >
                        ADD <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: WHAT GOES IN — REAL FOOD MATERIALS GRID */}
      <section id="ingredients" className="ingredients-section">
        <div className="section-container">
          <div className="ingredients-header">
            <h2 className="ingredients-heading">WHAT GOES IN.</h2>
            <p className="ingredients-intro">
              Real fruit compotes, roasted Sicilian nuts, cold-whipped mascarpone, and single-origin cacao. Click any food material to stack it directly into your custom cake.
            </p>
          </div>

          <div className="ingredients-grid">
            {INGREDIENT_STORIES.map((ing) => (
              <button
                key={ing.id}
                type="button"
                className="ingredient-card"
                style={{
                  backgroundColor: ing.bgColor,
                  color: ing.textColor,
                }}
                onClick={() =>
                  handleAddIngredientAsLayer(ing.materialId, ing.category)
                }
              >
                <img
                  src={INGREDIENT_IMAGE_MAP[ing.id]}
                  onError={(e) => {
                    const fallback = snapshots?.ingredients[ing.id];
                    if (fallback && e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                      e.currentTarget.classList.add('is-fallback-3d');
                    }
                  }}
                  alt={ing.title}
                  className="ingredient-photo"
                  loading="lazy"
                />

                <span className="ingredient-bg-num" aria-hidden="true">
                  {ing.index}
                </span>

                <div className="ingredient-card-copy">
                  <h3>{ing.title}</h3>
                  <p>{ing.description}</p>
                  <span className="ingredient-add-cue">
                    Add as layer in builder →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: FLAVOUR MARQUEE + SCROLL WORD-FILL MANIFESTO */}
      <section className="manifesto-section" ref={manifestoRef}>
        <div className="marquee-band" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee-group">
                {MARQUEE_ITEMS.map((item) => (
                  <React.Fragment key={`${dup}-${item.label}`}>
                    <span
                      className="marquee-drop"
                      style={{ backgroundColor: item.color }}
                    />
                    <span
                      className={`marquee-word ${item.filled ? 'is-filled' : ''}`}
                      style={
                        item.filled
                          ? { color: item.color }
                          : { WebkitTextStrokeColor: item.color }
                      }
                    >
                      {item.label}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="section-container manifesto-layout">
          <div className="manifesto-left-label">
            <span className="manifesto-dot" />
            <span>THE GLAZE</span>
          </div>

          <p className="manifesto-quote" aria-label={MANIFESTO_WORDS.join(' ')}>
            {MANIFESTO_WORDS.map((word, idx) => {
              const threshold = idx / MANIFESTO_WORDS.length;
              const lit = manifestoProgress >= threshold;
              return (
                <span
                  key={idx}
                  className={`manifesto-word ${lit ? 'is-lit' : ''}`}
                >
                  {word}{' '}
                </span>
              );
            })}
          </p>

          <p className="manifesto-side-note">
            Every sponge is baked in small batches behind the counter: real fruit compotes, roasted nuts, cultured buttercream, nothing scooped from a pail. Up to nine custom layers, one heavy stand, zero shortcuts.
          </p>
        </div>
      </section>

      {/* SECTION 5: BE FIRST TO THE NEXT SLICE + MELTING GLAZE FOOTER */}
      <footer id="visit" className="glaze-footer">
        <div className="section-container footer-top-grid">
          <div className="footer-newsletter">
            <h2 className="footer-cta-heading">
              BE FIRST
              <br />
              TO THE
              <br />
              NEXT SLICE.
            </h2>
            <p className="footer-subcopy">
              New seasonal cake worlds land on the first Friday of every month. Get the nine-layer recipe card a week early.
            </p>

            {subscribed ? (
              <p className="footer-subscribed">
                You are on the list. First slice notes arrive next Friday.
              </p>
            ) : (
              <form className="footer-email-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  aria-label="Email address"
                />
                <button type="submit">COUNT ME IN</button>
              </form>
            )}
          </div>

          <div className="footer-stand-preview">
            {snapshots?.emptyStand && (
              <img
                src={snapshots.emptyStand}
                alt="Empty fluted glass cake stand"
                className="footer-empty-stand-img"
              />
            )}
            <p className="footer-stand-caption">
              07 / ??? · THE STAND IS EMPTY. FOR NOW.
            </p>
          </div>

          <div className="footer-info-cols">
            <div>
              <h3>VISIT</h3>
              <p>14 Larder Lane</p>
              <p>Harbourside</p>
              <p>Open the door, follow the butter</p>
            </div>
            <div>
              <h3>HOURS</h3>
              <p>Mon to Thu 11 to 22</p>
              <p>Fri to Sat 11 to 24</p>
              <p>Sun 12 to 20</p>
            </div>
            <div>
              <h3>FOLLOW</h3>
              <a href="#builder">Instagram</a>
              <a href="#menu">TikTok</a>
              <a href="#ingredients">Recipe cards</a>
            </div>
          </div>
        </div>

        {/* Full-Width Dripping Cream Wordmark */}
        <div className="section-container">
          <MeltingFooterWordmark />
          <div className="footer-legal-row">
            <span>© 2026 GLAZE CAKE PARLOUR · NINE-LAYER ATELIER</span>
            <span>NINE LAYERS TALL. EVERY CRUMB EARNED.</span>
          </div>
        </div>
      </footer>

      {/* Slide-out Bag Drawer */}
      <CartDrawer
        open={cartOpen}
        items={bagItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(id, delta) =>
          setBagItems((prev) =>
            prev
              .map((item) =>
                item.id === id
                  ? { ...item, quantity: item.quantity + delta }
                  : item
              )
              .filter((item) => item.quantity > 0)
          )
        }
        onRemove={(id) =>
          setBagItems((prev) => prev.filter((item) => item.id !== id))
        }
        onClear={() => setBagItems([])}
      />
    </div>
  );
}
