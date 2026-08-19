import React from 'react';
import LocaleSwitcher from './LocaleSwitcher';
import { useAdminLocale } from './AdminLocaleContext';

interface Props {
  title: string;
}

export default function AdminHeaderBar({ title }: Props) {
  const { activeLocale, availableLocales } = useAdminLocale();
  const currentLocale = availableLocales.find(l => l.code === activeLocale);

  return (
    <header className="admin-topbar glass-panel" style={{ height: '72px', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <h1 className="admin-topbar-title font-display" style={{ fontSize: '20px', fontWeight: 800, color: '#fff', margin: 0 }}>
          {title}
        </h1>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span>Editing:</span>
          <strong style={{ color: 'var(--accent-gold)' }}>{currentLocale?.flag} {currentLocale?.name}</strong>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Universal Locale Switcher */}
        <LocaleSwitcher />

        <div className="admin-user-pill" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-subtle)', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <span className="user-avatar">👤</span>
          <span className="user-name">admin (Cloudflare D1)</span>
        </div>
      </div>
    </header>
  );
}
