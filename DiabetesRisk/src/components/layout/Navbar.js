import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import { Menu, X, User, LogOut, LayoutDashboard, Languages } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, profile, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🩺</span>
          <span>{t('common.appName')}</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-menu desktop-menu">
          <Link to="/" className="nav-link">{t('nav.home')}</Link>

          {user && (
            <>
              <Link to="/dashboard" className="nav-link">{t('nav.dashboard')}</Link>
              <Link to="/assessment" className="nav-link">{t('nav.assessment')}</Link>
              <Link to="/chatbot" className="nav-link">{t('nav.chatbot')}</Link>

              {(profile?.role === 'admin' || profile?.role === 'doctor') && (
                <Link to="/admin" className="nav-link">{t('nav.admin')}</Link>
              )}
            </>
          )}
        </div>

        <div className="navbar-actions">
          {/* Language Toggle */}
          <button onClick={toggleLanguage} className="icon-btn" title={t('common.changeLanguage')}>
            <Languages size={20} />
            <span>{i18n.language.toUpperCase()}</span>
          </button>

          {user ? (
            <div className="user-menu">
              <button
                className="user-menu-btn"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <User size={20} />
                <span>{profile?.full_name || user.email}</span>
              </button>

              {userMenuOpen && (
                <div className="user-dropdown">
                  <Link to="/profile" className="dropdown-item">
                    <User size={16} />
                    <span>{t('nav.profile')}</span>
                  </Link>
                  <Link to="/dashboard" className="dropdown-item">
                    <LayoutDashboard size={16} />
                    <span>{t('nav.dashboard')}</span>
                  </Link>
                  <button onClick={handleLogout} className="dropdown-item">
                    <LogOut size={16} />
                    <span>{t('common.logout')}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline">{t('common.login')}</Link>
              <Link to="/register" className="btn btn-primary">{t('common.register')}</Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu">
          <Link to="/" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
            {t('nav.home')}
          </Link>

          {user ? (
            <>
              <Link to="/dashboard" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                {t('nav.dashboard')}
              </Link>
              <Link to="/assessment" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                {t('nav.assessment')}
              </Link>
              <Link to="/chatbot" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                {t('nav.chatbot')}
              </Link>
              <Link to="/profile" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                {t('nav.profile')}
              </Link>

              {(profile?.role === 'admin' || profile?.role === 'doctor') && (
                <Link to="/admin" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  {t('nav.admin')}
                </Link>
              )}

              <button onClick={handleLogout} className="mobile-link" style={{ width: '100%', textAlign: 'left' }}>
                {t('common.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                {t('common.login')}
              </Link>
              <Link to="/register" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                {t('common.register')}
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
