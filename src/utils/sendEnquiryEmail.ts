export const TARGET_ENQUIRY_EMAIL = 'solar@prudencescientific.com';

const FORMSUBMIT_AJAX_ENDPOINT = `https://formsubmit.co/ajax/${TARGET_ENQUIRY_EMAIL}`;
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';

export interface SendEnquiryEmailOptions {
  subject: string;
  replyTo?: string;
  fields: Record<string, string>;
}

export interface SendEnquiryEmailResult {
  ok: boolean;
  needsActivation: boolean;
  message: string;
}

/**
 * Dispatches website enquiry/quote submissions to solar@prudencescientific.com.
 * Priority:
 * 1. Formspree (VITE_FORMSPREE_ENDPOINT)
 * 2. EmailJS (VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY)
 * 3. Web3Forms (VITE_WEB3FORMS_KEY)
 * 4. FormSubmit AJAX fallback (https://formsubmit.co/ajax/solar@prudencescientific.com)
 */
export async function sendEnquiryEmail(
  options: SendEnquiryEmailOptions
): Promise<SendEnquiryEmailResult> {
  const { subject, replyTo, fields } = options;
  const formspreeEndpoint = (import.meta.env.VITE_FORMSPREE_ENDPOINT || '').trim();
  const emailjsServiceId = (import.meta.env.VITE_EMAILJS_SERVICE_ID || '').trim();
  const emailjsTemplateId = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
  const emailjsPublicKey = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '').trim();
  const web3Key = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim();

  const cleanReplyTo = replyTo?.trim();
  const safeReplyTo =
    cleanReplyTo && cleanReplyTo.toLowerCase() !== TARGET_ENQUIRY_EMAIL.toLowerCase()
      ? cleanReplyTo
      : undefined;

  try {
    // 1. Formspree
    if (formspreeEndpoint) {
      const normalizedEndpoint = formspreeEndpoint.startsWith('http')
        ? formspreeEndpoint
        : `https://formspree.io/f/${formspreeEndpoint}`;

      const payload: Record<string, string> = {
        _subject: subject,
        ...fields
      };
      if (safeReplyTo) {
        payload._replyto = safeReplyTo;
        payload.email = safeReplyTo;
      }

      const response = await fetch(normalizedEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.ok !== false) {
        return {
          ok: true,
          needsActivation: false,
          message: `Query sent directly to ${TARGET_ENQUIRY_EMAIL}.`
        };
      }

      return {
        ok: false,
        needsActivation: false,
        message:
          data?.error ||
          data?.errors?.[0]?.message ||
          `Email service returned status ${response.status}. Please use Email App / WhatsApp below.`
      };
    }

    // 2. EmailJS
    if (emailjsServiceId && emailjsTemplateId && emailjsPublicKey) {
      const summaryLines = Object.entries(fields)
        .map(([key, value]) => `${key}: ${value}`)
        .join('\n');

      const response = await fetch(EMAILJS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          service_id: emailjsServiceId,
          template_id: emailjsTemplateId,
          user_id: emailjsPublicKey,
          template_params: {
            subject,
            to_email: TARGET_ENQUIRY_EMAIL,
            reply_to: safeReplyTo || '',
            from_name: fields['Full Name'] || 'Website Visitor',
            phone: fields['Mobile Number'] || fields['Phone Number'] || '',
            message: summaryLines,
            ...fields
          }
        })
      });

      if (response.ok) {
        return {
          ok: true,
          needsActivation: false,
          message: `Query sent directly to ${TARGET_ENQUIRY_EMAIL}.`
        };
      }

      const errorText = await response.text().catch(() => '');
      return {
        ok: false,
        needsActivation: false,
        message:
          errorText ||
          `EmailJS returned status ${response.status}. Please use Email App / WhatsApp below.`
      };
    }

    // 3. Web3Forms
    if (web3Key) {
      const payload: Record<string, string> = {
        access_key: web3Key,
        subject,
        from_name: 'Prudence Solar & Scientific Solutions (Prudence Industries Pvt. Limited)',
        ...fields
      };
      if (safeReplyTo) {
        payload.replyto = safeReplyTo;
      }

      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.success === true) {
        return {
          ok: true,
          needsActivation: false,
          message: data.message || `Query sent directly to ${TARGET_ENQUIRY_EMAIL}.`
        };
      }

      return {
        ok: false,
        needsActivation: false,
        message:
          data?.message ||
          `Email service returned status ${response.status}. Please try again or use Email App / WhatsApp.`
      };
    }

    // 4. Default FormSubmit AJAX fallback to solar@prudencescientific.com
    const formSubmitPayload: Record<string, string> = {
      _subject: subject,
      _template: 'table',
      _honey: '',
      ...fields
    };
    if (safeReplyTo) {
      formSubmitPayload._replyto = safeReplyTo;
    }

    const response = await fetch(FORMSUBMIT_AJAX_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(formSubmitPayload)
    });

    const data = await response.json().catch(() => null);
    const isSuccess = data?.success === true || data?.success === 'true';

    if (response.ok && isSuccess) {
      return {
        ok: true,
        needsActivation: false,
        message: data.message || `Query sent directly to ${TARGET_ENQUIRY_EMAIL}.`
      };
    }

    const rawMessage = typeof data?.message === 'string' ? data.message : '';
    if (/activat/i.test(rawMessage)) {
      return {
        ok: false,
        needsActivation: true,
        message: rawMessage
      };
    }

    return {
      ok: false,
      needsActivation: false,
      message:
        rawMessage ||
        `Unable to send email (status ${response.status}). Please use the Email App or WhatsApp option below.`
    };
  } catch (err) {
    console.warn('Enquiry email dispatch failed:', err);
    return {
      ok: false,
      needsActivation: false,
      message: 'Network error while sending your query. Please try again or use Email App / WhatsApp below.'
    };
  }
}

export function buildMailtoFallbackUrl(
  subject: string,
  fields: Record<string, string>
): string {
  const bodyLines = Object.entries(fields)
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `${key}: ${value}`);

  return `mailto:${TARGET_ENQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;
}

/**
 * Triggers FormSubmit's standard non-AJAX HTML POST in a new tab so FormSubmit
 * reliably displays any required verification step and dispatches the one-time
 * activation email to solar@prudencescientific.com.
 */
export function submitStandardFormActivation(
  subject: string,
  fields: Record<string, string>
): void {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = `https://formsubmit.co/${TARGET_ENQUIRY_EMAIL}`;
  form.target = '_blank';
  form.style.display = 'none';

  const entries: Record<string, string> = {
    _subject: subject,
    _template: 'table',
    ...fields
  };

  Object.entries(entries).forEach(([key, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}
