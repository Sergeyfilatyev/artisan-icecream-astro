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

  // Delivery & Payment selection
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'novaposhta'>('courier');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'monobank'>('cod');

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
          deliveryMethod,
          paymentMethod,
          items: items.map(item => ({
            id: item.id,
            nameRu: item.nameRu,
            nameEn: item.nameEn,
            name: lang === 'en' ? item.nameEn : item.nameRu,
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

      setOrderNumber(data.order?.orderNumber || 'ORD-NEW');
      clearCart();

      // If online payment (Monobank) returned a paymentUrl, redirect customer to bank page
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
        return;
      }

      setStep('success');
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

      {/* Drawer */}
      <div
        className="glass-card"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '480px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 101,
          borderRadius: 0,
          borderRight: 'none',
          borderTop: 'none',
          borderBottom: 'none',
          padding: 0,
          background: '#12151b',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>🛒</span>
            <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: '#fff', margin: 0 }}>
              {step === 'cart' && (lang === 'en' ? 'Your Gelato Cart' : 'Корзина десертов')}
              {step === 'checkout' && (lang === 'en' ? 'Checkout Order' : 'Оформление заказа')}
              {step === 'success' && (lang === 'en' ? 'Order Confirmed' : 'Заказ принят')}
            </h3>
          </div>
          <button
            onClick={handleClose}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        {/* Free Delivery Bar */}
        {step === 'cart' && items.length > 0 && (
          <div
            style={{
              padding: '12px 24px',
              background: 'rgba(245, 158, 11, 0.08)',
              borderBottom: '1px solid rgba(245, 158, 11, 0.2)',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>✨</span>
            <span style={{ color: 'var(--accent-gold)' }}>
              {neededForFree > 0
                ? (lang === 'en'
                    ? `Add ${neededForFree} ₽ more for free thermo-delivery!`
                    : `Добавьте ещё на ${neededForFree} ₽ для бесплатной термо-доставки!`)
                : (lang === 'en'
                    ? '🎉 You unlocked free thermo-courier delivery!'
                    : '🎉 Вы получили бесплатную доставку в термо-боксе!')}
            </span>
          </div>
        )}

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🍨</div>
                  <p style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>
                    {lang === 'en' ? 'Your cart is empty' : 'Ваша корзина пуста'}
                  </p>
                  <p style={{ fontSize: '13px', maxWidth: '280px', margin: '0 auto 20px' }}>
                    {lang === 'en'
                      ? 'Choose your favorite artisan gelato flavors and build your tasting box.'
                      : 'Выберите любимые вкусы натурального джелато из нашего каталога.'}
                  </p>
                  <button onClick={handleClose} className="btn-secondary" style={{ padding: '10px 24px' }}>
                    {lang === 'en' ? 'Browse Catalog' : 'Перейти в каталог'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {items.map(item => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.nameEn}
                        style={{
                          width: '60px',
                          height: '60px',
                          borderRadius: 'var(--radius-sm)',
                          objectFit: 'cover',
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '14px', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {lang === 'en' ? item.nameEn : item.nameRu}
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--accent-gold)', fontWeight: 600, marginTop: '2px' }}>
                          {item.price} ₽
                        </div>
                      </div>

                      {/* Quantity Controls */}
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

              {/* Delivery method selector */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {lang === 'en' ? 'Delivery Method' : 'Способ доставки'}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('courier')}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: deliveryMethod === 'courier' ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                      background: deliveryMethod === 'courier' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      color: deliveryMethod === 'courier' ? '#fbbf24' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    🚗 {lang === 'en' ? 'Courier Delivery' : 'Курьер до двери'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('novaposhta')}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: deliveryMethod === 'novaposhta' ? '1px solid #ef4444' : '1px solid var(--border-subtle)',
                      background: deliveryMethod === 'novaposhta' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      color: deliveryMethod === 'novaposhta' ? '#f87171' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    📦 {lang === 'en' ? 'Nova Poshta' : 'Нова Пошта'}
                  </button>
                </div>
              </div>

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
                  placeholder="+380 (99) 000-00-00"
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
                  {deliveryMethod === 'novaposhta' 
                    ? (lang === 'en' ? 'City & Branch / Parcel Locker *' : 'Город и отделение / Почтомат Новой Почты *')
                    : (lang === 'en' ? 'Delivery Address *' : 'Адрес доставки (город, улица, дом, кв.) *')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={deliveryMethod === 'novaposhta' ? 'Киев, Отделение №45' : 'ул. Большая Никитская, 24, кв. 12'}
                  className="input-control"
                  value={formData.deliveryAddress}
                  onChange={e => setFormData({ ...formData, deliveryAddress: e.target.value })}
                />
              </div>

              {/* Payment method selector */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  {lang === 'en' ? 'Payment Method' : 'Способ оплаты'}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: paymentMethod === 'cod' ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                      background: paymentMethod === 'cod' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      color: paymentMethod === 'cod' ? '#fbbf24' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    💵 {lang === 'en' ? 'Cash on Delivery' : 'При получении'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('monobank')}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: paymentMethod === 'monobank' ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                      background: paymentMethod === 'monobank' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      color: paymentMethod === 'monobank' ? '#34d399' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    💳 {lang === 'en' ? 'Card / Apple Pay' : 'Monobank / Apple Pay'}
                  </button>
                </div>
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
              <p style={{ fontSize: '14px', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '16px' }}>
                #{orderNumber}
              </p>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '320px', margin: '0 auto 24px' }}>
                {lang === 'en'
                  ? 'Thank you! We will prepare your gelato with temperature preservation and deliver it on time.'
                  : 'Спасибо! Мы бережно упакуем джелато в термо-бокс с сухим льдом и свяжемся для подтверждения доставки.'}
              </p>
              <button onClick={handleClose} className="btn-primary" style={{ padding: '12px 32px' }}>
                {lang === 'en' ? 'Continue Browsing' : 'Отлично, вернуться на сайт'}
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {step !== 'success' && items.length > 0 && (
          <div
            style={{
              padding: '20px 24px',
              borderTop: '1px solid var(--border-subtle)',
              background: 'rgba(0, 0, 0, 0.4)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                {lang === 'en' ? 'Total Amount:' : 'Итоговая стоимость:'}
              </span>
              <span className="font-display" style={{ fontSize: '22px', fontWeight: 800, color: '#fff' }}>
                {totalAmount} ₽
              </span>
            </div>

            {step === 'cart' && (
              <button
                onClick={() => setStep('checkout')}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '15px' }}
              >
                {lang === 'en' ? 'Proceed to Checkout →' : 'Перейти к оформлению →'}
              </button>
            )}

            {step === 'checkout' && (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="btn-secondary"
                  style={{ padding: '14px 20px', fontSize: '14px' }}
                >
                  ←
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={loading}
                  className="btn-primary"
                  style={{ flex: 1, padding: '14px', fontSize: '15px' }}
                >
                  {loading
                    ? (lang === 'en' ? 'Processing...' : 'Оформляем...')
                    : (paymentMethod === 'monobank'
                        ? (lang === 'en' ? 'Pay with Monobank / Apple Pay →' : 'Оплатить через Monobank →')
                        : (lang === 'en' ? 'Confirm Order' : 'Подтвердить заказ'))}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
