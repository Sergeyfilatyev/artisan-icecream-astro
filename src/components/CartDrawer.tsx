import React, { useState, useEffect } from 'react';
import { getCart, updateQuantity, removeFromCart, clearCart, subscribeCart, type CartItem } from '@/lib/cartStore';

interface Props {
  lang: 'ru' | 'en';
}

export default function CartDrawer({ lang }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    deliveryAddress: '',
    deliveryNotes: '',
  });

  useEffect(() => {
    setItems(getCart());
    const unsub = subscribeCart(() => {
      setItems(getCart());
    });

    const handleOpen = () => {
      setIsOpen(true);
    };

    window.addEventListener('open_cart', handleOpen);
    return () => {
      unsub();
      window.removeEventListener('open_cart', handleOpen);
    };
  }, []);

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeDeliveryThreshold = 2000;
  const neededForFree = freeDeliveryThreshold - totalAmount;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.customerPhone || !formData.deliveryAddress) {
      setError(lang === 'en' ? 'Please fill in all required fields' : 'Пожалуйста, заполните обязательные поля');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          items: items.map(item => ({
            id: item.id,
            nameRu: item.nameRu,
            nameEn: item.nameEn,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity,
          })),
          totalAmount,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit order');
      }

      setOrderNumber(data.orderNumber);
      setStep('success');
      clearCart();
    } catch (err: any) {
      setError(err.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setStep('cart');
      setError(null);
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(6px)',
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Drawer Panel */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '480px',
          height: '100%',
          background: '#12151b',
          borderLeft: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 101,
          animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>🍨</span>
            <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>
              {step === 'cart' && (lang === 'en' ? 'Your Gelato Box' : 'Ваш заказ')}
              {step === 'checkout' && (lang === 'en' ? 'Checkout' : 'Оформление доставки')}
              {step === 'success' && (lang === 'en' ? 'Order Confirmed' : 'Заказ принят')}
            </h3>
          </div>
          <button
            onClick={handleClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '22px',
              cursor: 'pointer',
              padding: '4px',
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🍦</div>
                  <h4 className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
                    {lang === 'en' ? 'Your cart is empty' : 'Корзина пуста'}
                  </h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
                    {lang === 'en' ? 'Add some artisan flavors to start your order' : 'Выберите любимые вкусы джелато из нашего меню'}
                  </p>
                  <button onClick={handleClose} className="btn-primary" style={{ padding: '10px 24px', fontSize: '14px' }}>
                    {lang === 'en' ? 'Browse Menu' : 'Перейти в меню'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Delivery notification */}
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      background: neededForFree <= 0 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.1)',
                      border: neededForFree <= 0 ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(245, 158, 11, 0.2)',
                      fontSize: '12px',
                      color: neededForFree <= 0 ? '#34d399' : '#fbbf24',
                    }}
                  >
                    {neededForFree <= 0
                      ? (lang === 'en' ? '🎉 You have unlocked FREE thermo-box delivery!' : '🎉 Вы получили БЕСПЛАТНУЮ доставку в термобоксе!')
                      : (lang === 'en'
                        ? `Add ${neededForFree} ₽ more to get free chilled delivery`
                        : `Добавьте джелато еще на ${neededForFree} ₽ для бесплатной доставки`)}
                  </div>

                  {/* Items list */}
                  {items.map(item => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        gap: '14px',
                        padding: '12px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.nameRu}
                        style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '4px' }}>
                          {lang === 'en' ? item.nameEn : item.nameRu}
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--accent-gold)', fontWeight: 700 }}>
                          {item.price} ₽
                        </div>
                      </div>

                      {/* Quantity controls */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            background: 'rgba(255, 255, 255, 0.05)',
                            color: '#fff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          -
                        </button>
                        <span style={{ fontSize: '14px', fontWeight: 700, minWidth: '18px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            background: 'rgba(255, 255, 255, 0.05)',
                            color: '#fff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          +
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '4px',
                        }}
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {error && (
                <div style={{ padding: '10px', borderRadius: 'var(--radius-sm)', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#fb7185', fontSize: '13px' }}>
                  {error}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {lang === 'en' ? 'Your Name *' : 'Ваше имя *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? 'Alexander' : 'Александр'}
                  className="input-control"
                  value={formData.customerName}
                  onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {lang === 'en' ? 'Phone Number *' : 'Номер телефона *'}
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+7 (999) 000-00-00"
                  className="input-control"
                  value={formData.customerPhone}
                  onChange={e => setFormData({ ...formData, customerPhone: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {lang === 'en' ? 'Email (for receipt)' : 'Электронная почта (для чека)'}
                </label>
                <input
                  type="email"
                  placeholder="alex@example.com"
                  className="input-control"
                  value={formData.customerEmail}
                  onChange={e => setFormData({ ...formData, customerEmail: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {lang === 'en' ? 'Delivery Address *' : 'Адрес доставки *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? '24 Bolshaya Nikitskaya St, apt 12' : 'ул. Большая Никитская, 24, кв. 12'}
                  className="input-control"
                  value={formData.deliveryAddress}
                  onChange={e => setFormData({ ...formData, deliveryAddress: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {lang === 'en' ? 'Delivery comments / Door code' : 'Пожелания к заказу / код домофона'}
                </label>
                <textarea
                  rows={2}
                  placeholder={lang === 'en' ? 'Door code 45K, please call upon arrival' : 'Домофон 45К, позвонить за 10 минут'}
                  className="input-control"
                  value={formData.deliveryNotes}
                  onChange={e => setFormData({ ...formData, deliveryNotes: e.target.value })}
                />
              </div>
            </form>
          )}

          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: '56px', marginBottom: '16px' }}>🎉</div>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                {lang === 'en' ? 'Order Successfully Placed!' : 'Заказ успешно оформлен!'}
              </h3>
              <div
                style={{
                  display: 'inline-block',
                  padding: '8px 18px',
                  borderRadius: 'var(--radius-full)',
                  background: 'rgba(245, 158, 11, 0.15)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  color: '#fbbf24',
                  fontSize: '16px',
                  fontWeight: 700,
                  margin: '16px 0',
                }}
              >
                № {orderNumber}
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, maxWidth: '340px', margin: '0 auto 28px' }}>
                {lang === 'en'
                  ? 'We have received your order. Our manager will contact you shortly to confirm the express chilled delivery.'
                  : 'Мы получили ваш заказ. Наш менеджер свяжется с вами в течение нескольких минут для подтверждения.'}
              </p>
              <button onClick={handleClose} className="btn-primary" style={{ width: '100%' }}>
                {lang === 'en' ? 'Great, thank you!' : 'Отлично, спасибо!'}
              </button>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {step !== 'success' && items.length > 0 && (
          <div
            style={{
              padding: '20px 24px',
              borderTop: '1px solid var(--border-subtle)',
              background: 'rgba(13, 15, 18, 0.6)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
                {lang === 'en' ? 'Total Amount:' : 'Итого к оплате:'}
              </span>
              <span className="font-display" style={{ fontSize: '24px', fontWeight: 800, color: '#fff' }}>
                {totalAmount} ₽
              </span>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '15px' }}
              >
                <span>{lang === 'en' ? 'Proceed to Checkout' : 'Оформить доставку'}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
                </svg>
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '12px' }}
                >
                  {lang === 'en' ? 'Back' : 'Назад'}
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={loading}
                  className="btn-primary"
                  style={{ flex: 2, padding: '12px' }}
                >
                  {loading ? (lang === 'en' ? 'Placing...' : 'Оформляем...') : (lang === 'en' ? 'Confirm Order' : 'Подтвердить заказ')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
