import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const languages = [
    { code: 'en', label: 'English', flag: '🇬🇧', nativeLabel: 'English' },
    { code: 'hi', label: 'Hindi', flag: '🇮🇳', nativeLabel: 'हिन्दी' },
    { code: 'mr', label: 'Marathi', flag: '🇮🇳', nativeLabel: 'मराठी' },
];

const LanguageSwitcher = ({ variant = 'dropdown' }) => {
    const { i18n, t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const currentLang = languages.find((l) => l.code === i18n.language) || languages[0];

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const switchLanguage = (code) => {
        i18n.changeLanguage(code);
        setIsOpen(false);
    };

    if (variant === 'inline') {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap',
            }}>
                {languages.map((lang) => (
                    <button
                        key={lang.code}
                        onClick={() => switchLanguage(lang.code)}
                        style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            border: i18n.language === lang.code ? '2px solid #f97316' : '1px solid #e2e8f0',
                            background: i18n.language === lang.code ? '#fff7ed' : '#fff',
                            color: i18n.language === lang.code ? '#f97316' : '#64748b',
                            fontSize: '12px',
                            fontWeight: i18n.language === lang.code ? '600' : '400',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {lang.flag} {lang.nativeLabel}
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    background: '#fff',
                    color: '#334155',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isOpen ? '0 0 0 3px rgba(249, 115, 22, 0.15)' : 'none',
                }}
                onMouseEnter={(e) => { e.target.style.borderColor = '#f97316'; }}
                onMouseLeave={(e) => { if (!isOpen) e.target.style.borderColor = '#e2e8f0'; }}
            >
                <span style={{ fontSize: '16px' }}>{currentLang.flag}</span>
                <span>{currentLang.nativeLabel}</span>
                <svg
                    style={{
                        width: '12px',
                        height: '12px',
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        marginLeft: '2px',
                    }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div
                    style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 6px)',
                        background: '#fff',
                        border: '1px solid #f1f5f9',
                        borderRadius: '12px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
                        overflow: 'hidden',
                        zIndex: 1000,
                        minWidth: '180px',
                        animation: 'fadeInDown 0.2s ease',
                    }}
                >
                    <div style={{
                        padding: '10px 14px',
                        borderBottom: '1px solid #f1f5f9',
                        background: '#fafafa',
                    }}>
                        <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            {t('language.selectLanguage')}
                        </p>
                    </div>
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => switchLanguage(lang.code)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                width: '100%',
                                padding: '10px 14px',
                                border: 'none',
                                background: i18n.language === lang.code ? '#fff7ed' : '#fff',
                                color: i18n.language === lang.code ? '#f97316' : '#334155',
                                fontSize: '14px',
                                fontWeight: i18n.language === lang.code ? '600' : '400',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                                if (i18n.language !== lang.code) {
                                    e.target.style.background = '#f8fafc';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (i18n.language !== lang.code) {
                                    e.target.style.background = '#fff';
                                }
                            }}
                        >
                            <span style={{ fontSize: '18px' }}>{lang.flag}</span>
                            <div>
                                <p style={{ margin: 0, fontSize: '13px' }}>{lang.nativeLabel}</p>
                                <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>{lang.label}</p>
                            </div>
                            {i18n.language === lang.code && (
                                <span style={{ marginLeft: 'auto', color: '#f97316', fontSize: '14px' }}>✓</span>
                            )}
                        </button>
                    ))}
                </div>
            )}

            <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default LanguageSwitcher;
