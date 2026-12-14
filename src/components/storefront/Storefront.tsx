'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { Product, SiteContentMap } from '@/types';

interface StorefrontProps {
  content: SiteContentMap;
  products: Product[];
}

function buildWhatsAppUrl(raw: string | undefined, productTitle: string): string {
  const base = (raw || '').trim() || 'https://wa.me/923001234567';
  const text = `Hi, I want to order ${productTitle} from Khushbooo.`;
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}text=${encodeURIComponent(text)}`;
}

const TEMPLATE_NOTES = {
  top: 'Citrus, Bergamot',
  middle: 'Rose, Jasmine',
  base: 'Amber, Musk',
};

export function Storefront({ content, products }: StorefrontProps) {
  const { cart, addToCart, setIsCheckoutOpen } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const siteName = content.site_name || 'Khushbooo';
  const currency = content.currency_symbol || 'Rs.';

  // Featured product drives the product section, notes and pricing
  const featured: Product | undefined =
    products.find((p) => p.is_featured && p.stock_quantity > 0) ||
    products.find((p) => p.is_featured) ||
    products[0];

  const price = featured ? featured.discount_price || featured.price : 0;
  const originalPrice = featured?.discount_price ? featured.price : null;
  const salePercent = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
  const volumeShort = (featured?.volume || '100ml').split(' ')[0];
  const currencyPrice = `${currency} ${price.toLocaleString()}`;

  const topNotes = featured?.top_notes?.length
    ? featured.top_notes.join(', ')
    : TEMPLATE_NOTES.top;
  const middleNotes = featured?.middle_notes?.length
    ? featured.middle_notes.join(', ')
    : TEMPLATE_NOTES.middle;
  const baseNotes = featured?.base_notes?.length
    ? featured.base_notes.join(', ')
    : TEMPLATE_NOTES.base;

  const whatsappUrl = buildWhatsAppUrl(
    content.social_whatsapp,
    featured?.title || 'perfume'
  );

  const handleAddToCart = () => {
    if (!featured) return;
    addToCart(featured);
  };

  const handleOrderForm = () => {
    if (cart.length > 0) {
      setIsCheckoutOpen(true);
      return;
    }
    handleAddToCart();
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {/* ============================ HEADER ============================ */}
      <header className="site-header">
        <a className="brand" href="#home" aria-label={`${siteName} home`}>
          <span className="brand-mark">♛</span>
          <span>
            <strong>{siteName}</strong>
            <small>PREMIUM PERFUME</small>
          </span>
        </a>
        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          ☰
        </button>
        <nav className={`nav-links${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#shop" onClick={closeMenu}>Shop</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#notes" onClick={closeMenu}>Features</a>
          <a href="#reviews" onClick={closeMenu}>Reviews</a>
          <a href="#faq" onClick={closeMenu}>FAQ</a>
        </nav>
        <a className="button button-small" href="#order">🛒 Buy Now</a>
      </header>

      <main>
        {/* ============================= HERO ============================= */}
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow">— &nbsp; PREMIUM FRAGRANCE &nbsp; —</p>
            <h1>
              Unleash Your
              <br />
              <em>True Essence</em>
            </h1>
            <p className="hero-description">
              {content.hero_description ||
                'A luxurious perfume that defines elegance, boosts confidence and leaves a lasting impression.'}
            </p>
            <div className="hero-actions">
              <button className="button" onClick={handleAddToCart}>
                🛒 Add to Cart
              </button>
              <a className="text-link" href="#order">
                Buy Now&nbsp; →
              </a>
            </div>
            <div className="social-proof">
              <span className="avatar-stack">
                <i>AR</i>
                <i>AK</i>
                <i>HA</i>
              </span>
              <span>
                <b className="stars">★★★★★</b>
                <small>Trusted by fragrance lovers</small>
              </span>
            </div>
          </div>
          <div
            className="hero-art"
            role="img"
            aria-label={`Illustration of a premium black and gold perfume bottle`}
          >
            <div className="glow" />
            <div className="rose">✿</div>
            <div className="bottle bottle-large">
              <div className="cap" />
              <div className="neck" />
              <div className="bottle-body">
                <span className="bottle-crown">♛</span>
                <b>{siteName}</b>
                <small>EAU DE PARFUM</small>
                <strong>{volumeShort}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* =========================== TRUST BAR =========================== */}
        <section className="trust-bar" aria-label="Store benefits">
          <div>
            <span>◇</span>
            <p>
              <b>Premium Quality</b>
              <small>Long Lasting Fragrance</small>
            </p>
          </div>
          <div>
            <span>♧</span>
            <p>
              <b>Free Delivery</b>
              <small>Across Pakistan</small>
            </p>
          </div>
          <div>
            <span>♢</span>
            <p>
              <b>Secure Payment</b>
              <small>Safe &amp; Secure Checkout</small>
            </p>
          </div>
          <div>
            <span>☏</span>
            <p>
              <b>Customer Support</b>
              <small>Here to Help</small>
            </p>
          </div>
        </section>

        {/* ========================= PRODUCT SECTION ========================= */}
        <section className="product-section section-wrap" id="about">
          <div className="product-art">
            <div className="bottle bottle-medium">
              <div className="cap" />
              <div className="neck" />
              <div className="bottle-body">
                <span className="bottle-crown">♛</span>
                <b>{siteName}</b>
                <small>EAU DE PARFUM</small>
                <strong>{volumeShort}</strong>
              </div>
            </div>
          </div>
          <div className="product-copy">
            <p className="eyebrow">— &nbsp; ABOUT THE FRAGRANCE &nbsp; —</p>
            <h2>
              A Perfect Blend
              <br />
              of Luxury <em>&amp; Elegance</em>
            </h2>
            <p>
              {featured?.short_description ||
                content.about_story ||
                'RoyalScents is crafted for those who seek more than just a fragrance — it\'s a statement of class, sophistication and confidence.'}
            </p>
            <div className="price-line">
              <strong>{currencyPrice}</strong>
              {originalPrice && (
                <del>
                  {currency} {originalPrice.toLocaleString()}
                </del>
              )}
              {originalPrice && <span className="sale-tag">{salePercent}% OFF</span>}
            </div>
            <p className="muted">
              {featured?.volume || '100ml'} ·{' '}
              {featured?.category_type === 'attar' ? 'Pure Attar Oil' : 'Eau de Parfum'}
            </p>
            <button className="button" onClick={handleAddToCart}>
              🛒 Add to Cart
            </button>
          </div>
          <div className="notes" id="notes">
            <h3>Fragrance Notes</h3>
            <div className="note">
              <span className="note-icon">🍋</span>
              <p>
                <b>Top Notes</b>
                <small>{topNotes}</small>
              </p>
            </div>
            <div className="note">
              <span className="note-icon">🌹</span>
              <p>
                <b>Middle Notes</b>
                <small>{middleNotes}</small>
              </p>
            </div>
            <div className="note">
              <span className="note-icon">🪵</span>
              <p>
                <b>Base Notes</b>
                <small>{baseNotes}</small>
              </p>
            </div>
          </div>
        </section>

        {/* ======================== PRODUCT CATALOGUE ======================== */}
        {products.length > 0 && (
          <section className="catalogue section-wrap" id="shop">
            <p className="eyebrow centered">— &nbsp; SHOP THE COLLECTION &nbsp; —</p>
            <h2 className="centered">
              Curated Perfumes <em>& Pure Attars.</em>
            </h2>
            <div className="catalogue-grid">
              {products.map((item) => {
                const itemPrice = item.discount_price || item.price;
                const itemOriginal = item.discount_price ? item.price : null;
                const itemOff = itemOriginal
                  ? Math.round(((itemOriginal - itemPrice) / itemOriginal) * 100)
                  : 0;
                const thumb =
                  item.images?.find((img) => img.is_thumbnail)?.image_url ||
                  item.images?.[0]?.image_url ||
                  'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80';
                const soldOut = item.stock_quantity <= 0;

                return (
                  <article className="catalogue-card" key={item.id}>
                    <div className="catalogue-image">
                      <Image
                        src={thumb}
                        alt={item.title}
                        fill
                        sizes="(max-width: 600px) 90vw, (max-width: 850px) 45vw, 30vw"
                        className="object-cover"
                      />
                      {soldOut && <span className="sold-out-tag">Sold Out</span>}
                    </div>
                    <div className="catalogue-info">
                      <span className="catalogue-volume">
                        {item.volume || '100ml'} ·{' '}
                        {item.category_type === 'attar' ? 'Pure Attar Oil' : 'Eau de Parfum'}
                      </span>
                      <h3>{item.title}</h3>
                      <p className="catalogue-desc">{item.short_description}</p>
                      <div className="price-line catalogue-price">
                        <strong>
                          {currency} {itemPrice.toLocaleString()}
                        </strong>
                        {itemOriginal && (
                          <del>
                            {currency} {itemOriginal.toLocaleString()}
                          </del>
                        )}
                        {itemOriginal && <span className="sale-tag">{itemOff}% OFF</span>}
                      </div>
                      <button
                        className="button button-small"
                        disabled={soldOut}
                        onClick={() => addToCart(item)}
                      >
                        {soldOut ? 'Sold Out' : '🛒 Add to Cart'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ============================ REVIEWS ============================ */}
        <section className="reviews section-wrap" id="reviews">
          <p className="eyebrow centered">— &nbsp; WHAT OUR CUSTOMERS SAY &nbsp; —</p>
          <h2 className="centered">
            Real Reviews. Real <em>Satisfaction.</em>
          </h2>
          <div className="review-grid">
            <article className="review-card">
              <div className="review-avatar">AR</div>
              <div>
                <b className="stars">★★★★★</b>
                <p>“Amazing fragrance! Lasts all day. Highly recommended!”</p>
                <small>— Ahmed Raza</small>
              </div>
            </article>
            <article className="review-card">
              <div className="review-avatar">AK</div>
              <div>
                <b className="stars">★★★★★</b>
                <p>“Premium quality and great packaging. Will definitely buy again!”</p>
                <small>— Ayesha Khan</small>
              </div>
            </article>
            <article className="review-card">
              <div className="review-avatar">HA</div>
              <div>
                <b className="stars">★★★★★</b>
                <p>“Best perfume I&apos;ve ever used. Worth every rupee!”</p>
                <small>— Hassan Ali</small>
              </div>
            </article>
          </div>
        </section>

        {/* ========================== FAQ / GIFT / NEWS ========================== */}
        <section className="bottom-grid section-wrap">
          <div className="faq" id="faq">
            <h3>Frequently Asked Questions</h3>
            <details>
              <summary>How long does the fragrance last?</summary>
              <p>Wear time varies by skin and environment. Add your tested product details here.</p>
            </details>
            <details>
              <summary>Is delivery free?</summary>
              <p>Set your delivery policy here, including any city or order-value conditions.</p>
            </details>
            <details>
              <summary>Can I return the product?</summary>
              <p>Add your store&apos;s return and exchange policy here before publishing.</p>
            </details>
          </div>
          <div className="gift-panel">
            <div className="gift-box">🎁</div>
            <div>
              <h3>
                Order Now &amp; Get
                <br />
                <em>A Special Gift</em>
              </h3>
              <p>Limited time offer!</p>
              <a className="button button-small" href="#order">
                Buy Now →
              </a>
            </div>
          </div>
          <div className="newsletter">
            <h3>Stay Updated</h3>
            <p>Get exclusive offers and updates.</p>
            <form
              id="newsletter-form"
              onSubmit={(event) => {
                event.preventDefault();
                setNewsletterMessage(
                  'Thanks! Connect this form to your email platform to collect subscribers.'
                );
                event.currentTarget.reset();
              }}
            >
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Email address"
                required
              />
              <button className="button button-small" type="submit">
                Subscribe
              </button>
            </form>
            <small id="newsletter-message" aria-live="polite">
              {newsletterMessage}
            </small>
            <div className="social-links">
              {content.social_facebook && (
                <a href={content.social_facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  f
                </a>
              )}
              {content.social_instagram && (
                <a href={content.social_instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  ◎
                </a>
              )}
              {content.social_youtube && (
                <a href={content.social_youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  ▶
                </a>
              )}
              {content.social_tiktok && (
                <a href={content.social_tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                  ♪
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ============================= ORDER ============================= */}
        <section className="order-section" id="order">
          <div>
            <p className="eyebrow">MAKE IT YOUR SIGNATURE</p>
            <h2>
              Find your <em>signature scent.</em>
            </h2>
            <p>
              {featured ? `${featured.title} · ${featured.volume || '100ml'}` : `${siteName} Eau de Parfum · 100ml`}
            </p>
          </div>
          <div className="order-action">
            <strong>{currencyPrice}</strong>
            <a className="button" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Order on WhatsApp →
            </a>
            <button className="text-link order-form-link" onClick={handleOrderForm}>
              or fill the order form →
            </button>
            <small>Cash on Delivery available across Pakistan.</small>
          </div>
        </section>
      </main>

      {/* ============================ FOOTER ============================ */}
      <footer className="site-footer">
        <a className="brand" href="/admin/login" title="Admin login">
          <span className="brand-mark">♛</span>
          <span>
            <strong>{siteName}</strong>
            <small>PREMIUM PERFUME</small>
          </span>
        </a>
        <nav>
          <a href="#home">Home</a>
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
          <a href="#notes">Features</a>
          <a href="#reviews">Reviews</a>
          <a href="#faq">FAQ</a>
        </nav>
        <small suppressHydrationWarning>
          © {new Date().getFullYear()} {siteName}. All rights reserved.
        </small>
      </footer>
    </>
  );
}
