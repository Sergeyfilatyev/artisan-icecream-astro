import React, { useState, useEffect } from 'react';
import type { Product } from '@/db';
import { addToCart, getCart, subscribeCart } from '@/lib/cartStore';

interface Props {
  initialProducts: Product[];
  lang: 'ru' | 'en';
  translations: {
    title: string;
    subtitle: string;
    all: string;
    gelato: string;
    sorbet: string;
    signature: string;
    vegan: string;
    addToCart: string;
    inCart: string;
    outOfStock: string;
    pricePer: string;
    currency: string;
  };
}

export default function ProductCatalog({ initialProducts, lang, translations }: Props) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cartQuantities, setCartQuantities] = useState<Record<number, number>>({});
  const [addedAnimationId, setAddedAnimationId] = useState<number | null>(null);

  // Sync cart quantities
  useEffect(() => {
    const updateQtyMap = () => {
      const cart = getCart();
      const map: Record<number, number> = {};
      cart.forEach(item => {
        map[item.id] = item.quantity;
      });
      setCartQuantities(map);
    };

    updateQtyMap();
    const unsub = subscribeCart(updateQtyMap);
    return () => unsub();
  }, []);

  const categories = [
    { id: 'all', label: translations.all },
    { id: 'gelato', label: translations.gelato },
    { id: 'sorbet', label: translations.sorbet },
    { id: 'signature', label: translations.signature },
    { id: 'vegan', label: translations.vegan },
  ];

  const filteredProducts = products.filter(p => {
    if (selectedCategory === 'all') return true;
    return p.category === selectedCategory;
  });

  const handleAddToCart = (p: Product) => {
    addToCart({
      id: p.id,
      slug: p.slug,
      nameRu: p.nameRu,
      nameEn: p.nameEn,
      price: p.price,
      imageUrl: p.imageUrl,
    });
    setAddedAnimationId(p.id);
    setTimeout(() => setAddedAnimationId(null), 700);
  };

  return (
    <section id="catalog" className="section-padding">
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div className="badge-pill" style={{ marginBottom: '14px' }}>
            <span>🍨</span>
            <span>Menu & Selection</span>
          </div>
          <h2 className="font-display" style={{ fontSize: '38px', fontWeight: 800, marginBottom: '12px' }}>
            {translations.title}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', maxWidth: '540px', margin: '0 auto' }}>
            {translations.subtitle}
          </p>
        </div>

        {/* Category Filters */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '44px' }}>
          {categories.map(cat => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  padding: '10px 20px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: active ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                  background: active ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                  color: active ? '#fbbf24' : 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '30px',
          }}
        >
          {filteredProducts.map(product => {
            const name = lang === 'en' ? product.nameEn : product.nameRu;
            const desc = lang === 'en' ? product.descriptionEn : product.descriptionRu;
            const badge = lang === 'en' ? product.badgeEn : product.badgeRu;
            const ingredients = lang === 'en' ? product.ingredientsEn : product.ingredientsRu;
            const qty = cartQuantities[product.id] || 0;
            const isJustAdded = addedAnimationId === product.id;

            return (
              <div
                key={product.id}
                className="glass-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '16px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Image & Badge */}
                <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '16px', aspectRatio: '1/1' }}>
                  <img
                    src={product.imageUrl}
                    alt={name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.5s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.06)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                  {badge && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '11px',
                        fontWeight: 700,
                        background: 'rgba(13, 15, 18, 0.85)',
                        backdropFilter: 'blur(8px)',
                        color: 'var(--accent-gold)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                      }}
                    >
                      {badge}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3
                    className="font-display"
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#fff',
                      marginBottom: '8px',
                      lineHeight: 1.3,
                    }}
                  >
                    {name}
                  </h3>

                  <p
                    style={{
                      fontSize: '13px',
                      lineHeight: 1.5,
                      color: 'var(--text-secondary)',
                      marginBottom: '14px',
                      flex: 1,
                    }}
                  >
                    {desc}
                  </p>

                  {ingredients && (
                    <div
                      style={{
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        padding: '6px 10px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: 'var(--radius-sm)',
                        marginBottom: '16px',
                        borderLeft: '2px solid var(--accent-gold)',
                      }}
                    >
                      <strong style={{ color: 'var(--text-secondary)' }}>{lang === 'en' ? 'Ingredients: ' : 'Состав: '}</strong>
                      {ingredients}
                    </div>
                  )}

                  {/* Price & Add to Cart */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                    <div>
                      <div className="font-display" style={{ fontSize: '22px', fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>
                        {product.price} {translations.currency}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {translations.pricePer}
                      </div>
                    </div>

                    {product.inStock ? (
                      <button
                        onClick={() => handleAddToCart(product)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 16px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: 'none',
                          background: isJustAdded
                            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                            : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                          color: '#0d0f12',
                          boxShadow: '0 3px 12px rgba(245, 158, 11, 0.25)',
                          transform: isJustAdded ? 'scale(1.08)' : 'scale(1)',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" strokeLinecap="round" strokeLinejoin="round">
                          {isJustAdded ? (
                            <polyline points="20 6 9 17 4 12" />
                          ) : (
                            <>
                              <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                            </>
                          )}
                        </svg>
                        <span>
                          {isJustAdded
                            ? (lang === 'en' ? 'Added!' : 'Добавлено!')
                            : qty > 0
                            ? `${translations.inCart} (${qty})`
                            : translations.addToCart}
                        </span>
                      </button>
                    ) : (
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: 'var(--text-muted)',
                          padding: '6px 12px',
                          borderRadius: 'var(--radius-full)',
                          background: 'rgba(255, 255, 255, 0.05)',
                        }}
                      >
                        {translations.outOfStock}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
