import React, { useState, useEffect } from 'react';
import type { Product } from '@/db';
import { useAdminLocale } from './AdminLocaleContext';
import LocaleSwitcher from './LocaleSwitcher';

export default function ProductsManager() {
  const { activeLocale, availableLocales, enabledLocales } = useAdminLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [modalLocaleTab, setModalLocaleTab] = useState<string>(activeLocale);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const defaultImages = [
    { label: 'Pistachio', url: '/assets/pistachio.jpg' },
    { label: 'Chocolate', url: '/assets/chocolate.jpg' },
    { label: 'Raspberry', url: '/assets/raspberry.jpg' },
    { label: 'Vanilla', url: '/assets/vanilla.jpg' },
    { label: 'Mango', url: '/assets/mango.jpg' },
    { label: 'Caramel', url: '/assets/caramel.jpg' },
    { label: 'Matcha', url: '/assets/matcha.jpg' },
    { label: 'Lavender', url: '/assets/lavender.jpg' },
  ];

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (e) {
      console.error('Failed to load products:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOpenAdd = () => {
    setEditingProduct({
      nameRu: '',
      nameEn: '',
      descriptionRu: '',
      descriptionEn: '',
      price: 380,
      category: 'gelato',
      imageUrl: '/assets/pistachio.jpg',
      badgeRu: '',
      badgeEn: '',
      ingredientsRu: '',
      ingredientsEn: '',
      inStock: 1,
      sortOrder: products.length + 1,
    });
    setModalLocaleTab(activeLocale);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct({ ...p });
    setModalLocaleTab(activeLocale);
    setIsModalOpen(true);
  };

  const handleToggleStock = async (p: Product) => {
    const newStock = p.inStock ? 0 : 1;
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inStock: newStock }),
      });
      if (res.ok) {
        setProducts(products.map(item => item.id === p.id ? { ...item, inStock: newStock } : item));
        showToast(newStock ? 'Product enabled' : 'Product disabled');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts(products.filter(item => item.id !== id));
        showToast('Product deleted');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSaving(true);

    try {
      if (editingProduct.id) {
        // Update
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingProduct),
        });
        if (res.ok) {
          const data = await res.json();
          setProducts(products.map(p => p.id === data.product.id ? data.product : p));
          setIsModalOpen(false);
          showToast('Product updated successfully');
        }
      } else {
        // Create
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingProduct),
        });
        if (res.ok) {
          const data = await res.json();
          setProducts([...products, data.product]);
          setIsModalOpen(false);
          showToast('New product created');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter(p => {
    const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
    const matchSearch = (p.nameRu || '').toLowerCase().includes(search.toLowerCase()) ||
                        (p.nameEn || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      {/* Toast */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 999,
            background: 'var(--accent-gold)',
            color: '#0d0f12',
            padding: '12px 20px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', flex: 1, maxWidth: '500px' }}>
          <input
            type="text"
            placeholder="Search by flavor name..."
            className="input-control"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="input-control"
            style={{ width: '180px' }}
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="gelato">Gelato</option>
            <option value="sorbet">Sorbet</option>
            <option value="signature">Signature</option>
            <option value="vegan">Vegan</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <LocaleSwitcher compact />
          <button onClick={handleOpenAdd} className="btn-primary" style={{ padding: '10px 22px', fontSize: '14px' }}>
            <span>+ Add New Product</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading products from Cloudflare D1...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No products found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '14px 18px' }}>IMAGE & FLAVOR</th>
                <th style={{ padding: '14px 18px' }}>CATEGORY</th>
                <th style={{ padding: '14px 18px' }}>PRICE</th>
                <th style={{ padding: '14px 18px' }}>BADGE</th>
                <th style={{ padding: '14px 18px' }}>STATUS</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const name = activeLocale === 'en' ? (p.nameEn || p.nameRu) : p.nameRu;
                const badge = activeLocale === 'en' ? (p.badgeEn || p.badgeRu) : p.badgeRu;

                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <img
                          src={p.imageUrl}
                          alt={p.nameEn}
                          style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: '#fff' }}>{name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{p.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <span style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{p.category}</span>
                    </td>
                    <td style={{ padding: '14px 18px', fontWeight: 700, color: '#fff' }}>
                      {p.price} ₽
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      {badge ? (
                        <span className="badge-pill" style={{ fontSize: '11px', padding: '3px 8px' }}>{badge}</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <button
                        onClick={() => handleToggleStock(p)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: 'none',
                          background: p.inStock ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                          color: p.inStock ? '#34d399' : '#fb7185',
                        }}
                      >
                        {p.inStock ? '● In Stock' : '○ Out of Stock'}
                      </button>
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 'var(--radius-full)',
                            background: 'rgba(244, 63, 94, 0.1)',
                            border: '1px solid rgba(244, 63, 94, 0.2)',
                            color: '#fb7185',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal: Add/Edit Product with Language Switcher */}
      {isModalOpen && editingProduct && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }} />
          <div className="glass-card" style={{ position: 'relative', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', zIndex: 201 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                {editingProduct.id ? 'Edit Product' : 'Add New Gelato Flavor'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Language Switcher inside Product Modal */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '18px', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              {availableLocales
                .filter(l => enabledLocales.includes(l.code))
                .map(loc => {
                  const isTabActive = modalLocaleTab === loc.code;
                  return (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => setModalLocaleTab(loc.code)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '12px',
                        fontWeight: isTabActive ? 700 : 500,
                        border: isTabActive ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                        background: isTabActive ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                        color: isTabActive ? '#fbbf24' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>{loc.flag}</span>
                      <span>{loc.name} ({loc.code.toUpperCase()})</span>
                    </button>
                  );
                })}
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Localized fields based on active tab */}
              {modalLocaleTab === 'en' ? (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Flavor Name (EN) *</label>
                    <input
                      type="text"
                      required
                      className="input-control"
                      placeholder="e.g. Sicilian Bronte Pistachio"
                      value={editingProduct.nameEn || ''}
                      onChange={e => setEditingProduct({ ...editingProduct, nameEn: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Description (EN)</label>
                    <textarea
                      rows={2}
                      className="input-control"
                      placeholder="Rich and velvety texture..."
                      value={editingProduct.descriptionEn || ''}
                      onChange={e => setEditingProduct({ ...editingProduct, descriptionEn: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Badge (EN)</label>
                      <input
                        type="text"
                        placeholder="Bestseller, New..."
                        className="input-control"
                        value={editingProduct.badgeEn || ''}
                        onChange={e => setEditingProduct({ ...editingProduct, badgeEn: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Ingredients (EN)</label>
                      <input
                        type="text"
                        placeholder="Dairy cream, sugar, nuts..."
                        className="input-control"
                        value={editingProduct.ingredientsEn || ''}
                        onChange={e => setEditingProduct({ ...editingProduct, ingredientsEn: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Название вкуса (RU) *</label>
                    <input
                      type="text"
                      required
                      className="input-control"
                      placeholder="например: Сицилийская Фисташка"
                      value={editingProduct.nameRu || ''}
                      onChange={e => setEditingProduct({ ...editingProduct, nameRu: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Описание вкуса (RU)</label>
                    <textarea
                      rows={2}
                      className="input-control"
                      placeholder="Нежное кремовое джелато..."
                      value={editingProduct.descriptionRu || ''}
                      onChange={e => setEditingProduct({ ...editingProduct, descriptionRu: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Бейдж (RU)</label>
                      <input
                        type="text"
                        placeholder="Хит, Новинка, Без сахара..."
                        className="input-control"
                        value={editingProduct.badgeRu || ''}
                        onChange={e => setEditingProduct({ ...editingProduct, badgeRu: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Состав (RU)</label>
                      <input
                        type="text"
                        placeholder="Фермерские сливки, фисташки..."
                        className="input-control"
                        value={editingProduct.ingredientsRu || ''}
                        onChange={e => setEditingProduct({ ...editingProduct, ingredientsRu: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* General non-localized fields */}
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Price (₽) *</label>
                    <input
                      type="number"
                      required
                      className="input-control"
                      value={editingProduct.price || ''}
                      onChange={e => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Category</label>
                    <select
                      className="input-control"
                      value={editingProduct.category || 'gelato'}
                      onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    >
                      <option value="gelato">Gelato</option>
                      <option value="sorbet">Sorbet</option>
                      <option value="signature">Signature</option>
                      <option value="vegan">Vegan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Image URL *</label>
                  <input
                    type="text"
                    required
                    className="input-control"
                    value={editingProduct.imageUrl || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                  />
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Quick assets:</span>
                    {defaultImages.map(img => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setEditingProduct({ ...editingProduct, imageUrl: img.url })}
                        style={{
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '4px',
                          padding: '2px 6px',
                          fontSize: '11px',
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                        }}
                      >
                        {img.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary" style={{ padding: '10px 18px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '10px 24px' }}>
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
