import React, { useState, useEffect } from 'react';
import { ArrowUp, Phone, Mail, MapPin, X, Clock, ExternalLink } from 'lucide-react';
import { CONTACT_INFO, OFFICES } from '../data/solarData';
import './Footer.css';

const INSTAGRAM_URL = 'https://www.instagram.com/prudence_solar?avpt=MXVra2F4dDR2dGlyNw==';

type ComingSoonPlatform = 'Facebook' | 'YouTube' | 'LinkedIn';

export const Footer: React.FC = () => {
  const [comingSoonPlatform, setComingSoonPlatform] = useState<ComingSoonPlatform | null>(null);

  useEffect(() => {
    if (!comingSoonPlatform) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setComingSoonPlatform(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [comingSoonPlatform]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer" aria-label="Site Footer">
      <div className="container footer-main-container">
        <div className="footer-columns-grid">
          {/* Left: Company Logo, Identity & Socials */}
          <div className="footer-brand-col">
            <div className="footer-brand-top">
              <div className="footer-logo-card">
                <img
                  src="/assets/logo/prudence-logo.png"
                  alt="Prudence Solar & Scientific Solutions"
                  className="footer-logo-img"
                  width="160"
                  height="54"
                />
              </div>
              <div className="footer-identity-stack">
                <h3 className="footer-company-name">{CONTACT_INFO.companyName}</h3>
                <p className="footer-brand-sub">Prudence Solar &amp; Scientific Solutions</p>
                <p className="footer-tagline">Inspired by Science. Powered by Sun.</p>
              </div>
            </div>

            <p className="footer-bio">
              Tier-1 rooftop EPC, solar street lights, agricultural solar pumps, and PM Surya Ghar
              subsidy installations across Telangana &amp; Andhra Pradesh.
            </p>

            <div className="footer-socials-row">
              <span className="socials-label">Follow Us</span>
              <div className="social-icons-wrap">
                <button
                  type="button"
                  onClick={() => setComingSoonPlatform('Facebook')}
                  className="social-icon-btn"
                  aria-label="Facebook (Coming Soon)"
                  title="Facebook – Coming Soon"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setComingSoonPlatform('YouTube')}
                  className="social-icon-btn"
                  aria-label="YouTube (Coming Soon)"
                  title="YouTube – Coming Soon"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setComingSoonPlatform('LinkedIn')}
                  className="social-icon-btn"
                  aria-label="LinkedIn (Coming Soon)"
                  title="LinkedIn – Coming Soon"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </button>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-icon-btn"
                  aria-label="Instagram"
                  title="Follow Prudence Solar on Instagram"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Official Contact & Registered Offices */}
          <div className="footer-contact-col">
            <h4 className="footer-heading">Official Contact</h4>
            <div className="footer-contact-grid">
              <ul className="footer-contact-list">
                <li className="footer-contact-item">
                  <Phone size={14} className="footer-contact-icon" />
                  <div className="footer-contact-stack">
                    <a href={`tel:${CONTACT_INFO.phones[0].replace(/\s+/g, '')}`}>
                      {CONTACT_INFO.phones[0]}
                    </a>
                    <a href={`tel:${CONTACT_INFO.phones[1].replace(/\s+/g, '')}`}>
                      {CONTACT_INFO.phones[1]}
                    </a>
                  </div>
                </li>
                <li className="footer-contact-item">
                  <Mail size={14} className="footer-contact-icon" />
                  <div className="footer-contact-stack">
                    {CONTACT_INFO.emails.map((email) => (
                      <a
                        key={email}
                        href={`mailto:${email}`}
                        title={`Send email to ${email}`}
                      >
                        {email}
                      </a>
                    ))}
                  </div>
                </li>
              </ul>

              <div className="footer-offices-box">
                <div className="footer-contact-item">
                  <MapPin size={14} className="footer-contact-icon" />
                  <div className="footer-contact-offices">
                    <a
                      href={OFFICES[0]?.directionsUrl || '#office-hyderabad'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-office-link"
                      title="Get directions to Office 1 on Google Maps"
                    >
                      <strong>Office 1:</strong> Shameerpet, Hyderabad, Telangana – 500078
                    </a>
                    <a
                      href={OFFICES[1]?.directionsUrl || '#office-andhra-pradesh'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-office-link"
                      title="Get directions to Office 2 on Google Maps"
                    >
                      <strong>Office 2:</strong> Audipudi, Karamchedu, Near Chirala, Bapatla, AP – 523170
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Footer Bottom Bar */}
        <div className="footer-bottom-bar">
          <p className="copyright-text">
            © 2026 {CONTACT_INFO.companyName} · Prudence Solar &amp; Scientific Solutions. All rights reserved.
          </p>

          <div className="legal-links-wrap">
            <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
            <span className="legal-sep">|</span>
            <a href="#terms" onClick={(e) => e.preventDefault()}>Terms &amp; Conditions</a>
            <button
              onClick={scrollToTop}
              className="back-to-top-btn"
              aria-label="Back to top"
              title="Scroll to top"
            >
              <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </div>

      {comingSoonPlatform && (
        <div
          className="social-coming-soon-backdrop"
          onClick={() => setComingSoonPlatform(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${comingSoonPlatform} Coming Soon`}
        >
          <div
            className="social-coming-soon-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="social-modal-close"
              onClick={() => setComingSoonPlatform(null)}
              aria-label="Close popup"
            >
              <X size={18} />
            </button>

            <div className="social-modal-badge">
              <Clock size={14} />
              <span>COMING SOON</span>
            </div>

            <h3 className="social-modal-title">{comingSoonPlatform} Page Coming Soon</h3>
            <p className="social-modal-desc">
              Our official {comingSoonPlatform} channel for{' '}
              <strong>Prudence Solar &amp; Scientific Solutions</strong> (
              <strong>Prudence Industries Pvt. Limited</strong>) is launching soon. Meanwhile,
              follow our latest installations on Instagram!
            </p>

            <div className="social-modal-actions">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="social-modal-insta-btn"
                onClick={() => setComingSoonPlatform(null)}
              >
                <span>Open Instagram (@prudence_solar)</span>
                <ExternalLink size={15} />
              </a>
              <button
                type="button"
                className="social-modal-dismiss-btn"
                onClick={() => setComingSoonPlatform(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
