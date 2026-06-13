import React from 'react';
import { useTranslation } from 'react-i18next';
import './Footer.css';

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>DiabetesRisk AI</h3>
            <p>{t('home.subtitle')}</p>
          </div>

          <div className="footer-section">
            <h4>{t('nav.home')}</h4>
            <ul>
              <li><a href="/">{t('nav.home')}</a></li>
              <li><a href="/assessment">{t('nav.assessment')}</a></li>
              <li><a href="/chatbot">{t('nav.chatbot')}</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>{t('common.about')}</h4>
            <p>{t('home.aboutText')}</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} DiabetesRisk AI - {t('common.allRightsReserved')}</p>
          <p>{t('common.developedBy')}:  </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
