import React, { useState } from 'react';
import { useAdminLocale } from './AdminLocaleContext';

interface Props {
  compact?: boolean;
}

export default function LocaleSwitcher({ compact = false }: Props) {
  const { activeLocale, setActiveLocale, availableLocales, enabledLocales, toggleLocale } = useAdminLocale();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
      {/* Locale Buttons */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-full)',
          padding: '3px',
          gap: '2px',
        }}
      >
        {availableLocales
          .filter(loc => enabledLocales.includes(loc.code))
          .map(loc => {
            const isActive = activeLocale === loc.code;
            return (
              <button
                key={loc.code}
                type="button"
                onClick={() => setActiveLocale(loc.code)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: compact ? '4px 10px' : '6px 12px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  fontSize: compact ? '12px' : '13px',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
                  color: isActive ? '#0d0f12' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <span>{loc.flag}</span>
                <span>{loc.code.toUpperCase()}</span>
              </button>
            );
          })}
      </div>

      {/* Add / Manage Locales Button */}
      {!compact && (
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            title="Add or manage languages"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
            }}
          >
            +
          </button>

          {/* Dropdown Menu to toggle languages */}
          {isSettingsOpen && (
            <>
              <div
                onClick={() => setIsSettingsOpen(false)}
                style={{ position: 'fixed', inset: 0, zIndex: 110 }}
              />
              <div
                className="glass-card"
                style={{
                  position: 'absolute',
                  top: '40px',
                  right: 0,
                  width: '220px',
                  padding: '12px',
                  zIndex: 111,
                  boxShadow: 'var(--shadow-lg)',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Enable / Disable Locales
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {availableLocales.map(loc => {
                    const isEnabled = enabledLocales.includes(loc.code);
                    return (
                      <label
                        key={loc.code}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 8px',
                          borderRadius: '6px',
                          background: isEnabled ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
                          cursor: 'pointer',
                          fontSize: '13px',
                          color: '#fff',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>{loc.flag}</span>
                          <span>{loc.name} ({loc.code.toUpperCase()})</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={isEnabled}
                          onChange={() => toggleLocale(loc.code)}
                          disabled={isEnabled && enabledLocales.length === 1}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
