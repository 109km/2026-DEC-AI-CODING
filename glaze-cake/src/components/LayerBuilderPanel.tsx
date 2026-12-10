import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Minus, Plus, Trash2 } from 'lucide-react';
import {
  type CakeCrown,
  type CakeLayerConfig,
  type CakeStand,
  type CakeTheme,
  type LayerCategory,
  type SweetnessLevel,
  CROWN_OPTIONS,
  DIAMETER_OPTIONS,
  DRIP_OPTIONS,
  FINISH_OPTIONS,
  FOOD_MATERIALS,
  GARNISH_OPTIONS,
  LAYER_CATEGORIES,
  MATERIAL_BY_ID,
  MAX_LAYERS,
  MIN_LAYERS,
  STAND_OPTIONS,
  SWEETNESS_NOTES,
  THICKNESS_OPTIONS,
} from '../data/cakeData';

interface LayerBuilderPanelProps {
  theme: CakeTheme;
  layers: CakeLayerConfig[];
  selectedLayerId: string;
  onSelectLayer: (id: string) => void;
  onUpdateLayer: (id: string, patch: Partial<CakeLayerConfig>) => void;
  onAddLayer: () => void;
  onDuplicateLayer: (id: string) => void;
  onRemoveLayer: (id: string) => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  crown: CakeCrown;
  onChangeCrown: (crown: CakeCrown) => void;
  sweetness: SweetnessLevel;
  onChangeSweetness: (sweetness: SweetnessLevel) => void;
  stand: CakeStand;
  onChangeStand: (stand: CakeStand) => void;
  quantity: number;
  onChangeQuantity: (qty: number) => void;
  totalPrice: number;
  onAddToBag: () => void;
  justAdded: boolean;
}

