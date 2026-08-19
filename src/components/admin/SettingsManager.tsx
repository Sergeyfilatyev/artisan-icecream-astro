import React, { useState, useEffect } from 'react';
import type { Review } from '@/db';
import { useAdminLocale } from './AdminLocaleContext';
import LocaleSwitcher from './LocaleSwitcher';
import ImageUploader from './ImageUploader';

interface SettingField {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'image';
  category: 'hero' | 'story' | 'contacts';
}

export default function SettingsManager() {
  const { activeLocale, availableLocales, enabledLocales } = useAdminLocale();
  const [activeTab, setActiveTab] = useState<'hero' | 'story' | 'reviews' | 'contacts' | 'integrations' | 'modules'>('hero');
  const [settings, setSettings] = useState<Record<string, Record<string, string>>>({});
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modular feature flags
  const [showIntegrationsTab, setShowIntegrationsTab] = useState<boolean>(true);
  const [showReviewsTab, setShowReviewsTab] = useState<boolean>(true);

  // Telegram test state
  const [testingTelegram, setTestingTelegram] = useState(false);

  // Reviews modal state
  const [editingReview, setEditingReview] = useState<Partial<Review> | null>(null);
  const [reviewLocaleTab, setReviewLocaleTab] = useState<string>(activeLocale);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [savingReview, setSavingReview] = useState(false);

  const heroFields: SettingField[] = [
    { key: 'announcement', label: 'Top Announcement Banner', category: 'hero' },
    { key: 'brand_name', label: 'Brand Name', category: 'hero' },
    { key: 'brand_sub', label: 'Brand Subtitle / Origin', category: 'hero' },
    { key: 'hero_badge', label: 'Hero Badge Text', category: 'hero' },
    { key: 'hero_title_prefix', label: 'Hero Title Prefix', category: 'hero' },
    { key: 'hero_title_highlight', label: 'Hero Title Highlighted (Golden)', category: 'hero' },
    { key: 'hero_subtitle', label: 'Hero Subtitle Description', type: 'textarea', category: 'hero' },
    { key: 'hero_btn_primary', label: 'Hero Primary Button Label', category: 'hero' },
    { key: 'hero_btn_secondary', label: 'Hero Secondary Button Label', category: 'hero' },
    { key: 'hero_image', label: 'Hero Main Photography', type: 'image', category: 'hero' },
    { key: 'hero_stat1_value', label: 'Stat 1 Value', category: 'hero' },
    { key: 'hero_stat1_label', label: 'Stat 1 Label', category: 'hero' },
    { key: 'hero_stat2_value', label: 'Stat 2 Value', category: 'hero' },
    { key: 'hero_stat2_label', label: 'Stat 2 Label', category: 'hero' },
    { key: 'hero_stat3_value', label: 'Stat 3 Value', category: 'hero' },
    { key: 'hero_stat3_label', label: 'Stat 3 Label', category: 'hero' },
  ];

  const storyFields: SettingField[] = [
    { key: 'catalog_title', label: 'Catalog Section Title', category: 'story' },
    { key: 'catalog_subtitle', label: 'Catalog Section Subtitle', category: 'story' },
    { key: 'catalog_price_label', label: 'Price Per Unit Label (e.g. per 350ml jar)', category: 'story' },
    { key: 'story_badge', label: 'Story Section Badge', category: 'story' },
    { key: 'story_title', label: 'Story Section Title', category: 'story' },
    { key: 'story_subtitle', label: 'Story Section Subtitle', type: 'textarea', category: 'story' },
    { key: 'story_feat1_icon', label: 'Feature 1 Emoji/Icon', category: 'story' },
    { key: 'story_feat1_title', label: 'Feature 1 Title', category: 'story' },
    { key: 'story_feat1_desc', label: 'Feature 1 Description', type: 'textarea', category: 'story' },
    { key: 'story_feat2_icon', label: 'Feature 2 Emoji/Icon', category: 'story' },
    { key: 'story_feat2_title', label: 'Feature 2 Title', category: 'story' },
    { key: 'story_feat2_desc', label: 'Feature 2 Description', type: 'textarea', category: 'story' },
    { key: 'story_feat3_icon', label: 'Feature 3 Emoji/Icon', category: 'story' },
    { key: 'story_feat3_title', label: 'Feature 3 Title', category: 'story' },
    { key: 'story_feat3_desc', label: 'Feature 3 Description', type: 'textarea', category: 'story' },
    { key: 'story_feat4_icon', label: 'Feature 4 Emoji/Icon', category: 'story' },
    { key: 'story_feat4_title', label: 'Feature 4 Title', category: 'story' },
    { key: 'story_feat4_desc', label: 'Feature 4 Description', type: 'textarea', category: 'story' },
  ];

  const contactFields: SettingField[] = [
    { key: 'phone', label: 'Phone Number', category: 'contacts' },
    { key: 'email', label: 'Contact Email', category: 'contacts' },
    { key: 'address', label: 'Boutique Address', category: 'contacts' },
    { key: 'working_hours', label: 'Opening Hours', category: 'contacts' },
    { key: 'delivery_info', label: 'Delivery Guarantee Note', category: 'contacts' },
    { key: 'footer_tagline', label: 'Footer Brand Tagline', category: 'contacts' },
    { key: 'telegram_url', label: 'Telegram Link', category: 'contacts' },
    { key: 'instagram_url', label: 'Instagram Link', category: 'contacts' },
    { key: 'whatsapp_url', label: 'WhatsApp Link', category: 'contacts' },
  ];

  const reviewSectionFields: SettingField[] = [
    { key: 'reviews_badge', label: 'Reviews Section Badge', category: 'story' },
    { key: 'reviews_title', label: 'Reviews Section Title', category: 'story' },
    { key: 'reviews_subtitle', label: 'Reviews Section Subtitle', category: 'story' },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [settRes, revRes] = await Promise.all([
        fetch('/api/settings').then(r => r.json()),
        fetch('/api/reviews').then(r => r.json()),
      ]);
      if (settRes.settings) {
        const map: Record<string, Record<string, string>> = {};
        for (const [k, v] of Object.entries(settRes.settings)) {
          map[k] = (v as Record<string, string>) || {};
        }
        setSettings(map);

        // Check if integrations are enabled globally in settings
        const integrationsModule = map['module_integrations']?.ru || map['module_integrations']?.default;
        if (integrationsModule !== undefined) {
          setShowIntegrationsTab(integrationsModule === 'true' || integrationsModule === '1');
        }

        const reviewsModule = map['module_reviews']?.ru || map['module_reviews']?.default;
        if (reviewsModule !== undefined) {
          setShowReviewsTab(reviewsModule === 'true' || reviewsModule === '1');
        }
      }
      if (revRes.reviews) setReviews(revRes.reviews);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveField = async (key: string) => {
    const vals = settings[key] || {};
    setSavingKey(key);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          valueRu: vals.ru || vals.default || '',
          valueEn: vals.en || vals.default || '',
          values: vals,
        }),
      });
      if (res.ok) {
        showToast(`Saved "${key}"`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingKey(null);
    }
  };

  const handleChange = (key: string, locale: string, val: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: {
        ...(prev[key] || {}),
        [locale]: val,
        default: val,
      }
    }));
  };

  const handleToggleIntegration = async (key: string, currentValue: string) => {
    const nextVal = (currentValue === 'true' || currentValue === '1') ? 'false' : 'true';
    handleChange(key, 'ru', nextVal);
    handleChange(key, 'en', nextVal);

    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          valueRu: nextVal,
          valueEn: nextVal,
          values: { ru: nextVal, en: nextVal, default: nextVal },
        }),
      });
      showToast(`${key} ${nextVal === 'true' ? 'enabled' : 'disabled'}`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleModule = async (moduleKey: 'module_integrations' | 'module_reviews', isCurrentlyEnabled: boolean) => {
    const nextVal = !isCurrentlyEnabled;
    if (moduleKey === 'module_integrations') setShowIntegrationsTab(nextVal);
    if (moduleKey === 'module_reviews') setShowReviewsTab(nextVal);

    handleChange(moduleKey, 'ru', nextVal ? 'true' : 'false');
    handleChange(moduleKey, 'en', nextVal ? 'true' : 'false');

    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: moduleKey,
          valueRu: nextVal ? 'true' : 'false',
          valueEn: nextVal ? 'true' : 'false',
          values: { ru: nextVal ? 'true' : 'false', en: nextVal ? 'true' : 'false', default: nextVal ? 'true' : 'false' },
        }),
      });
      showToast(`Module updated`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestTelegram = async () => {
    const token = settings['telegram_bot_token']?.ru || settings['telegram_bot_token']?.default || '';
    const chatId = settings['telegram_chat_id']?.ru || settings['telegram_chat_id']?.default || '';

    if (!token || !chatId) {
      alert('Please fill in Bot Token and Chat ID first and save them.');
      return;
    }

    setTestingTelegram(true);
    try {
      const res = await fetch('/api/integrations/test-telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, chatId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('✅ Test message sent to Telegram successfully!');
      } else {
        alert(`Telegram error: ${data.error || 'Failed to send'}`);
      }
    } catch (e: any) {
      alert(`Error: ${e.message}`);
    } finally {
      setTestingTelegram(false);
    }
  };

  // Reviews CRUD
  const handleOpenAddReview = () => {
    setEditingReview({
      authorRu: '',
      authorEn: '',
      roleRu: '',
      roleEn: '',
      textRu: '',
      textEn: '',
      flavorRu: '',
      flavorEn: '',
      avatar: '👩‍💼',
      rating: 5,
      sortOrder: reviews.length + 1,
    });
    setReviewLocaleTab(activeLocale);
    setIsReviewModalOpen(true);
  };

  const handleOpenEditReview = (r: Review) => {
    setEditingReview({ ...r });
    setReviewLocaleTab(activeLocale);
    setIsReviewModalOpen(true);
  };

  const handleDeleteReview = async (id: number) => {
    if (!confirm('Delete this customer review?')) return;
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setReviews(reviews.filter(r => r.id !== id));
        showToast('Review deleted');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    setSavingReview(true);

    try {
      if (editingReview.id) {
        const res = await fetch(`/api/reviews/${editingReview.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingReview),
        });
        if (res.ok) {
          const data = await res.json();
          setReviews(reviews.map(r => r.id === data.review.id ? data.review : r));
          setIsReviewModalOpen(false);
          showToast('Review updated');
        }
      } else {
        const res = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingReview),
        });
        if (res.ok) {
          const data = await res.json();
          setReviews([...reviews, data.review]);
          setIsReviewModalOpen(false);
          showToast('New review added');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingReview(false);
    }
  };

  const renderFieldList = (fields: SettingField[]) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {fields.map(field => {
        const vals = settings[field.key] || {};
        const isSaving = savingKey === field.key;
        const activeLocObj = availableLocales.find(l => l.code === activeLocale);

        return (
          <div key={field.key} className="glass-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>
                  {field.label}
                </span>
                <code style={{ marginLeft: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                  {field.key}
                </code>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => handleSaveField(field.key)}
                  disabled={isSaving}
                  className="btn-primary"
                  style={{ padding: '5px 14px', fontSize: '12px' }}
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>

            {/* Field Input (Image Uploader or Text input) */}
            {field.type === 'image' ? (
              <ImageUploader
                value={vals[activeLocale] || vals['ru'] || vals['en'] || ''}
                onChange={url => {
                  handleChange(field.key, 'ru', url);
                  handleChange(field.key, 'en', url);
                }}
                quickPresets={[
                  { label: 'Default Hero', url: '/assets/hero.jpg' },
                  { label: 'Pistachio', url: '/assets/pistachio.jpg' },
                  { label: 'Chocolate', url: '/assets/chocolate.jpg' },
                ]}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* Locales switcher tabs */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {availableLocales
                    .filter(l => enabledLocales.includes(l.code))
                    .map(loc => {
                      const isSelected = activeLocale === loc.code;
                      const hasValue = Boolean(vals[loc.code]);
                      return (
                        <span
                          key={loc.code}
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: isSelected ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                            color: isSelected ? '#fbbf24' : 'var(--text-muted)',
                            border: isSelected ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid transparent',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>{loc.flag}</span>
                          <span>{loc.code.toUpperCase()}</span>
                          {hasValue && <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#10b981' }} />}
                        </span>
                      );
                    })}
                </div>

                {/* Active Locale Input */}
                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <span>{activeLocObj?.flag}</span>
                    <span style={{ fontWeight: 600 }}>{activeLocObj?.name} ({activeLocale.toUpperCase()}):</span>
                  </div>

                  {field.type === 'textarea' ? (
                    <textarea
                      rows={2}
                      className="input-control"
                      placeholder={`Enter text in ${activeLocObj?.name}...`}
                      value={vals[activeLocale] || ''}
                      onChange={e => handleChange(field.key, activeLocale, e.target.value)}
                    />
                  ) : (
                    <input
                      type="text"
                      className="input-control"
                      placeholder={`Enter text in ${activeLocObj?.name}...`}
                      value={vals[activeLocale] || ''}
                      onChange={e => handleChange(field.key, activeLocale, e.target.value)}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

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

      {/* Navigation Tabs & Locale Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '14px', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('hero')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              border: activeTab === 'hero' ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
              background: activeTab === 'hero' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'hero' ? '#fbbf24' : 'var(--text-secondary)',
            }}
          >
            ✨ Hero & Header
          </button>

          <button
            onClick={() => setActiveTab('story')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              border: activeTab === 'story' ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
              background: activeTab === 'story' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'story' ? '#fbbf24' : 'var(--text-secondary)',
            }}
          >
            🌿 Catalog & Standards
          </button>

          {showReviewsTab && (
            <button
              onClick={() => setActiveTab('reviews')}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                border: activeTab === 'reviews' ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                background: activeTab === 'reviews' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                color: activeTab === 'reviews' ? '#fbbf24' : 'var(--text-secondary)',
              }}
            >
              ⭐ Reviews ({reviews.length})
            </button>
          )}

          <button
            onClick={() => setActiveTab('contacts')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              border: activeTab === 'contacts' ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
              background: activeTab === 'contacts' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'contacts' ? '#fbbf24' : 'var(--text-secondary)',
            }}
          >
            📞 Contacts & Info
          </button>

          {showIntegrationsTab && (
            <button
              onClick={() => setActiveTab('integrations')}
              style={{
                padding: '8px 18px',
                borderRadius: 'var(--radius-full)',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
                border: activeTab === 'integrations' ? '1px solid #10b981' : '1px solid rgba(16, 185, 129, 0.3)',
                background: activeTab === 'integrations' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.05)',
                color: activeTab === 'integrations' ? '#34d399' : '#10b981',
              }}
            >
              🔌 Integrations (Telegram, Mono, NP)
            </button>
          )}

          {/* Module Manager Tab */}
          <button
            onClick={() => setActiveTab('modules')}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              border: activeTab === 'modules' ? '1px solid #818cf8' : '1px dashed var(--border-subtle)',
              background: activeTab === 'modules' ? 'rgba(129, 140, 248, 0.15)' : 'transparent',
              color: activeTab === 'modules' ? '#a5b4fc' : 'var(--text-muted)',
            }}
            title="Configure active features and hide unused panels"
          >
            ⚙️ Modules
          </button>
        </div>

        {/* In-page Locale Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Locale:</span>
          <LocaleSwitcher />
        </div>
      </div>

      {loading ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading settings from Cloudflare D1...
        </div>
      ) : (
        <div style={{ maxWidth: '900px' }}>
          {activeTab === 'hero' && renderFieldList(heroFields)}
          {activeTab === 'story' && renderFieldList(storyFields)}
          {activeTab === 'contacts' && renderFieldList(contactFields)}

          {/* Modules Configuration Tab */}
          {activeTab === 'modules' && (
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>
                  ⚙️ CMS Module Manager
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                  Customize the CMS interface. Turn off modules your client doesn't need to keep the administration panel clean, fast, and simple.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Module 1: External Integrations */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>
                      🔌 External Integrations Module (Telegram, Monobank, Nova Poshta)
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      When disabled, the integrations tab is hidden and the site uses a clean 1-step checkout without payment/delivery choices.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleModule('module_integrations', showIntegrationsTab)}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: 'none',
                      background: showIntegrationsTab ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                      color: showIntegrationsTab ? '#34d399' : 'var(--text-muted)',
                    }}
                  >
                    {showIntegrationsTab ? '● Module Visible' : '○ Module Hidden'}
                  </button>
                </div>

                {/* Module 2: Reviews System */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>
                      ⭐ Customer Testimonials & Reviews
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Allows adding and editing client reviews with ratings, avatars, and favorite flavors.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleModule('module_reviews', showReviewsTab)}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: 'none',
                      background: showReviewsTab ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                      color: showReviewsTab ? '#34d399' : 'var(--text-muted)',
                    }}
                  >
                    {showReviewsTab ? '● Module Visible' : '○ Module Hidden'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && showIntegrationsTab && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* 1. Telegram Bot Integration */}
              <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(14, 165, 233, 0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '28px' }}>✈️</span>
                    <div>
                      <h3 className="font-display" style={{ fontSize: '17px', fontWeight: 800, color: '#fff', margin: 0 }}>
                        Telegram Bot Order Alerts
                      </h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                        Receive instantaneous order notifications directly in your Telegram chat or group
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleIntegration('telegram_enabled', settings['telegram_enabled']?.ru || settings['telegram_enabled']?.default || 'false')}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: 'none',
                      background: (settings['telegram_enabled']?.ru === 'true' || settings['telegram_enabled']?.default === 'true') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                      color: (settings['telegram_enabled']?.ru === 'true' || settings['telegram_enabled']?.default === 'true') ? '#34d399' : 'var(--text-muted)',
                    }}
                  >
                    {(settings['telegram_enabled']?.ru === 'true' || settings['telegram_enabled']?.default === 'true') ? '● Active (Enabled)' : '○ Inactive (Disabled)'}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Telegram Bot Token (from @BotFather)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 7192849102:AAHjKqL93821_Example..."
                      className="input-control"
                      value={settings['telegram_bot_token']?.ru || settings['telegram_bot_token']?.default || ''}
                      onChange={e => handleChange('telegram_bot_token', 'ru', e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Target Chat ID / Channel ID (e.g. your ID from @userinfobot or -100xxx for group)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 192837465 or -100192837465"
                      className="input-control"
                      value={settings['telegram_chat_id']?.ru || settings['telegram_chat_id']?.default || ''}
                      onChange={e => handleChange('telegram_chat_id', 'ru', e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        handleSaveField('telegram_bot_token');
                        handleSaveField('telegram_chat_id');
                      }}
                      className="btn-primary"
                      style={{ padding: '6px 18px', fontSize: '13px' }}
                    >
                      Save Telegram Keys
                    </button>

                    <button
                      type="button"
                      disabled={testingTelegram}
                      onClick={handleTestTelegram}
                      className="btn-secondary"
                      style={{ padding: '6px 16px', fontSize: '13px' }}
                    >
                      {testingTelegram ? 'Testing...' : '🚀 Send Test Notification'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Monobank Acquiring Integration */}
              <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '28px' }}>💳</span>
                    <div>
                      <h3 className="font-display" style={{ fontSize: '17px', fontWeight: 800, color: '#fff', margin: 0 }}>
                        Monobank Acquiring (Online Card / Apple Pay)
                      </h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                        Accept direct card payments and Apple Pay / Google Pay with webhook status sync
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleIntegration('monobank_enabled', settings['monobank_enabled']?.ru || settings['monobank_enabled']?.default || 'false')}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: 'none',
                      background: (settings['monobank_enabled']?.ru === 'true' || settings['monobank_enabled']?.default === 'true') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                      color: (settings['monobank_enabled']?.ru === 'true' || settings['monobank_enabled']?.default === 'true') ? '#34d399' : 'var(--text-muted)',
                    }}
                  >
                    {(settings['monobank_enabled']?.ru === 'true' || settings['monobank_enabled']?.default === 'true') ? '● Active (Enabled)' : '○ Inactive (Disabled)'}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Monobank Merchant Token (X-Token)
                    </label>
                    <input
                      type="password"
                      placeholder="u1_xxxxxxxxxxxxxxxxxxxxxxxx..."
                      className="input-control"
                      value={settings['monobank_token']?.ru || settings['monobank_token']?.default || ''}
                      onChange={e => handleChange('monobank_token', 'ru', e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                    <button
                      type="button"
                      onClick={() => handleSaveField('monobank_token')}
                      className="btn-primary"
                      style={{ padding: '6px 18px', fontSize: '13px' }}
                    >
                      Save Monobank Token
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. Nova Poshta Integration */}
              <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '28px' }}>📦</span>
                    <div>
                      <h3 className="font-display" style={{ fontSize: '17px', fontWeight: 800, color: '#fff', margin: 0 }}>
                        Nova Poshta (Нова Пошта)
                      </h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                        Dynamic branch selector & warehouse lookup at checkout
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleIntegration('novaposhta_enabled', settings['novaposhta_enabled']?.ru || settings['novaposhta_enabled']?.default || 'false')}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: 'none',
                      background: (settings['novaposhta_enabled']?.ru === 'true' || settings['novaposhta_enabled']?.default === 'true') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                      color: (settings['novaposhta_enabled']?.ru === 'true' || settings['novaposhta_enabled']?.default === 'true') ? '#34d399' : 'var(--text-muted)',
                    }}
                  >
                    {(settings['novaposhta_enabled']?.ru === 'true' || settings['novaposhta_enabled']?.default === 'true') ? '● Active (Enabled)' : '○ Inactive (Disabled)'}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Nova Poshta API Key
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 849204928103948201..."
                      className="input-control"
                      value={settings['novaposhta_api_key']?.ru || settings['novaposhta_api_key']?.default || ''}
                      onChange={e => handleChange('novaposhta_api_key', 'ru', e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                    <button
                      type="button"
                      onClick={() => handleSaveField('novaposhta_api_key')}
                      className="btn-primary"
                      style={{ padding: '6px 18px', fontSize: '13px' }}
                    >
                      Save Nova Poshta Key
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div>
              {/* Section titles */}
              <div style={{ marginBottom: '24px' }}>
                <h3 className="font-display" style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>
                  Section Heading
                </h3>
                {renderFieldList(reviewSectionFields)}
              </div>

              {/* Reviews List & Manager */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '32px 0 16px' }}>
                <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>
                  Guest Testimonials
                </h3>
                <button onClick={handleOpenAddReview} className="btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                  + Add Testimonial
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {reviews.map(rev => (
                  <div key={rev.id} className="glass-card" style={{ padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <span style={{ fontSize: '24px' }}>{rev.avatar}</span>
                        <div>
                          <div style={{ fontWeight: 700, color: '#fff' }}>
                            {activeLocale === 'en' ? rev.authorEn : rev.authorRu}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {activeLocale === 'en' ? rev.roleEn : rev.roleRu} &bull;{' '}
                            <span style={{ color: 'var(--accent-gold)' }}>
                              {activeLocale === 'en' ? rev.flavorEn : rev.flavorRu}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleOpenEditReview(rev)} className="btn-secondary" style={{ padding: '4px 10px', fontSize: '12px' }}>Edit</button>
                        <button onClick={() => handleDeleteReview(rev.id)} style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', color: '#fb7185', borderRadius: 'var(--radius-full)', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>Delete</button>
                      </div>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.5 }}>
                      "{activeLocale === 'en' ? rev.textEn : rev.textRu}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Review Modal with Language Tabs */}
      {isReviewModalOpen && editingReview && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div onClick={() => setIsReviewModalOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }} />
          <div className="glass-card" style={{ position: 'relative', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', zIndex: 201 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>
                {editingReview.id ? 'Edit Review' : 'Add New Review'}
              </h3>
              <button onClick={() => setIsReviewModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Language Switcher inside Review Modal */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '18px', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              {availableLocales
                .filter(l => enabledLocales.includes(l.code))
                .map(loc => {
                  const isTabActive = reviewLocaleTab === loc.code;
                  return (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => setReviewLocaleTab(loc.code)}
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

            <form onSubmit={handleSaveReview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {reviewLocaleTab === 'en' ? (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Author Name (EN) *</label>
                    <input required className="input-control" value={editingReview.authorEn || ''} onChange={e => setEditingReview({ ...editingReview, authorEn: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Role/Title (EN)</label>
                    <input className="input-control" value={editingReview.roleEn || ''} onChange={e => setEditingReview({ ...editingReview, roleEn: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Favorite Flavor (EN)</label>
                    <input className="input-control" value={editingReview.flavorEn || ''} onChange={e => setEditingReview({ ...editingReview, flavorEn: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Review Text (EN) *</label>
                    <textarea rows={2} required className="input-control" value={editingReview.textEn || ''} onChange={e => setEditingReview({ ...editingReview, textEn: e.target.value })} />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Имя автора (RU) *</label>
                    <input required className="input-control" value={editingReview.authorRu || ''} onChange={e => setEditingReview({ ...editingReview, authorRu: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Роль / Профессия (RU)</label>
                    <input className="input-control" value={editingReview.roleRu || ''} onChange={e => setEditingReview({ ...editingReview, roleRu: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Любимый вкус (RU)</label>
                    <input className="input-control" value={editingReview.flavorRu || ''} onChange={e => setEditingReview({ ...editingReview, flavorRu: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Текст отзыва (RU) *</label>
                    <textarea rows={2} required className="input-control" value={editingReview.textRu || ''} onChange={e => setEditingReview({ ...editingReview, textRu: e.target.value })} />
                  </div>
                </>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Avatar Emoji</label>
                  <input className="input-control" value={editingReview.avatar || '👩‍💼'} onChange={e => setEditingReview({ ...editingReview, avatar: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Rating (Stars 1-5)</label>
                  <input type="number" min="1" max="5" className="input-control" value={editingReview.rating || 5} onChange={e => setEditingReview({ ...editingReview, rating: Number(e.target.value) })} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsReviewModalOpen(false)} className="btn-secondary" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={savingReview} className="btn-primary" style={{ padding: '8px 20px' }}>
                  {savingReview ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
