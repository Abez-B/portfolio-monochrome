import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import emailjs from '@emailjs/browser';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, QrCode, X } from 'lucide-react';
import { useCMS } from '../../cms/CMSContext';

interface ContactPlatformItem {
  id: string;
  title: string;
  value: string;
  url: string;
  qrCodeUrl?: string;
}

const convertDriveLink = (url: string): string => {
  if (!url) return url;
  const match = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}`;
  }
  return url;
};

interface QRCodeDisplayProps {
  url: string;
  qrCodeUrl?: string;
  title: string;
  size?: number;
  responsiveCompact?: boolean;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  url,
  qrCodeUrl,
  title,
  size = 160,
  responsiveCompact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const targetUrl = url && url !== '#' ? url : 'https://bharath.is-cool.dev';
  const formattedQrUrl = qrCodeUrl ? convertDriveLink(qrCodeUrl) : undefined;

  useEffect(() => {
    setImgError(false);
  }, [formattedQrUrl, title]);

  const boxClass = responsiveCompact
    ? 'bg-white p-2.5 sm:p-3 rounded-xl border border-[var(--border-strong)] inline-flex items-center justify-center shrink-0'
    : 'bg-white p-3 rounded-xl border border-[var(--border-strong)] inline-flex items-center justify-center shrink-0';

  const mediaWrapperClass = responsiveCompact
    ? 'w-[112px] h-[112px] sm:w-[144px] sm:h-[144px]'
    : '';

  return (
    <div className={boxClass}>
      <div
        className={mediaWrapperClass}
        style={responsiveCompact ? undefined : { width: size, height: size }}
      >
        {formattedQrUrl && !imgError ? (
          <img
            src={formattedQrUrl}
            alt={`${title} QR code`}
            width={size}
            height={size}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain"
          />
        ) : (
          <QRCodeSVG
            value={targetUrl}
            size={size}
            bgColor="#ffffff"
            fgColor="#18181B"
            level="M"
            className="w-full h-full"
          />
        )}
      </div>
    </div>
  );
};

interface AllQRCodesModalProps {
  isOpen: boolean;
  onClose: () => void;
  platforms: ContactPlatformItem[];
  copiedId: string | null;
  onCopy: (text: string, title: string, id: string, e: React.MouseEvent) => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

const AllQRCodesModal: React.FC<AllQRCodesModalProps> = ({
  isOpen,
  onClose,
  platforms,
  copiedId,
  onCopy,
  returnFocusRef,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const triggerEl = returnFocusRef.current;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      triggerEl?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen || typeof document === 'undefined') return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-qr-modal-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-6 border-b border-[var(--border)]">
          <div>
            <h3
              id="all-qr-modal-title"
              className="text-xl sm:text-2xl font-bold font-display tracking-tight"
            >
              All {platforms.length} Contact QR Codes
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Scan any code below or copy a handle directly.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close all QR codes modal"
            className="editorial-btn w-9 h-9 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {platforms.map((platform) => {
            const isCopied = copiedId === platform.id;
            return (
              <div
                key={platform.id}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] flex flex-col items-center text-center"
              >
                <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)] mb-1">
                  {platform.title}
                </span>

                <div className="flex items-center justify-center gap-1.5 max-w-full mb-3">
                  {platform.url && platform.url !== '#' ? (
                    <a
                      href={platform.url}
                      target={platform.url.startsWith('mailto:') ? undefined : '_blank'}
                      rel={platform.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                      className="text-xs font-semibold text-[var(--text)] hover:underline truncate"
                      title={platform.value}
                    >
                      {platform.value}
                    </a>
                  ) : (
                    <span className="text-xs font-semibold text-[var(--text)] truncate">
                      {platform.value}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => onCopy(platform.value, platform.title, platform.id, e)}
                    aria-label={`Copy ${platform.title} handle`}
                    className="p-1 rounded hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors shrink-0"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <QRCodeDisplay
                  url={platform.url}
                  qrCodeUrl={platform.qrCodeUrl}
                  title={platform.title}
                  size={128}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
};

const DEFAULT_EMAILJS_TIMEOUT_MS = 3000;
const FORMSUBMIT_TIMEOUT_MS = 18000;

/**
 * Race EmailJS form dispatch against a strict timeout so an expired OAuth grant
 * or stalled third-party request never delays FormSubmit failover indefinitely.
 */
async function sendEmailJsWithTimeout(
  serviceId: string,
  templateId: string,
  form: HTMLFormElement,
  publicKey: string,
  timeoutMs: number
): Promise<void> {
  let timer: number | undefined;
  try {
    await Promise.race([
      emailjs.sendForm(serviceId, templateId, form, publicKey),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => {
          reject(new Error(`EmailJS timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      window.clearTimeout(timer);
    }
  }
}

