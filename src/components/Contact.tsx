import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail, Phone, MapPin, Github, Linkedin, Send, Copy, Check, CheckCircle2, AlertCircle, Loader2
} from 'lucide-react';
import { SOCIAL_LINKS } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';
import { useToast } from '../context/ToastContext';
import { EASE_OUT_EXPO, VIEWPORT_CONFIG } from '../utils/motion';
import { submitWeb3FormsContact } from '../utils/web3forms';
import {
  SplitFlapText,
  MaskRiseText,
  GradientFlowText,
  WordStaggerText,
  SquiggleUnderlineText,
  ScrambleDecodeText,
} from './text-animations';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface FormStatus {
  type: 'success' | 'error';
  text: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim() ?? '';

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted clipboard permissions
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const Contact: React.FC = () => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [botcheck, setBotcheck] = useState(false);
  const submitLockRef = useRef(false);

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(SOCIAL_LINKS.email);
    if (ok) {
      setCopied(true);
      showToast('Email address copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2500);
    } else {
      showToast(`Please copy manually: ${SOCIAL_LINKS.email}`, 'error');
    }
  };

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Please enter at least 2 characters for your name.';
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (trimmedMessage.length < 10) {
      nextErrors.message = 'Please enter at least 10 characters in your message.';
    }

    return nextErrors;
  };

  const buildFormattedDraft = () => {
    const subjectText = formData.subject.trim() || `Portfolio Contact from ${formData.name.trim()}`;
    return `To: ${SOCIAL_LINKS.email}\nSubject: ${subjectText}\nFrom: ${formData.name.trim()} <${formData.email.trim()}>\n\n${formData.message.trim()}`;
  };

  const handleCopyMessageDraft = async () => {
    const nextErrors = validateForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('Please fix the highlighted form fields first.', 'error');
      return;
    }

    const ok = await copyTextSafely(buildFormattedDraft());
    if (ok) {
      showToast('Formatted message draft copied to clipboard.', 'success');
    } else {
      showToast('Could not copy message automatically.', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const nextErrors = validateForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus(null);
      showToast('Please check the highlighted form fields.', 'error');
      return;
    }

    if (botcheck) {
      setStatus({
        type: 'error',
        text: 'Unable to verify human submission. Please refresh and try again.',
      });
      return;
    }

    if (!WEB3FORMS_ACCESS_KEY) {
      setStatus({
        type: 'error',
        text: "Email delivery isn't configured yet. Add VITE_WEB3FORMS_ACCESS_KEY or click 'Copy Draft' below.",
      });
      showToast('Web3Forms access key missing in environment config.', 'error');
      return;
    }

    submitLockRef.current = true;
    setErrors({});
    setStatus(null);
    setIsSubmitting(true);

    try {
      const outcome = await submitWeb3FormsContact({
        accessKey: WEB3FORMS_ACCESS_KEY,
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        botcheck,
      });

      if (!outcome.ok) {
        const message =
          outcome.errorMessage ||
          "Unable to send your message right now. Please try again or use 'Copy Draft' below.";
        setStatus({ type: 'error', text: message });
        showToast('Failed to send message. Please try again or copy draft.', 'error');
        return;
      }

      setStatus({
        type: 'success',
        text: 'Message sent successfully! Thank you for reaching out — I will reply soon.',
      });
      showToast('Message sent successfully!', 'success');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
      });
      setBotcheck(false);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#261E35] border border-[#F59E0B]/30 text-xs font-mono text-[#FBBF24]">
            <Mail className="w-3.5 h-3.5" />
            <SplitFlapText text="LET'S CONNECT" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F8FAFC] tracking-tight">
            <MaskRiseText text="Get In" />{' '}
            <GradientFlowText text="Touch" />
          </h2>
          <p className="text-sm sm:text-base text-[#F8FAFC]/70">
            <WordStaggerText text="Interested in collaborating on a project, discussing SDE opportunities, or talking tech? My inbox is always open." />
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_CONFIG}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Column: Direct Contact Details */}
          <div className="lg:col-span-5 space-y-4">
            {/* Email Card with Copy Button */}
            <TiltCard3D className="bg-[#1A1724]/80 p-4 sm:p-6 border border-[#261E35] hover:border-[#FF6B4A]/50">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-3 rounded-xl bg-[#261E35] text-[#FF6B4A] border border-[#FF6B4A]/30 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono text-[#FBBF24] uppercase tracking-wider block">
                      Email Address
                    </span>
                    <a
                      href={`mailto:${SOCIAL_LINKS.email}`}
                      className="text-[13px] sm:text-base font-semibold text-[#F8FAFC] hover:text-[#FF6B4A] transition-colors break-all rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                    >
                      <SquiggleUnderlineText text={SOCIAL_LINKS.email} strokeColor="#FF6B4A" />
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-2.5 rounded-lg bg-[#261E35] hover:bg-[#FF6B4A]/20 text-[#F8FAFC] hover:text-[#FF6B4A] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  title="Copy email to clipboard"
                  aria-label="Copy email address"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </TiltCard3D>

            {/* Phone Card */}
            <TiltCard3D className="bg-[#1A1724]/80 p-4 sm:p-6 border border-[#261E35] hover:border-[#F59E0B]/50">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#261E35] text-[#F59E0B] border border-[#F59E0B]/30 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono text-[#FBBF24] uppercase tracking-wider block">
                    Phone / WhatsApp
                  </span>
                  <a
                    href={`tel:${SOCIAL_LINKS.phone.replace(/\s+/g, '')}`}
                    className="text-sm sm:text-base font-semibold text-[#F8FAFC] hover:text-[#F59E0B] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                  >
                    {SOCIAL_LINKS.phone}
                  </a>
                </div>
              </div>
            </TiltCard3D>

            {/* Location Card */}
            <TiltCard3D className="bg-[#1A1724]/80 p-4 sm:p-6 border border-[#261E35] hover:border-[#FBBF24]/50">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#261E35] text-[#FBBF24] border border-[#FBBF24]/30 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono text-[#FBBF24] uppercase tracking-wider block">
                    Location
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-[#F8FAFC]">
                    {SOCIAL_LINKS.location}
                  </span>
                </div>
              </div>
            </TiltCard3D>

            {/* Secondary Buttons: #1A1724 with #F8FAFC text */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                title="Open GitHub Profile"
                className="p-4 rounded-2xl bg-[#1A1724] border border-[#261E35] hover:border-[#FF6B4A] flex items-center justify-center gap-2 text-[#F8FAFC] hover:text-[#FF6B4A] text-sm font-medium transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              >
                <Github className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <SquiggleUnderlineText text="GitHub" strokeColor="#FF6B4A" />
              </a>

              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                title="Open LinkedIn Profile"
                className="p-4 rounded-2xl bg-[#1A1724] border border-[#261E35] hover:border-[#F59E0B] flex items-center justify-center gap-2 text-[#F8FAFC] hover:text-[#F59E0B] text-sm font-medium transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              >
                <Linkedin className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <SquiggleUnderlineText text="LinkedIn" strokeColor="#F59E0B" />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#1A1724]/80 p-5 sm:p-8 rounded-3xl border border-[#261E35] relative">
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">
                <ScrambleDecodeText text="Send a Message" />
              </h3>
              <p className="text-xs text-[#F8FAFC]/70 mb-6">
                Fill in the details below to send a message directly to my inbox, or copy the formatted draft.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Official Web3Forms honeypot field (invisible to human visitors) */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={botcheck}
                  onChange={(e) => setBotcheck(e.target.checked)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-mono text-[#FBBF24] mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      aria-invalid={Boolean(errors.name)}
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      placeholder="Your Name"
                      className={`w-full px-4 py-2.5 rounded-xl text-sm bg-[#0D0B12] border text-[#F8FAFC] placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]/45 transition-colors ${
                        errors.name
                          ? 'border-[#FF6B4A] focus:border-[#FF6B4A]'
                          : 'border-[#261E35] focus:border-[#FF6B4A]'
                      }`}
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 text-[11px] font-mono text-[#FF6B4A] flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-mono text-[#FBBF24] mb-1.5">
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      aria-invalid={Boolean(errors.email)}
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      placeholder="Your Email"
                      className={`w-full px-4 py-2.5 rounded-xl text-sm bg-[#0D0B12] border text-[#F8FAFC] placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]/45 transition-colors ${
                        errors.email
                          ? 'border-[#FF6B4A] focus:border-[#FF6B4A]'
                          : 'border-[#261E35] focus:border-[#FF6B4A]'
                      }`}
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 text-[11px] font-mono text-[#FF6B4A] flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-mono text-[#FBBF24] mb-1.5">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Project Inquiry / Job Opportunity"
                    className="w-full px-4 py-2.5 rounded-xl text-sm bg-[#0D0B12] border border-[#261E35] focus:border-[#FF6B4A] text-[#F8FAFC] placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]/45 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono text-[#FBBF24] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    aria-invalid={Boolean(errors.message)}
                    value={formData.message}
                    onChange={(e) => {
                      setFormData({ ...formData, message: e.target.value });
                      if (errors.message) setErrors({ ...errors, message: undefined });
                    }}
                    placeholder="Hello Manoj, I'd like to discuss..."
                    className={`w-full px-4 py-2.5 rounded-xl text-sm bg-[#0D0B12] border text-[#F8FAFC] placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]/45 transition-colors resize-none ${
                      errors.message
                        ? 'border-[#FF6B4A] focus:border-[#FF6B4A]'
                        : 'border-[#261E35] focus:border-[#FF6B4A]'
                    }`}
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1 text-[11px] font-mono text-[#FF6B4A] flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                {status && (
                  <div
                    role={status.type === 'error' ? 'alert' : 'status'}
                    className={`flex items-start gap-2.5 p-3.5 rounded-xl bg-[#261E35] border text-xs font-mono ${
                      status.type === 'success'
                        ? 'border-emerald-400/40 text-[#FBBF24]'
                        : 'border-[#FF6B4A]/50 text-[#FF6B4A]'
                    }`}
                  >
                    {status.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#FF6B4A]" />
                    )}
                    <span>{status.text}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  {/* Primary CTA Button: Gradient from #FF6B4A to #F59E0B with #0D0B12 dark text */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-3.5 px-6 rounded-xl bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] text-[#0D0B12] font-bold text-sm flex items-center justify-center gap-2 hover:shadow-[0_0_25px_rgba(255,107,74,0.35)] transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 text-[#0D0B12] animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-[#0D0B12]" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>

                  {/* Secondary Fallback Action */}
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleCopyMessageDraft}
                    title="Copy formatted message draft if no email app is installed"
                    className="py-3.5 px-5 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#FF6B4A]/50 hover:bg-[#261E35] text-[#F8FAFC] font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  >
                    <Copy className="w-4 h-4 text-[#FF6B4A]" />
                    <span>Copy Draft</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
