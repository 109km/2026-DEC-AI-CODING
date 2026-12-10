import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  type CakeCrown,
  type CakeLayerConfig,
  type SweetnessLevel,
  CROWN_OPTIONS,
  DIAMETER_OPTIONS,
  MATERIAL_BY_ID,
} from '../data/cakeData';

export interface BagItem {
  id: string;
  name: string;
  themeColor: string;
  layers: CakeLayerConfig[];
  crown: CakeCrown;
  sweetness: SweetnessLevel;
  unitPrice: number;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((s, item) => s + item.unitPrice * item.quantity, 0);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClear();
      setCheckedOut(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="cart-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Cake order bag">
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <div className="cart-drawer-title">
            <ShoppingBag size={18} />
            <h2>Your cake box</h2>
          </div>
          <button type="button" className="cart-close-btn" onClick={onClose} aria-label="Close bag">
            <X size={18} />
          </button>
        </div>

        {checkedOut ? (
          <div className="cart-confirmed">
            <p className="cart-confirmed-title">In the oven.</p>
            <p className="cart-confirmed-body">
              Our pastry kitchen has your custom layer ticket. Ready for counter pickup at 14 Larder Lane.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-empty">
            <p className="cart-empty-title">Your cake box is empty.</p>
            <p className="cart-empty-body">
              Stack up to nine layers in the builder or pick a signature tower from the counter.
            </p>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {items.map((item) => {
                const crownName =
                  CROWN_OPTIONS.find((c) => c.id === item.crown)?.label ?? item.crown;
                return (
                  <div key={item.id} className="cart-item-card">
                    <div className="cart-item-top">
                      <div className="cart-item-heading">
                        <span
                          className="cart-color-dot"
                          style={{ backgroundColor: item.themeColor }}
                        />
                        <div>
                          <h3>{item.name}</h3>
                          <p className="cart-item-meta">
                            {item.layers.length} layers · {item.sweetness} sweetness · {crownName}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Visual layer recipe breakdown from top to bottom */}
                    <div className="cart-recipe-stack">
                      {[...item.layers].reverse().map((layer, revIdx) => {
                        const layerNum = item.layers.length - revIdx;
                        const mat = MATERIAL_BY_ID[layer.materialId];
                        const diam = DIAMETER_OPTIONS.find((d) => d.id === layer.diameter)?.inches ?? '6"';
                        return (
                          <div key={layer.id} className="cart-recipe-line">
                            <span
                              className="cart-recipe-swatch"
                              style={{ backgroundColor: mat?.color ?? '#888' }}
                            />
                            <span className="cart-recipe-num">L{layerNum}</span>
                            <span className="cart-recipe-mat">{mat?.shortName ?? layer.materialId}</span>
                            <span className="cart-recipe-specs">
                              {diam} · {layer.thickness} · {layer.finish}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="cart-item-bottom">
                      <div className="cart-qty-pill">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <span className="cart-item-price">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-subtotal-row">
                <span>Subtotal</span>
                <span className="cart-subtotal-price">${subtotal.toFixed(2)}</span>
              </div>
              <button type="button" className="cart-checkout-btn" onClick={handleCheckout}>
                Reserve for pickup · ${subtotal.toFixed(2)}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