interface FormSubmitPayload {
  name: string;
  email: string;
  message: string;
  recipientEmail: string;
  ownerName: string;
  siteUrl: string;
  enableAutoresponse: boolean;
}

/**
 * Deliver contact submissions via FormSubmit AJAX and verify both HTTP status
 * and JSON `success` flags (FormSubmit returns HTTP 200 even on `{ success: "false" }`).
 */
async function sendViaFormSubmit({
  name,
  email,
  message,
  recipientEmail,
  ownerName,
  siteUrl,
  enableAutoresponse,
}: FormSubmitPayload): Promise<void> {
  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller
    ? window.setTimeout(() => controller.abort(), FORMSUBMIT_TIMEOUT_MS)
    : undefined;

  try {
    const body: Record<string, string> = {
      name,
      email,
      message,
      _subject: `New Portfolio Message from ${name || 'Visitor'}`,
      _template: 'table',
      _captcha: 'false',
    };
    if (enableAutoresponse) {
      body._autoresponse = `Thank you for reaching out! I have received your message and will respond as soon as possible.\n\nBest regards,\n${ownerName}\n${siteUrl || 'https://bharath.is-cool.dev'}`;
    }

    const res = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller?.signal,
      }
    );

    const data = await res.json().catch(() => null);
    if (!res.ok || data?.success === 'false' || data?.success === false) {
      throw new Error(data?.message || `FormSubmit HTTP ${res.status}`);
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error(`FormSubmit timed out after ${FORMSUBMIT_TIMEOUT_MS / 1000}s`);
    }
    throw err;
  } finally {
    if (timer !== undefined) {
      window.clearTimeout(timer);
    }
  }
}

