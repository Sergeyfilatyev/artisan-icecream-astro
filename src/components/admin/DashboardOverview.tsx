import React, { useState, useEffect } from 'react';
import type { Product, Order } from '@/db';

export default function DashboardOverview() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(r => r.json()),
      fetch('/api/orders').then(r => r.json()),
    ]).then(([prodData, orderData]) => {
      if (prodData.products) setProducts(prodData.products);
      if (orderData.orders) setOrders(orderData.orders);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== 'cancelled' ? o.totalAmount : 0), 0);
  const newOrdersCount = orders.filter(o => o.status === 'new').length;
  const inStockCount = products.filter(p => p.inStock).length;

  return (
    <div>
      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>TOTAL REVENUE</div>
          <div className="font-display" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-gold)' }}>
            {totalRevenue.toLocaleString()} ₽
          </div>
          <div style={{ fontSize: '12px', color: '#34d399', marginTop: '4px' }}>D1 Live Sync</div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>PENDING ORDERS</div>
          <div className="font-display" style={{ fontSize: '28px', fontWeight: 800, color: '#38bdf8' }}>
            {newOrdersCount}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            <a href="/admin/orders" style={{ textDecoration: 'underline' }}>Process orders &rarr;</a>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>ACTIVE FLAVORS</div>
          <div className="font-display" style={{ fontSize: '28px', fontWeight: 800, color: '#fff' }}>
            {inStockCount} <span style={{ fontSize: '16px', color: 'var(--text-muted)' }}>/ {products.length}</span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            <a href="/admin/products" style={{ textDecoration: 'underline' }}>Manage catalog &rarr;</a>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>D1 EDGE REGION</div>
          <div className="font-display" style={{ fontSize: '24px', fontWeight: 800, color: '#a855f7' }}>
            Cloudflare D1
          </div>
          <div style={{ fontSize: '12px', color: '#34d399', marginTop: '4px' }}>⚡ Free Tier (0€ / mo)</div>
        </div>
      </div>

      {/* Quick Launch & Recent Orders */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        {/* Recent Orders List */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: '#fff' }}>Recent Orders</h3>
            <a href="/admin/orders" style={{ fontSize: '13px', color: 'var(--accent-gold)' }}>View all &rarr;</a>
          </div>

          {loading ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>Loading...</div>
          ) : orders.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No orders yet</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {orders.slice(0, 5).map(o => (
                <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>{o.orderNumber} &bull; {o.customerName}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '14px' }}>{o.totalAmount} ₽</div>
                    <span style={{ fontSize: '11px', textTransform: 'capitalize', color: o.status === 'new' ? '#38bdf8' : '#34d399' }}>{o.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Boilerplate Information */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '14px' }}>
            Reusable Astro Template
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
            This CMS architecture is completely decoupled and modular. You can reuse the <code>/src/pages/admin</code>, <code>/src/components/admin</code>, and <code>/src/pages/api</code> directories across any future Astro website.
          </p>

          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: 'var(--radius-sm)', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div>✔️ Edge Cloudflare D1 integration</div>
            <div>✔️ Web Crypto tamper-proof auth</div>
            <div>✔️ Zero heavy dependencies</div>
            <div>✔️ Instant local SQLite preview</div>
          </div>
        </div>
      </div>
    </div>
  );
}
