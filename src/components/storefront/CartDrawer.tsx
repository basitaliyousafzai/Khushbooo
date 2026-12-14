'use client';

import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function CartDrawer() {
  const {
    cart,
    subtotal,
    totalItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    setIsCheckoutOpen,
  } = useCart();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-label="Shopping cart">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#020202]/80 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer panel */}
      <aside className="absolute top-0 right-0 h-full w-full max-w-md bg-[#100d08] border-l border-[#8d6728] shadow-2xl flex flex-col animate-slideIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#5b431c]">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-[#e9b64a]" />
            <div>
              <h3 className="font-serif text-lg text-[#f7f2e9] leading-tight">Your Cart</h3>
              <small className="text-[11px] text-[#a9a092] uppercase tracking-widest">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </small>
            </div>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="p-2 rounded-full border border-[#5b431c] text-[#cfc5b7] hover:text-[#e9b64a] hover:border-[#e9b64a] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
              <span className="text-5xl">🛒</span>
              <p className="font-serif text-lg text-[#f7f2e9]">Your cart is empty</p>
              <p className="text-xs text-[#a9a092]">
                Add a fragrance from the collection to get started.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-2 text-xs uppercase tracking-widest text-[#e9b64a] hover:text-[#f5d071] transition-colors"
              >
                Continue Shopping →
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const price = item.product.discount_price || item.product.price;
              return (
                <div
                  key={item.product.id}
                  className="flex gap-4 p-3 rounded-xl border border-[#45351d] bg-gradient-to-r from-[#17120c] to-[#090807]"
                >
                  <div className="w-16 h-20 rounded-lg overflow-hidden bg-[#2c2115] border border-[#76551f] shrink-0">
                    {item.product.images?.[0]?.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.product.images.find((i) => i.is_thumbnail)?.image_url || item.product.images[0].image_url}
                        alt={item.product.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-serif text-sm text-[#f7f2e9] truncate">
                          {item.product.title}
                        </h4>
                        <small className="text-[10px] uppercase tracking-wider text-[#a9a092]">
                          {item.product.volume || '100ml'}
                        </small>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        aria-label={`Remove ${item.product.title}`}
                        className="p-1 text-[#a9a092] hover:text-red-400 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity stepper */}
                      <div className="flex items-center gap-2 border border-[#5b431c] rounded-full px-1.5 py-0.5">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1 text-[#cfc5b7] hover:text-[#e9b64a] transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs text-[#f7f2e9] font-semibold w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1 text-[#cfc5b7] hover:text-[#e9b64a] transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-serif text-sm text-[#edbd52] font-bold">
                        Rs. {(price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#5b431c] px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-[#a9a092]">Subtotal</span>
              <span className="font-serif text-xl text-[#edbd52] font-bold">
                Rs. {subtotal.toLocaleString()}
              </span>
            </div>
            <p className="text-[10px] text-[#a9a092]">
              Delivery fee is calculated at checkout · Cash on Delivery available
            </p>

            <button
              onClick={handleCheckout}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#f5d071] to-[#d99c25] text-[#15100a] font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:brightness-110 transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={clearCart}
              className="w-full text-[11px] uppercase tracking-widest text-[#a9a092] hover:text-red-400 transition-colors"
            >
              Clear Cart
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