export const LayerBuilderPanel: React.FC<LayerBuilderPanelProps> = ({
  theme,
  layers,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer,
  onAddLayer,
  onDuplicateLayer,
  onRemoveLayer,
  onMoveLayer,
  crown,
  onChangeCrown,
  sweetness,
  onChangeSweetness,
  stand,
  onChangeStand,
  quantity,
  onChangeQuantity,
  totalPrice,
  onAddToBag,
  justAdded,
}) => {
  const [activeTab, setActiveTab] = useState<'layers' | 'finish'>('layers');

  const selectedIndex = Math.max(
    0,
    layers.findIndex((l) => l.id === selectedLayerId)
  );
  const activeLayer = layers[selectedIndex] ?? layers[0];

  const materialsForCategory = FOOD_MATERIALS.filter(
    (m) => m.category === activeLayer.category
  );

  const handleCategoryChange = (cat: LayerCategory) => {
    const firstMat = FOOD_MATERIALS.find((m) => m.category === cat);
    if (!firstMat) return;
    onUpdateLayer(activeLayer.id, {
      category: cat,
      materialId: firstMat.id,
      // Give sensible default thickness for compote/crunch vs sponge
      thickness:
        cat === 'compote' || cat === 'crunch' ? 'thin' : activeLayer.thickness,
    });
  };

  return (
    <aside
      className="builder-panel"
      style={{
        background: theme.panelBg,
        borderColor: theme.panelBorder,
        color: theme.textPrimary,
      }}
      aria-label="Cake Layer Configurator"
    >
      {/* Header matching CHURN's "BUILD YOURS · Flavour Name" */}
      <div className="builder-header">
        <div>
          <span className="builder-title">BUILD YOURS</span>
        </div>
        <span className="builder-theme-italic">{theme.name}</span>
      </div>

      {/* Connected segmented mode switcher */}
      <div
        className="builder-mode-switch"
        role="tablist"
        aria-label="Builder sections"
        style={{ background: theme.pillBg }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'layers'}
          className={`mode-tab ${activeTab === 'layers' ? 'is-active' : ''}`}
          style={
            activeTab === 'layers'
              ? { background: theme.pillActiveBg, color: theme.pillActiveText }
              : { color: theme.textPrimary }
          }
          onClick={() => setActiveTab('layers')}
        >
          Layers ({layers.length}/{MAX_LAYERS})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'finish'}
          className={`mode-tab ${activeTab === 'finish' ? 'is-active' : ''}`}
          style={
            activeTab === 'finish'
              ? { background: theme.pillActiveBg, color: theme.pillActiveText }
              : { color: theme.textPrimary }
          }
          onClick={() => setActiveTab('finish')}
        >
          Crown & Stand
        </button>
      </div>

      {activeTab === 'layers' ? (
        <div className="builder-scroll-area">
          {/* Layer Stack Selector (Up to 9 Layers) */}
          <div className="control-block">
            <div className="control-label-row">
              <span className="control-label">
                Layer stack · L{selectedIndex + 1} of {layers.length}
              </span>
              <button
                type="button"
                className="add-layer-btn"
                disabled={layers.length >= MAX_LAYERS}
                onClick={onAddLayer}
                style={{
                  background:
                    layers.length >= MAX_LAYERS ? theme.pillBg : theme.pillActiveBg,
                  color:
                    layers.length >= MAX_LAYERS
                      ? theme.textMuted
                      : theme.pillActiveText,
                }}
              >
                <Plus size={13} />
                <span>{layers.length >= MAX_LAYERS ? 'Max 9' : 'Add layer'}</span>
              </button>
            </div>

            <div className="layer-stack-grid" role="listbox" aria-label="Cake layers from bottom to top">
              {layers.map((layer, idx) => {
                const mat = MATERIAL_BY_ID[layer.materialId];
                const isActive = layer.id === activeLayer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`layer-slot-pill ${isActive ? 'is-active' : ''}`}
                    style={
                      isActive
                        ? {
                            background: theme.pillActiveBg,
                            color: theme.pillActiveText,
                            borderColor: 'transparent',
                          }
                        : {
                            background: theme.pillBg,
                            color: theme.textPrimary,
                            borderColor: theme.panelBorder,
                          }
                    }
                    onClick={() => onSelectLayer(layer.id)}
                    title={`Layer ${idx + 1}: ${mat?.name ?? ''}`}
                  >
                    <span
                      className="layer-swatch-dot"
                      style={{ backgroundColor: mat?.color ?? '#ccc' }}
                    />
                    <span className="layer-slot-num">L{idx + 1}</span>
                    <span className="layer-slot-name">
                      {mat?.shortName ?? 'Layer'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Layer Quick Reorder / Duplicate / Delete Actions */}
            <div className="layer-actions-row">
              <span className="selected-layer-caption" style={{ color: theme.textMuted }}>
                Editing L{selectedIndex + 1} ({selectedIndex === 0 ? 'Base' : selectedIndex === layers.length - 1 ? 'Top' : 'Middle'})
              </span>
              <div className="layer-icon-actions">
                <button
                  type="button"
                  className="mini-icon-btn"
                  style={{ background: theme.pillBg, color: theme.textPrimary }}
                  disabled={selectedIndex >= layers.length - 1}
                  onClick={() => onMoveLayer(activeLayer.id, 'up')}
                  title="Move layer up"
                  aria-label="Move layer up"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="mini-icon-btn"
                  style={{ background: theme.pillBg, color: theme.textPrimary }}
                  disabled={selectedIndex <= 0}
                  onClick={() => onMoveLayer(activeLayer.id, 'down')}
                  title="Move layer down"
                  aria-label="Move layer down"
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="mini-icon-btn"
                  style={{ background: theme.pillBg, color: theme.textPrimary }}
                  disabled={layers.length >= MAX_LAYERS}
                  onClick={() => onDuplicateLayer(activeLayer.id)}
                  title="Duplicate this layer"
                  aria-label="Duplicate layer"
                >
                  <Copy size={12} />
                </button>
                <button
                  type="button"
                  className="mini-icon-btn"
                  style={{ background: theme.pillBg, color: theme.textPrimary }}
                  disabled={layers.length <= MIN_LAYERS}
                  onClick={() => onRemoveLayer(activeLayer.id)}
                  title="Remove this layer"
                  aria-label="Remove layer"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </div>

          {/* 1. Layer Food Category */}
          <div className="control-block">
            <span className="control-label">Layer type</span>
            <div className="seg-row seg-5">
              {LAYER_CATEGORIES.map((cat) => {
                const active = activeLayer.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`seg-btn ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                        : { background: theme.pillBg, color: theme.textPrimary }
                    }
                    onClick={() => handleCategoryChange(cat.id)}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Food Material Selection */}
          <div className="control-block">
            <span className="control-label">Food material</span>
            <div className="material-chip-grid">
              {materialsForCategory.map((mat) => {
                const active = activeLayer.materialId === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    className={`material-chip ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                        : { background: theme.pillBg, color: theme.textPrimary }
                    }
                    onClick={() =>
                      onUpdateLayer(activeLayer.id, { materialId: mat.id })
                    }
                  >
                    <span
                      className="mat-dot"
                      style={{ backgroundColor: mat.color }}
                    />
                    <span className="mat-label">{mat.shortName}</span>
                    <span className="mat-price">+${mat.priceDelta.toFixed(1)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Diameter + Thickness side-by-side */}
          <div className="control-split-row">
            <div className="control-block">
              <span className="control-label">Tier width</span>
              <div className="seg-row seg-3">
                {DIAMETER_OPTIONS.map((d) => {
                  const active = activeLayer.diameter === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      className={`seg-btn ${active ? 'is-active' : ''}`}
                      style={
                        active
                          ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                          : { background: theme.pillBg, color: theme.textPrimary }
                      }
                      onClick={() =>
                        onUpdateLayer(activeLayer.id, { diameter: d.id })
                      }
                    >
                      {d.inches}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="control-block">
              <span className="control-label">Thickness</span>
              <div className="seg-row seg-3">
                {THICKNESS_OPTIONS.map((t) => {
                  const active = activeLayer.thickness === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`seg-btn ${active ? 'is-active' : ''}`}
                      style={
                        active
                          ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                          : { background: theme.pillBg, color: theme.textPrimary }
                      }
                      onClick={() =>
                        onUpdateLayer(activeLayer.id, { thickness: t.id })
                      }
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Outer Edge Finish */}
          <div className="control-block">
            <span className="control-label">Edge finish</span>
            <div className="seg-row seg-5">
              {FINISH_OPTIONS.map((f) => {
                const active = activeLayer.finish === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={`seg-btn ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                        : { background: theme.pillBg, color: theme.textPrimary }
                    }
                    onClick={() =>
                      onUpdateLayer(activeLayer.id, { finish: f.id })
                    }
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Per-layer Drip */}
          <div className="control-block">
            <span className="control-label">Layer drip</span>
            <div className="drip-pill-row">
              {DRIP_OPTIONS.map((dr) => {
                const active = activeLayer.drip === dr.id;
                return (
                  <button
                    key={dr.id}
                    type="button"
                    className={`drip-pill ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                        : { background: theme.pillBg, color: theme.textPrimary }
                    }
                    onClick={() => onUpdateLayer(activeLayer.id, { drip: dr.id })}
                  >
                    {dr.id !== 'none' && (
                      <span
                        className="drip-swatch"
                        style={{ backgroundColor: dr.color }}
                      />
                    )}
                    <span>{dr.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Per-layer Perimeter Garnish */}
          <div className="control-block">
            <span className="control-label">Rim garnish</span>
            <div className="seg-row seg-3">
              {GARNISH_OPTIONS.map((g) => {
                const active = activeLayer.garnish === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`seg-btn ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                        : { background: theme.pillBg, color: theme.textPrimary }
                    }
                    onClick={() =>
                      onUpdateLayer(activeLayer.id, { garnish: g.id })
                    }
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="builder-scroll-area">
          {/* Sweetness Selector (matching CHURN's dynamic note!) */}
          <div className="control-block">
            <span className="control-label">Sweetness profile</span>
            <div className="seg-row seg-3">
              {(['less', 'classic', 'indulgent'] as SweetnessLevel[]).map((lvl) => {
                const active = sweetness === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    className={`seg-btn ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                        : { background: theme.pillBg, color: theme.textPrimary }
                    }
                    onClick={() => onChangeSweetness(lvl)}
                  >
                    {lvl === 'less' ? 'Less' : lvl === 'classic' ? 'Classic' : 'Indulgent'}
                  </button>
                );
              })}
            </div>
            <p className="sweetness-note" style={{ color: theme.textMuted }}>
              {SWEETNESS_NOTES[sweetness]}
            </p>
          </div>

          {/* Cake Stand Pedestal */}
          <div className="control-block">
            <span className="control-label">Serving pedestal</span>
            <div className="seg-row seg-2">
              {STAND_OPTIONS.map((s) => {
                const active = stand === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`seg-btn ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? { background: theme.pillActiveBg, color: theme.pillActiveText }
                        : { background: theme.pillBg, color: theme.textPrimary }
                    }
                    onClick={() => onChangeStand(s.id)}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top Crown Selection (CHURN-style checkbox/radio rows with +price) */}
          <div className="control-block">
            <span className="control-label">Top crown finish</span>
            <div className="crown-list">
              {CROWN_OPTIONS.map((c) => {
                const active = crown === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`crown-row ${active ? 'is-active' : ''}`}
                    style={{
                      background: active ? theme.pillActiveBg : theme.pillBg,
                      color: active ? theme.pillActiveText : theme.textPrimary,
                    }}
                    onClick={() => onChangeCrown(c.id)}
                  >
                    <span className="crown-row-left">
                      <span
                        className={`crown-radio ${active ? 'checked' : ''}`}
                        style={{
                          borderColor: active
                            ? theme.pillActiveText
                            : theme.textMuted,
                        }}
                      />
                      <span>{c.label}</span>
                    </span>
                    <span className="crown-price">+${c.priceDelta.toFixed(2)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Footer CTA Bar matching CHURN */}
      <div
        className="builder-footer"
        style={{ borderTopColor: theme.panelBorder }}
      >
        <div
          className="qty-stepper"
          style={{ background: theme.pillBg, color: theme.textPrimary }}
        >
          <button
            type="button"
            className="qty-btn"
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            aria-label="Decrease quantity"
          >
            <Minus size={14} />
          </button>
          <span className="qty-value">{quantity}</span>
          <button
            type="button"
            className="qty-btn"
            onClick={() => onChangeQuantity(Math.min(12, quantity + 1))}
            aria-label="Increase quantity"
          >
            <Plus size={14} />
          </button>
        </div>

        <button
          type="button"
          className="add-bag-btn"
          style={{ background: theme.accentBg, color: theme.accentText }}
          onClick={onAddToBag}
        >
          <span>{justAdded ? 'ADDED TO BAG' : 'ADD TO BAG'}</span>
          <span className="add-bag-price">
            ${(totalPrice * quantity).toFixed(2)}
          </span>
        </button>
      </div>
    </aside>
  );
};
