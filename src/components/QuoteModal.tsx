import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ArrowRight, ShieldCheck, Zap, Mail, ExternalLink } from 'lucide-react';
import { PRODUCTS } from '../data/solarData';
import { sendEnquiryEmail, buildMailtoFallbackUrl, submitStandardFormActivation, TARGET_ENQUIRY_EMAIL } from '../utils/sendEnquiryEmail';
import './QuoteModal.css';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSolution?: string;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({
  isOpen,
  onClose,
  defaultSolution
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [solution, setSolution] = useState(defaultSolution || 'Quality Solar Panels');
  const [city, setCity] = useState('');
  const [monthlyBill, setMonthlyBill] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [needsActivation, setNeedsActivation] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (defaultSolution) setSolution(defaultSolution);
  }, [defaultSolution]);

  const handleClose = React.useCallback(() => {
    if (isSuccess) {
      setIsSuccess(false);
      setFullName('');
      setPhone('');
      setEmail('');
      setCity('');
      setMonthlyBill('');
    }
    setError('');
    setNeedsActivation(false);
    setSendFailed(false);
    onClose();
  }, [isSuccess, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const quoteSubject = `New Solar Quote Request: ${fullName.trim() || 'Customer'} (${city.trim() || 'Location'})`;
  const quoteFields: Record<string, string> = {
    'Full Name': fullName.trim(),
    'Phone Number': phone.trim(),
    'Customer Email': email.trim() || 'Not provided',
    'Interested Solution': solution,
    'City / Location': city.trim(),
    'Monthly Electricity Bill': monthlyBill.trim() || 'Not specified'
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !city.trim()) {
      setError('Please fill in your name, phone number, and city.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }

    setError('');
    setNeedsActivation(false);
    setSendFailed(false);
    setIsSubmitting(true);

    const result = await sendEnquiryEmail({
      subject: quoteSubject,
      replyTo: email,
      fields: quoteFields
    });

    setIsSubmitting(false);

    if (result.ok) {
      setIsSuccess(true);
    } else if (result.needsActivation) {
      setNeedsActivation(true);
    } else {
      setSendFailed(true);
      setError(result.message);
    }
  };

  return (
    <div className="quote-modal-backdrop" onClick={handleClose} role="dialog" aria-modal="true">
      <div className="quote-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="quote-modal-close" onClick={handleClose} aria-label="Close quote modal">
          <X size={20} />
        </button>

        {isSuccess ? (
          <div className="quote-success-content">
            <CheckCircle2 size={54} className="quote-success-icon" />
            <h3 className="quote-success-title">Quotation Request Received!</h3>
            <p className="quote-success-desc">
              Thank you, <strong>{fullName}</strong>. Your customized quotation request for <strong>{solution}</strong> has been
              sent directly to <strong>{TARGET_ENQUIRY_EMAIL}</strong>. Our senior solar technician will reach out to you at{' '}
              <strong>{phone}</strong> today.
            </p>
            <div className="quote-next-steps">
              <div className="step-badge">
                <ShieldCheck size={16} /> Free Rooftop Assessment
              </div>
              <div className="step-badge">
                <Zap size={16} /> Direct Subsidy Estimate
              </div>
            </div>
            <button onClick={handleClose} className="btn-primary quote-close-btn">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="quote-form-content">
            <div className="quote-form-header">
              <span className="badge-tag">FREE CONSULTATION</span>
              <h2 className="quote-header-title">Request a Free Solar Quote</h2>
              <p className="quote-header-sub">
                Get an accurate system estimate, subsidy calculation, and free engineering assessment.
              </p>
            </div>

            {needsActivation && (
              <div className="quote-activation-banner" role="alert">
                <div>
                  <strong>One-time activation required:</strong> Check{' '}
                  <strong>{TARGET_ENQUIRY_EMAIL}</strong> (Inbox, All Mail &amp; Spam) for{' '}
                  <strong>Activate Form</strong>, or click below to complete activation in a new tab:
                </div>
                <button
                  type="button"
                  onClick={() => submitStandardFormActivation(quoteSubject, quoteFields)}
                  className="quote-activate-btn"
                >
                  <ExternalLink size={14} />
                  <span>Open FormSubmit Activation Page</span>
                </button>
              </div>
            )}

            {error && (
              <div className="quote-error-banner" role="alert">
                <div>{error}</div>
                {sendFailed && (
                  <a
                    href={buildMailtoFallbackUrl(quoteSubject, quoteFields)}
                    className="quote-mailto-fallback"
                  >
                    <Mail size={14} />
                    <span>Send via Email App to {TARGET_ENQUIRY_EMAIL}</span>
                  </a>
                )}
              </div>
            )}

            <div className="quote-form-grid">
              <div className="modal-field">
                <label className="modal-label">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Anand Mishra"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="modal-input"
                  required
                />
              </div>

              <div className="modal-field">
                <label className="modal-label">Phone Number *</label>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="modal-input"
                  required
                />
              </div>

              <div className="modal-field">
                <label className="modal-label">Interested Solution *</label>
                <select
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  className="modal-select"
                >
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                  <option value="PM Surya Ghar Rooftop Subsidy">PM Surya Ghar Rooftop Subsidy</option>
                  <option value="Commercial Rooftop Solar">Commercial Rooftop Solar</option>
                </select>
              </div>

              <div className="modal-field">
                <label className="modal-label">City / District *</label>
                <input
                  type="text"
                  placeholder="e.g. Hyderabad, Chirala, Guntur..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="modal-input"
                  required
                />
              </div>

              <div className="modal-field">
                <label className="modal-label">Average Monthly Bill (₹, Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. ₹3,500 / month"
                  value={monthlyBill}
                  onChange={(e) => setMonthlyBill(e.target.value)}
                  className="modal-input"
                />
              </div>

              <div className="modal-field">
                <label className="modal-label">Email Address (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="modal-input"
                />
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary quote-submit-btn">
              <span>{isSubmitting ? 'Submitting Details...' : 'Get My Solar Quote'}</span>
              <ArrowRight size={18} />
            </button>

            <span className="quote-confidential-note">
              🔒 100% confidential. No spam guaranteed.
            </span>
          </form>
        )}
      </div>
    </div>
  );
};
