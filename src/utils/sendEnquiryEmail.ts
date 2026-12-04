export const TARGET_ENQUIRY_EMAIL = 'solar@prudencescientific.com';
export const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/myejglqp';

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

async function postToFormspree(
  endpoint: string,
  subject: string,
  safeReplyTo: string | undefined,
  fields: Record<string, string>
): Promise<SendEnquiryEmailResult> {
  const normalizedEndpoint = endpoint.startsWith('http')
    ? endpoint
    : `https://formspree.io/f/${endpoint}`;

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

/**
 * Dispatches website enquiry/quote submissions to solar@prudencescientific.com.
 * Priority:
 * 1. Explicit VITE_FORMSPREE_ENDPOINT override
 * 2. Explicit EmailJS env vars
 * 3. Explicit VITE_WEB3FORMS_KEY env var
 * 4. Configured Formspree endpoint (https://formspree.io/f/myejglqp)
 */
export async function sendEnquiryEmail(
  options: SendEnquiryEmailOptions
): Promise<SendEnquiryEmailResult> {
  const { subject, replyTo, fields } = options;
  const formspreeOverride = (import.meta.env.VITE_FORMSPREE_ENDPOINT || '').trim();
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
    if (formspreeOverride) {
      return await postToFormspree(formspreeOverride, subject, safeReplyTo, fields);
    }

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

    return await postToFormspree(DEFAULT_FORMSPREE_ENDPOINT, subject, safeReplyTo, fields);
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
 * Retained for compatibility if a FormSubmit activation flow is ever invoked.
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
