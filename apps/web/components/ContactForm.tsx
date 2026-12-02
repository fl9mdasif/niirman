"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Turnstile } from "@marsidev/react-turnstile";
import { CheckCircle2 } from "lucide-react";
import { inquiryLeadSchema, type InquiryLeadInput } from "@niirman/shared";
import { FormField, formFieldInput as field } from "@/components/ui/FormField";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Status = "idle" | "submitting" | "success" | "error";

/** "Send us a message" form on the Contact page. Mirrors BuyNowModal's pattern as a plain section. */
export function ContactForm() {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const { register, handleSubmit, setValue, formState, reset } = useForm<InquiryLeadInput>({
    resolver: standardSchemaResolver(inquiryLeadSchema),
    // The schema requires a token, so it lives in the form's own data (see BuyNowModal).
    defaultValues: { type: "inquiry", website: "", turnstileToken: "unverified" },
  });

  async function send(lead: InquiryLeadInput) {
    if (!apiUrl) return setStatus("error");
    setStatus("submitting");
    try {
      const response = await fetch(new URL("/leads/inquiry", apiUrl).toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      if (response.ok) {
        setStatus("success");
        reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p role="status" className="flex flex-col items-center gap-3 rounded-3xl border border-cream/10 bg-glass p-8 text-center">
        <CheckCircle2 aria-hidden="true" className="size-10 text-amber" strokeWidth={1.5} />
        <span className="font-display text-xl text-cream">Message received</span>
        <span className="font-body text-cream/80">We will get back to you soon.</span>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(send)} className="grid gap-2.5 rounded-3xl border border-cream/10 bg-glass p-6 sm:p-8">
      {/* Spam trap: real people never see or fill this. */}
      <input {...register("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <FormField id={`${id}-name`} label="Full name" error={formState.errors.fullName?.message}>
        <input id={`${id}-name`} autoComplete="name" className={field} {...register("fullName")} />
      </FormField>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <FormField
          id={`${id}-phone`}
          label="Phone"
          help="A Bangladesh mobile number, for example 01712345678"
          error={formState.errors.phone?.message}
        >
          <input id={`${id}-phone`} type="tel" inputMode="tel" autoComplete="tel" className={field} {...register("phone")} />
        </FormField>
        <FormField id={`${id}-email`} label="Email (optional)" error={formState.errors.email?.message}>
          <input id={`${id}-email`} type="email" autoComplete="email" className={field} {...register("email")} />
        </FormField>
      </div>

      <FormField id={`${id}-subject`} label="Subject" error={formState.errors.subject?.message}>
        <input id={`${id}-subject`} className={field} {...register("subject")} />
      </FormField>

      <FormField id={`${id}-message`} label="Message" error={formState.errors.message?.message}>
        <textarea id={`${id}-message`} rows={4} className={field} {...register("message")} />
      </FormField>

      {turnstileKey && <Turnstile siteKey={turnstileKey} options={{ theme: "dark" }} onSuccess={(token) => setValue("turnstileToken", token)} />}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-2 min-h-12 w-full rounded-full bg-amber font-semibold text-ink transition-colors hover:bg-amber/90 disabled:opacity-70"
      >
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>

      <p role="status" className="font-body min-h-5 text-sm text-amber">
        {status === "error" &&
          (apiUrl
            ? "Could not send the message. Please try again, or call us directly."
            : "Online messaging is not connected yet, so nothing was sent. Please call us.")}
        {status === "idle" && formState.submitCount > 0 && !formState.isValid &&
          (formState.errors.turnstileToken ? "The security check did not finish. Please reload the page and try again." : "Please check the highlighted fields.")}
      </p>
    </form>
  );
}
