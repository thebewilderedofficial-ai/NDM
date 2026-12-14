import React, { useState, useEffect } from "react";
import { X, Copy, Check, Mail, ExternalLink, ArrowLeft } from "lucide-react";
import { Service } from "../types";
import BriefStepIndicator, { StepItem } from "./BriefStepIndicator";

interface ServiceModalProps {
  service: Service;
  isOpen: boolean;
  onClose: () => void;
  whatsappNumber?: string;
  agencyEmail?: string;
}

const BRIEF_STEPS: StepItem[] = [
  { id: 1, label: "Details", description: "About your project" },
  { id: 2, label: "Preparing", description: "Formatting summary" },
  { id: 3, label: "Send", description: "Ready to email" },
];

const LOADING_STEPS = [
  "Reviewing your details...",
  "Formatting your quote request...",
  "Preparing your email...",
];

export default function ServiceModal({
  service,
  isOpen,
  onClose,
  agencyEmail = "notoriousdigitalmedia@gmail.com",
}: ServiceModalProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [dispatchedInfo, setDispatchedInfo] = useState<{
    mailtoUrl: string;
    gmailWebUrl: string;
    subject: string;
    body: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [customNotes, setCustomNotes] = useState("");

  useEffect(() => {
    setFormData({});
    setDispatchedInfo(null);
    setLoading(false);
    setCopied(false);
    setCustomNotes("");
  }, [service]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < LOADING_STEPS.length - 1) {
            return prev + 1;
          }
          if (interval) clearInterval(interval);
          return prev;
        });
      }, 320);
    } else {
      setLoadingStep(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loading]);

  if (!isOpen) return null;

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const getClientIdentifier = () => {
    return (
      formData.brandName ||
      formData.username ||
      formData.desiredUsername ||
      formData.handle ||
      formData.name ||
      formData.company ||
      ""
    );
  };

  const buildEmailContent = () => {
    const clientIdentifier = getClientIdentifier();
    const subject = `Quote Request: ${service.title}${
      clientIdentifier ? ` - ${clientIdentifier}` : ""
    }`;

    const fieldLines: string[] = [];

    service.fields.forEach((f) => {
      const val = formData[f.name];
      if (val && typeof val === "string" && val.trim()) {
        fieldLines.push(`- ${f.label}:\n  ${val.trim()}`);
      }
    });

    Object.entries(formData).forEach(([k, v]) => {
      const isKnown = service.fields.some((f) => f.name === k);
      if (!isKnown && v && typeof v === "string" && v.trim()) {
        const friendlyName = k
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (s) => s.toUpperCase());
        fieldLines.push(`- ${friendlyName}:\n  ${v.trim()}`);
      }
    });

    if (customNotes.trim()) {
      fieldLines.push(`- Additional Notes & Timeline:\n  ${customNotes.trim()}`);
    }

    const dateStr = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const body = `Hello Notorious Digital Media Team,

I would like to request a quote and scope review for the following service:

Service: ${service.title}
Date: ${dateStr}

Project Details:
${fieldLines.length > 0 ? fieldLines.join("\n\n") : "- No specific fields entered."}

Please reply with estimated pricing, timeline, and next steps.

Thank you!
`;

    return { subject, body };
  };

  const getEmailUrls = () => {
    const { subject, body } = buildEmailContent();
    const mailtoUrl = `mailto:${agencyEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    const gmailWebUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      agencyEmail
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { mailtoUrl, gmailWebUrl, subject, body };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setDispatchedInfo(null);

    setTimeout(() => {
      const urls = getEmailUrls();
      setDispatchedInfo(urls);
      setLoading(false);

      try {
        window.location.href = urls.mailtoUrl;
      } catch (err) {
        console.warn("Mailto redirect skipped:", err);
      }
    }, 900);
  };

  const copyBriefText = () => {
    if (!dispatchedInfo) return;
    navigator.clipboard.writeText(dispatchedInfo.body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentStep = dispatchedInfo && !loading ? 3 : loading ? 2 : 1;
  const requiredCount = service.fields.length;
  const filledCount = service.fields.filter((f) =>
    formData[f.name]?.trim()
  ).length;
  const completionDetail =
    currentStep === 1
      ? `${filledCount} of ${requiredCount} fields completed`
      : currentStep === 2
      ? LOADING_STEPS[loadingStep] || "Preparing..."
      : "Ready to send";

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
      id="service-advisory-modal"
    >
      <div className="flex items-center justify-center min-h-screen px-4 py-8 text-center sm:block sm:p-6">
        {/* Backdrop */}
        <div
          className="fixed inset-0 transition-opacity bg-zinc-950/70 backdrop-blur-sm"
          aria-hidden="true"
          onClick={onClose}
        />

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div
          className="inline-block w-full max-w-xl my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl relative"
          id="agency-modal-panel"
        >
          {/* Header */}
          <div className="px-5 sm:px-6 py-5 bg-white dark:bg-[#111114] border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-start gap-4">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-0.5">
                Request a Quote &middot; {service.badge}
              </p>
              <h3
                id="modal-title"
                className="text-lg sm:text-xl font-bold font-display text-zinc-950 dark:text-white leading-tight"
              >
                {service.title}
              </h3>
            </div>
            <button
              onClick={onClose}
              aria-label="Close quote form"
              className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <BriefStepIndicator
            steps={BRIEF_STEPS}
            currentStep={currentStep}
            completionDetail={completionDetail}
            isProcessing={loading}
          />

          <div className="p-5 sm:p-6">
            {!dispatchedInfo && !loading && (
              <form
                onSubmit={handleSubmit}
                className="space-y-4"
                id="service-brief-form"
              >
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {service.description}
                </p>

                <div className="space-y-4 pt-1">
                  {service.fields.map((field) => (
                    <div key={field.name} className="flex flex-col">
                      <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        {field.label}
                      </label>

                      {field.type === "select" ? (
                        <select
                          required
                          value={formData[field.name] || ""}
                          onChange={(e) =>
                            handleInputChange(field.name, e.target.value)
                          }
                          className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-950 dark:text-white text-sm focus:outline-none focus:border-blue-500 transition"
                        >
                          <option value="">Select an option...</option>
                          {field.options?.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : field.type === "textarea" ? (
                        <textarea
                          required
                          rows={3}
                          value={formData[field.name] || ""}
                          onChange={(e) =>
                            handleInputChange(field.name, e.target.value)
                          }
                          placeholder={field.placeholder}
                          className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-950 dark:text-white text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition resize-none"
                        />
                      ) : (
                        <input
                          required
                          type={field.type}
                          value={formData[field.name] || ""}
                          onChange={(e) =>
                            handleInputChange(field.name, e.target.value)
                          }
                          placeholder={field.placeholder}
                          className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-950 dark:text-white text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition"
                        />
                      )}
                    </div>
                  ))}

                  {/* Optional Notes */}
                  <div className="flex flex-col">
                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 flex items-center justify-between">
                      <span>Additional Notes or Target Timeline</span>
                      <span className="text-zinc-400 dark:text-zinc-500 font-normal">
                        Optional
                      </span>
                    </label>
                    <textarea
                      rows={2}
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                      placeholder="Share any deadlines, links, or helpful context..."
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-950 dark:text-white text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Prepare Quote Email</span>
                  </button>
                  <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 mt-2.5">
                    Creates a pre-filled email addressed to {agencyEmail}.
                  </p>
                </div>
              </form>
            )}

            {/* Preparing Phase */}
            {loading && (
              <div
                className="py-12 flex flex-col items-center justify-center"
                id="modal-loading-screen"
              >
                <div className="w-10 h-10 rounded-full border-2 border-blue-600 border-t-transparent animate-spin mb-5" />
                <h4 className="text-zinc-950 dark:text-white font-display font-semibold text-base mb-1.5">
                  Preparing your request
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {LOADING_STEPS[loadingStep]}
                </p>
              </div>
            )}

            {/* Ready / Send Phase */}
            {dispatchedInfo && !loading && (
              <div
                className="py-4 text-center space-y-5"
                id="quote-dispatched-screen"
              >
                <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 flex items-center justify-center">
                  <Mail className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xl font-bold font-display text-zinc-950 dark:text-white">
                    Your email is ready
                  </h4>
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm max-w-md mx-auto leading-relaxed">
                    Your details have been formatted for{" "}
                    <strong className="text-zinc-950 dark:text-white font-medium">
                      {agencyEmail}
                    </strong>
                    . Use either button below if your email app didn&apos;t open
                    automatically.
                  </p>
                </div>

                {/* Request Summary */}
                <div className="max-w-md mx-auto text-left bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Your Request Summary
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {service.title}
                    </span>
                  </div>

                  <div className="max-h-44 overflow-y-auto space-y-2.5 pr-1 text-xs">
                    {service.fields.map((f) => {
                      const val = formData[f.name];
                      if (!val || !val.trim()) return null;
                      return (
                        <div key={f.name} className="flex flex-col">
                          <span className="text-zinc-500 dark:text-zinc-400">
                            {f.label}
                          </span>
                          <span className="text-zinc-900 dark:text-zinc-100 font-medium leading-relaxed">
                            {val.trim()}
                          </span>
                        </div>
                      );
                    })}

                    {customNotes.trim() && (
                      <div className="flex flex-col">
                        <span className="text-zinc-500 dark:text-zinc-400">
                          Additional Notes
                        </span>
                        <span className="text-zinc-900 dark:text-zinc-100 font-medium leading-relaxed">
                          {customNotes.trim()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-1 max-w-md mx-auto space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={dispatchedInfo.mailtoUrl}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition inline-flex items-center justify-center gap-2 text-sm"
                      id="launch-email-client-btn"
                    >
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>Open Email App</span>
                    </a>

                    <a
                      href={dispatchedInfo.gmailWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white py-3 px-4 rounded-xl font-medium transition inline-flex items-center justify-center gap-2 text-sm shrink-0"
                      id="launch-gmail-web-btn"
                    >
                      <ExternalLink className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                      <span>Open in Gmail</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <button
                      onClick={copyBriefText}
                      className="hover:text-zinc-950 dark:hover:text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">
                            Copied
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>

                    <span className="text-zinc-300 dark:text-zinc-700">&middot;</span>

                    <button
                      onClick={() => setDispatchedInfo(null)}
                      className="hover:text-zinc-950 dark:hover:text-white inline-flex items-center gap-1 transition cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Edit Details</span>
                    </button>

                    <span className="text-zinc-300 dark:text-zinc-700">&middot;</span>

                    <button
                      onClick={onClose}
                      className="hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
