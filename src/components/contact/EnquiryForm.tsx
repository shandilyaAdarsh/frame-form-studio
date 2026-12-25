"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import {
  BUDGET_RANGES,
  PROJECT_TYPES,
  TIMELINES,
} from "@/lib/validation/schemas";
import { cn } from "@/lib/utils/cn";

interface EnquiryFormProps {
  defaultProjectType?: string;
  compact?: boolean;
  storageMode?: "supabase" | "local";
}

type FieldErrors = Partial<Record<string, string[]>>;

export function EnquiryForm({
  defaultProjectType,
  compact = false,
  storageMode = "local",
}: EnquiryFormProps) {
  const initialType = PROJECT_TYPES.includes(
    defaultProjectType as (typeof PROJECT_TYPES)[number]
  )
    ? (defaultProjectType as (typeof PROJECT_TYPES)[number])
    : "Branding";

  const [renderedAt, setRenderedAt] = useState<number>(0);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState<string>(initialType);
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_RANGES[2]);
  const [timeline, setTimeline] = useState<string>(TIMELINES[1]);
  const [description, setDescription] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState<{
    id: string;
    message: string;
    storageMode: string;
  } | null>(null);

  useEffect(() => {
    setRenderedAt(Date.now());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const localErrors: FieldErrors = {};
    if (fullName.trim().length < 2) {
      localErrors.full_name = ["Please enter your full name."];
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      localErrors.email = ["Please enter a valid email address."];
    }
    if (description.trim().length < 20) {
      localErrors.description = [
        "Please share at least 20 characters about what you are making.",
      ];
    }
    if (referenceUrl.trim() && !/^https?:\/\//i.test(referenceUrl.trim())) {
      localErrors.reference_url = [
        "Reference URL must start with http:// or https://",
      ];
    }
    if (!privacyConsent) {
      localErrors.privacy_consent = [
        "Please confirm privacy consent before submitting.",
      ];
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setErrorMessage("Please review the highlighted fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          company: company.trim(),
          project_type: projectType,
          budget_range: budgetRange,
          timeline,
          description: description.trim(),
          reference_url: referenceUrl.trim(),
          privacy_consent: privacyConsent,
          website_url: honeypot,
          rendered_at: renderedAt || Date.now() - 2000,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        message?: string;
        storageMode?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!res.ok || !data.ok || !data.id) {
        setFieldErrors(data.fieldErrors || {});
        setErrorMessage(
          data.error || "Unable to submit your enquiry. Please try again."
        );
        return;
      }

      setSuccess({
        id: data.id,
        message:
          data.message || "Your project enquiry has been saved securely.",
        storageMode: data.storageMode || storageMode,
      });

      setFullName("");
      setEmail("");
      setCompany("");
      setDescription("");
      setReferenceUrl("");
      setPrivacyConsent(false);
    } catch {
      setErrorMessage(
        "A network error occurred while saving your enquiry. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div
        role="status"
        aria-live="polite"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="border border-terracotta bg-graphite py-12 px-8 md:p-12 space-y-6"
      >
        <div className="flex items-center gap-3 text-terracotta">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="ff-coord">Brief Confirmed</p>
        </div>
        <h3 className="ff-display text-3xl md:text-5xl font-black text-warmwhite">
          THANK YOU.<br />WE RECEIVED YOUR BRIEF.
        </h3>
        <p className="max-w-xl text-sm leading-relaxed text-ivory/80 md:text-base">
          {success.message}
        </p>
        <div className="border-t border-ivory/15 pt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="ff-coord text-stone">
            Ref: <span className="text-warmwhite">{success.id}</span> · Mode:{" "}
            {success.storageMode.toUpperCase()}
          </p>
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              setRenderedAt(Date.now());
            }}
            className="ff-coord text-warmwhite hover:text-terracotta transition-colors"
          >
            Submit another enquiry →
          </button>
        </div>
      </motion.div>
    );
  }

  const inputBase =
    "w-full border-0 border-b border-ivory/25 bg-transparent px-0 py-3.5 text-[15px] text-warmwhite placeholder:text-stone/70 focus:border-terracotta focus:outline-none transition-colors rounded-none";
  const labelBase = "block ff-coord text-stone mb-1";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="ff_website_url">Leave blank</label>
        <input
          id="ff_website_url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {errorMessage ? (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 border-l-2 border-terracotta bg-graphite px-4 py-3.5 text-sm text-warmwhite"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-terracotta" aria-hidden="true" />
          <p>{errorMessage}</p>
        </motion.div>
      ) : null}

      <div className={cn("grid grid-cols-1 gap-x-10 gap-y-8", !compact && "md:grid-cols-2")}>
        <div>
          <label htmlFor="ff-full-name" className={labelBase}>
            Full Name *
          </label>
          <input
            id="ff-full-name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Rivera"
            className={cn(inputBase, fieldErrors.full_name && "border-terracotta")}
          />
          {fieldErrors.full_name?.[0] ? (
            <p className="mt-1.5 text-xs text-terracotta">{fieldErrors.full_name[0]}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="ff-email" className={labelBase}>
            Email Address *
          </label>
          <input
            id="ff-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@brand.com"
            className={cn(inputBase, fieldErrors.email && "border-terracotta")}
          />
          {fieldErrors.email?.[0] ? (
            <p className="mt-1.5 text-xs text-terracotta">{fieldErrors.email[0]}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="ff-company" className={labelBase}>
            Company or Brand
          </label>
          <input
            id="ff-company"
            type="text"
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Optional"
            className={inputBase}
          />
        </div>

        <div>
          <label htmlFor="ff-project-type" className={labelBase}>
            Project Type *
          </label>
          <select
            id="ff-project-type"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className={inputBase}
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type} className="bg-forest text-warmwhite">
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ff-budget" className={labelBase}>
            Budget Range *
          </label>
          <select
            id="ff-budget"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className={inputBase}
          >
            {BUDGET_RANGES.map((range) => (
              <option key={range} value={range} className="bg-forest text-warmwhite">
                {range}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ff-timeline" className={labelBase}>
            Expected Timeline *
          </label>
          <select
            id="ff-timeline"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className={inputBase}
          >
            {TIMELINES.map((item) => (
              <option key={item} value={item} className="bg-forest text-warmwhite">
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="ff-reference-url" className={labelBase}>
          Reference URL
        </label>
        <input
          id="ff-reference-url"
          type="url"
          value={referenceUrl}
          onChange={(e) => setReferenceUrl(e.target.value)}
          placeholder="https://example.com (optional)"
          className={cn(inputBase, fieldErrors.reference_url && "border-terracotta")}
        />
        {fieldErrors.reference_url?.[0] ? (
          <p className="mt-1.5 text-xs text-terracotta">{fieldErrors.reference_url[0]}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="ff-description" className={labelBase}>
          Project Description *
        </label>
        <textarea
          id="ff-description"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell us what you are building, what makes it matter, and where you want to take it..."
          className={cn(
            inputBase,
            "resize-y",
            fieldErrors.description && "border-terracotta"
          )}
        />
        {fieldErrors.description?.[0] ? (
          <p className="mt-1.5 text-xs text-terracotta">{fieldErrors.description[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={privacyConsent}
            onChange={(e) => setPrivacyConsent(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#C56A45] bg-forest border border-ivory/35"
          />
          <span className="text-xs leading-relaxed text-stone">
            I consent to FRAME / FORM storing these details solely to review and
            respond to my enquiry.
          </span>
        </label>
        {fieldErrors.privacy_consent?.[0] ? (
          <p className="text-xs text-terracotta">{fieldErrors.privacy_consent[0]}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-5 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex items-center justify-center gap-3 bg-terracotta px-8 py-4 font-mono text-[11px] font-semibold tracking-[0.15em] text-warmwhite uppercase transition-colors hover:bg-ivory hover:text-forest disabled:opacity-60"
          data-cursor="SEND"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving Brief...
            </>
          ) : (
            <>
              Send Project Brief
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>

        <p className="ff-coord text-stone">
          Backend:{" "}
          <span className="text-ivory/85">
            {storageMode === "supabase" ? "Supabase (RLS)" : "Local Datastore"}
          </span>
        </p>
      </div>
    </form>
  );
}