const Contact: React.FC = () => {
  const { cmsData } = useCMS();
  const { contact } = cmsData;
  const formRef = useRef<HTMLFormElement>(null);
  const showAllTriggerRef = useRef<HTMLButtonElement>(null);
  const mountedRef = useRef(true);

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendingStage, setSendingStage] = useState<'idle' | 'emailjs' | 'formsubmit'>('idle');
  const [deliveredVia, setDeliveredVia] = useState<'emailjs' | 'formsubmit' | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [emailErrorDetails, setEmailErrorDetails] = useState<string>('');
  const [copiedChannel, setCopiedChannel] = useState<{ id: string; title: string } | null>(null);
  const [activeQrId, setActiveQrId] = useState<string>('email');
  const [allQrModalOpen, setAllQrModalOpen] = useState<boolean>(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const rawCustomContacts = (contact.customContacts || []).filter(
    (c) => c.id !== 'contact-website' && !c.title.toLowerCase().includes('personal site')
  );

  const platforms: ContactPlatformItem[] = [
    {
      id: 'email',
      title: 'Email',
      value: contact.email,
      url: `mailto:${contact.email}`,
      qrCodeUrl: contact.emailQrCode,
    },
    {
      id: 'discord',
      title: 'Discord',
      value: contact.discordHandle,
      url: contact.discordUrl,
      qrCodeUrl: contact.discordQrCode,
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      value: contact.whatsappDisplay,
      url: `https://wa.me/${contact.whatsappNumber}`,
      qrCodeUrl: contact.whatsappQrCode,
    },
    {
      id: 'linkedin',
      title: 'LinkedIn',
      value: contact.linkedinHandle,
      url: contact.linkedinUrl,
      qrCodeUrl: contact.linkedinQrCode,
    },
    ...rawCustomContacts.map((c) => ({
      id: c.id,
      title: c.title,
      value: c.value,
      url: c.url || c.value,
      qrCodeUrl: c.qrCodeUrl,
    })),
  ];

  const activePlatform =
    platforms.find((p) => p.id === activeQrId) || platforms[0];

  const handleCopy = (
    text: string,
    title: string,
    id: string,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedChannel({ id, title });
      window.setTimeout(() => {
        setCopiedChannel((prev) => (prev?.id === id ? null : prev));
      }, 2000);
    }
  };

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formRef.current || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setDeliveredVia(null);
    setEmailErrorDetails('');

    const enableEmailJs = contact.enableEmailJs !== false;
    const serviceId = contact.emailjsServiceId || 'service_579q0ra';
    const templateId = contact.emailjsTemplateId || 'template_d730aiw';
    const autoReplyTemplateId =
      contact.emailjsAutoReplyTemplateId ?? 'template_9g4ta1a';
    const publicKey = contact.emailjsPublicKey || 'WMOKkeQhT9qJCrKNy';
    const timeoutMs = Math.max(
      1000,
      Math.min(15000, contact.emailjsTimeoutMs ?? DEFAULT_EMAILJS_TIMEOUT_MS)
    );

    if (enableEmailJs && serviceId && templateId && publicKey) {
      setSendingStage('emailjs');
      try {
        await sendEmailJsWithTimeout(
          serviceId,
          templateId,
          formRef.current,
          publicKey,
          timeoutMs
        );
        if (
          autoReplyTemplateId &&
          contact.formsubmitAutoresponse !== false &&
          autoReplyTemplateId !== templateId
        ) {
          try {
            await sendEmailJsWithTimeout(
              serviceId,
              autoReplyTemplateId,
              formRef.current,
              publicKey,
              2500
            );
          } catch (autoReplyErr) {
            console.warn('Optional EmailJS auto-reply failed:', autoReplyErr);
          }
        }
        if (!mountedRef.current) return;
        setDeliveredVia('emailjs');
        setSubmitStatus('success');
        setFormData({ name: '', email: '', message: '' });
        formRef.current?.reset();
        setSendingStage('idle');
        setIsSubmitting(false);
        return;
      } catch (emailJsErr: any) {
        console.warn(
          'Primary mailer (EmailJS) unavailable; switching to FormSubmit backup...',
          emailJsErr
        );
      }
    }

    if (!mountedRef.current) return;
    setSendingStage('formsubmit');

    try {
      await sendViaFormSubmit({
        name: formData.name,
        email: formData.email,
        message: formData.message,
        recipientEmail: contact.email,
        ownerName: cmsData.hero.name,
        siteUrl: cmsData.meta.siteUrl || 'https://bharath.is-cool.dev',
        enableAutoresponse: contact.formsubmitAutoresponse !== false,
      });
      if (!mountedRef.current) return;
      setDeliveredVia('formsubmit');
      setSubmitStatus('success');
      setFormData({ name: '', email: '', message: '' });
      formRef.current?.reset();
    } catch (formSubmitErr: any) {
      if (!mountedRef.current) return;
      console.error('All automated mailer engines failed:', formSubmitErr);
      setEmailErrorDetails(formSubmitErr?.message || 'Network blocked');
      setSubmitStatus('error');
    } finally {
      if (mountedRef.current) {
        setSendingStage('idle');
        setIsSubmitting(false);
      }
    }
  };

  return (
    <section
      id="contact"
      className="text-[var(--text)] py-6 md:py-12 px-4 relative z-10"
    >
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 font-display">
            {cmsData.pages.contactHeading}
          </h1>
          <p className="text-[var(--text-muted)] text-sm sm:text-base max-w-2xl text-balance">
            {cmsData.pages.contactSubheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: Connect & QR Inspector */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold tracking-tight font-display text-[var(--text)]">
                  {cmsData.pages.contactChannelsHeading}
                </h2>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {platforms.length} channels
                </span>
              </div>

              <ul
                className="divide-y divide-[var(--border)] border-y border-[var(--border)]"
                aria-label="Contact channels"
              >
                {platforms.map((platform) => {
                  const isCopied = copiedChannel?.id === platform.id;
                  const isSelected = activePlatform?.id === platform.id;
                  const isMailto = platform.url.startsWith('mailto:');

                  return (
                    <li
                      key={platform.id}
                      className="py-2.5 sm:py-3 flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3">
                        <span className="font-mono text-xs font-semibold text-[var(--text-muted)] sm:w-24 shrink-0">
                          {platform.title}
                        </span>
                        {platform.url && platform.url !== '#' ? (
                          <a
                            href={platform.url}
                            target={isMailto ? undefined : '_blank'}
                            rel={isMailto ? undefined : 'noopener noreferrer'}
                            className="block min-w-0 text-sm font-medium text-[var(--text)] hover:text-[var(--accent)] hover:underline underline-offset-4 truncate transition-colors"
                            title={platform.value}
                          >
                            {platform.value}
                          </a>
                        ) : (
                          <span className="block min-w-0 text-sm font-medium text-[var(--text)] truncate">
                            {platform.value}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) =>
                            handleCopy(platform.value, platform.title, platform.id, e)
                          }
                          aria-label={`Copy ${platform.title} handle`}
                          className="editorial-btn gap-1 px-2.5 py-1.5 min-h-[36px] rounded-md font-mono text-[11px] text-[var(--text)]"
                        >
                          {isCopied ? (
                            <>
                              <Check
                                className="w-3 h-3 text-emerald-600 dark:text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveQrId(platform.id)}
                          aria-pressed={isSelected}
                          aria-label={`Inspect ${platform.title} QR code`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-md border font-mono text-[11px] transition-colors ${
                            isSelected
                              ? 'bg-[var(--text)] text-[var(--bg)] border-transparent font-semibold'
                              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <QrCode className="w-3 h-3" aria-hidden="true" />
                          <span>QR</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Active QR Inspector */}
            {activePlatform && (
              <div className="pt-2 flex flex-row items-center gap-4 sm:gap-5">
                <QRCodeDisplay
                  url={activePlatform.url}
                  qrCodeUrl={activePlatform.qrCodeUrl}
                  title={activePlatform.title}
                  size={144}
                  responsiveCompact
                />

                <div className="space-y-2.5 min-w-0 flex-1">
                  <div>
                    <div className="font-display text-base sm:text-lg font-bold text-[var(--text)]">
                      Active QR · {activePlatform.title}
                    </div>
                    <p className="font-mono text-xs text-[var(--text-muted)] truncate sm:break-all sm:whitespace-normal mt-0.5">
                      {activePlatform.value}
                    </p>
                  </div>

                  <button
                    ref={showAllTriggerRef}
                    type="button"
                    onClick={() => setAllQrModalOpen(true)}
                    className="editorial-btn gap-2 px-3 py-2 min-h-[36px] rounded-lg font-mono text-xs font-semibold"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    <span>Show all {platforms.length} QR codes</span>
                  </button>
                </div>
              </div>
            )}

            <div className="sr-only" aria-live="polite">
              {copiedChannel
                ? `${copiedChannel.title} handle copied to clipboard.`
                : ''}
            </div>
          </div>

          {/* RIGHT COLUMN: Direct Message Form (Un-boxed) */}
          <div className="lg:col-span-5 lg:border-l lg:border-[var(--border)] lg:pl-10">
            <div className="mb-5">
              <h2 className="text-lg font-bold font-display mb-1">
                {cmsData.pages.contactFormHeading}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] text-balance">
                {cmsData.pages.contactFormSubheading}
              </p>
            </div>

            {submitStatus === 'success' ? (
              <div
                className="border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 p-5 rounded-xl"
                role="status"
              >
                <p className="text-base font-bold font-display">
                  Message sent successfully
                </p>
                <p className="text-xs mt-1">
                  Thank you for reaching out. I&apos;ll get back to you shortly.
                </p>
                {deliveredVia && (
                  <p className="font-mono text-[11px] opacity-80 mt-2">
                    {deliveredVia === 'emailjs'
                      ? 'Delivered directly via EmailJS.'
                      : contact.formsubmitAutoresponse !== false
                        ? 'Delivered via FormSubmit backup (auto-reply sent).'
                        : 'Delivered via FormSubmit backup.'}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitStatus('idle');
                    setDeliveredVia(null);
                  }}
                  className="mt-4 text-xs font-mono font-semibold underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={sendEmail} className="space-y-4">
                <input type="hidden" name="to_name" value={cmsData.hero.name} />
                <input type="hidden" name="to_email" value={contact.email} />
                <input type="hidden" name="name" value={formData.name} />
                <input type="hidden" name="email" value={formData.email} />
                <input type="hidden" name="from_name" value={formData.name} />
                <input type="hidden" name="from_email" value={formData.email} />
                <input type="hidden" name="reply_to" value={formData.email} />

                <div>
                  <label
                    htmlFor="user_name"
                    className="block text-xs font-medium text-[var(--text)] mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    name="user_name"
                    id="user_name"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full bg-[var(--surface)] border border-[var(--border-strong)] rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-[var(--accent)] text-[var(--text)] placeholder:text-[var(--text-muted)] placeholder:opacity-75 text-xs sm:text-sm transition-colors"
                    placeholder="Jane Doe"
                  />
                </div>

                <div>
                  <label
                    htmlFor="user_email"
                    className="block text-xs font-medium text-[var(--text)] mb-1.5"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    name="user_email"
                    id="user_email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full bg-[var(--surface)] border border-[var(--border-strong)] rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-[var(--accent)] text-[var(--text)] placeholder:text-[var(--text-muted)] placeholder:opacity-75 text-xs sm:text-sm transition-colors"
                    placeholder="you@company.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-medium text-[var(--text)] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    name="message"
                    id="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full bg-[var(--surface)] border border-[var(--border-strong)] rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-[var(--accent)] text-[var(--text)] placeholder:text-[var(--text-muted)] placeholder:opacity-75 text-xs sm:text-sm transition-colors resize-none"
                    placeholder="Role, project, or question..."
                  />
                </div>

                {submitStatus === 'error' && (
                  <div
                    className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-center space-y-2"
                    role="alert"
                  >
                    <p className="text-red-600 dark:text-red-400 text-xs font-semibold">
                      Auto-mailer error
                      {emailErrorDetails
                        ? `: "${emailErrorDetails}"`
                        : ' (blocked or service unavailable)'}
                    </p>
                    <p className="text-[var(--text-muted)] text-xs">
                      Send your pre-filled message directly via your email client:
                    </p>
                    <a
                      href={`mailto:${contact.email}?subject=${encodeURIComponent(
                        `Portfolio Contact from ${formData.name || 'Visitor'}`
                      )}&body=${encodeURIComponent(
                        `${formData.message}\n\n---\nFrom: ${formData.name} (${formData.email})`
                      )}`}
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-red-500/15 hover:bg-red-500/25 text-[var(--text)] rounded-lg font-bold text-xs border border-red-500/40 transition-colors"
                    >
                      Open Email Client ({contact.email})
                    </a>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full font-bold py-3 px-5 rounded-lg transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm tracking-wide bg-[var(--text)] text-[var(--bg)] hover:opacity-90"
                >
                  {isSubmitting
                    ? sendingStage === 'formsubmit'
                      ? 'Sending via backup mailer...'
                      : 'Sending...'
                    : cmsData.pages.contactSubmitLabel}
                </button>

                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1">
                  {cmsData.pages.contactPrivacyNote} ({contact.email})
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      <AllQRCodesModal
        isOpen={allQrModalOpen}
        onClose={() => setAllQrModalOpen(false)}
        platforms={platforms}
        copiedId={copiedChannel?.id || null}
        onCopy={handleCopy}
        returnFocusRef={showAllTriggerRef}
      />
    </section>
  );
};

export default Contact;
