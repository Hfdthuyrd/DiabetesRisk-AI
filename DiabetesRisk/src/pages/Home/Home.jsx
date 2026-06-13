import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Home.css';

const Home = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">{t('home.title')}</h1>
          <p className="hero-subtitle">{t('home.subtitle')}</p>
          <button className="cta-button" onClick={() => navigate('/assessment')}>
            {t('home.startAssessment')}
          </button>
        </div>
        <div className="hero-image">
          <div className="health-icon">🩺</div>
        </div>
      </section>

      <section className="about-section">
        <h2>{t('home.aboutTitle')}</h2>
        <p>{t('home.aboutText')}</p>
      </section>

      <section className="features-section">
        <h2>{t('home.features')}</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🧠</div>
            <h3>{t('home.feature1Title')}</h3>
            <p>{t('home.feature1Text')}</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>{t('home.feature2Title')}</h3>
            <p>{t('home.feature2Text')}</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>{t('home.feature3Title')}</h3>
            <p>{t('home.feature3Text')}</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>{t('home.feature4Title')}</h3>
            <p>{t('home.feature4Text')}</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>{t('home.title')}</h2>
        <button className="cta-button secondary" onClick={() => navigate('/assessment')}>
          {t('home.startAssessment')}
        </button>
      </section>
    </div>
  );
};

export default Home;
