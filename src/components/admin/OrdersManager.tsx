import React, { useState, useEffect } from 'react';
import type { Order } from '@/db';

export default function OrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (e) {
      console.error('Failed to load orders:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      if (res.ok) {
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
        showToast(`Order status updated to "${newStatus}"`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    new: { bg: 'rgba(56, 189, 248, 0.15)', text: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
    confirmed: { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' },
    preparing: { bg: 'rgba(168, 85, 247, 0.15)', text: '#c084fc', border: 'rgba(168, 85, 247, 0.3)' },
    delivering: { bg: 'rgba(234, 88, 12, 0.15)', text: '#fb923c', border: 'rgba(234, 88, 12, 0.3)' },
    completed: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' },
    cancelled: { bg: 'rgba(244, 63, 94, 0.15)', text: '#fb7185', border: 'rgba(244, 63, 94, 0.3)' },
  };

  const filtered = orders.filter(o => filterStatus === 'all' || o.status === filterStatus);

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

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['all', 'new', 'confirmed', 'preparing', 'delivering', 'completed', 'cancelled'].map(st => {
            const active = filterStatus === st;
            return (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '13px',
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  cursor: 'pointer',
                  border: active ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                  background: active ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                  color: active ? '#fbbf24' : 'var(--text-secondary)',
                }}
              >
                {st} ({st === 'all' ? orders.length : orders.filter(o => o.status === st).length})
              </button>
            );
          })}
        </div>

        <button onClick={fetchOrders} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '13px' }}>
          ↻ Refresh
        </button>
      </div>

      {/* Orders Table */}
      <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading orders from D1...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No orders in this category</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '14px 18px' }}>ORDER #</th>
                <th style={{ padding: '14px 18px' }}>CUSTOMER</th>
                <th style={{ padding: '14px 18px' }}>CONTACT</th>
                <th style={{ padding: '14px 18px' }}>TOTAL</th>
                <th style={{ padding: '14px 18px' }}>STATUS</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => {
                const badgeStyle = statusColors[order.status] || statusColors.new;
                return (
                  <tr key={order.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '14px 18px', fontWeight: 700, color: '#fff' }}>
                      {order.orderNumber}
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td style={{ padding: '14px 18px', color: '#fff', fontWeight: 600 }}>
                      {order.customerName}
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <a href={`tel:${order.customerPhone}`} style={{ color: 'var(--accent-gold)' }}>{order.customerPhone}</a>
                      {order.customerEmail && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{order.customerEmail}</div>
                      )}
                    </td>
                    <td style={{ padding: '14px 18px', fontWeight: 800, color: '#fff' }}>
                      {order.totalAmount} ₽
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <select
                        value={order.status}
                        onChange={e => handleStatusChange(order.id, e.target.value)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '12px',
                          fontWeight: 700,
                          background: badgeStyle.bg,
                          color: badgeStyle.text,
                          border: `1px solid ${badgeStyle.border}`,
                          cursor: 'pointer',
                          outline: 'none',
                        }}
                      >
                        <option value="new">New</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="delivering">Delivering</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="btn-secondary"
                        style={{ padding: '6px 14px', fontSize: '12px' }}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div onClick={() => setSelectedOrder(null)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }} />
          <div className="glass-card" style={{ position: 'relative', width: '100%', maxWidth: '560px', padding: '28px', zIndex: 201 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                  Order {selectedOrder.orderNumber}
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </span>
              </div>
              <button onClick={() => setSelectedOrder(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>CUSTOMER INFO</div>
                <div style={{ fontWeight: 700, color: '#fff' }}>{selectedOrder.customerName}</div>
                <div style={{ fontSize: '14px', color: 'var(--accent-gold)' }}>{selectedOrder.customerPhone}</div>
                {selectedOrder.customerEmail && <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{selectedOrder.customerEmail}</div>}
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>DELIVERY ADDRESS</div>
                <div style={{ fontSize: '14px', color: '#fff', fontWeight: 600 }}>{selectedOrder.deliveryAddress}</div>
                {selectedOrder.deliveryNotes && (
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', fontStyle: 'italic' }}>
                    Notes: {selectedOrder.deliveryNotes}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>ORDERED ITEMS</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(() => {
                    try {
                      const items = JSON.parse(selectedOrder.itemsJson);
                      return items.map((it: any, idx: number) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                          <span style={{ color: '#fff' }}>{it.nameRu || it.nameEn} <strong style={{ color: 'var(--accent-gold)' }}>× {it.quantity}</strong></span>
                          <span style={{ fontWeight: 700 }}>{it.total || (it.price * it.quantity)} ₽</span>
                        </div>
                      ));
                    } catch {
                      return <div>Error parsing items</div>;
                    }
                  })()}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '16px', fontWeight: 700 }}>Total:</span>
                <span className="font-display" style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-gold)' }}>
                  {selectedOrder.totalAmount} ₽
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
