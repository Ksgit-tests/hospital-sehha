// src/features/auth/pages/RegisterPatientPage.tsx
import { useState, useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../services/auth.api";
import { extractValidationErrors } from "../../../lib/api.helpers";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

// ─── Schémas par étape ───────────────────────────────────────────────────────
const step1Schema = z
  .object({
    cin: z
      .string()
      .regex(/^[A-Z]{1,2}[0-9]{6,7}$/i, "CIN invalide (ex: AB123456)"),
    first_name: z.string().min(2, "Prénom requis"),
    last_name: z.string().min(2, "Nom requis"),
    email: z.string().email("E-mail invalide"),
    phone: z
      .string()
      .regex(/^(\+212|0)[5-7][0-9]{8}$/, "Numéro marocain invalide"),
    password: z.string().min(8, "8 caractères minimum"),
    password_confirm: z.string(),
  })
  .refine((d) => d.password === d.password_confirm, {
    message: "Les mots de passe ne correspondent pas",
    path: ["password_confirm"],
  });

const step2Schema = z.object({
  blood_type: z.enum([
    "A+",
    "A-",
    "B+",
    "B-",
    "AB+",
    "AB-",
    "O+",
    "O-",
    "unknown",
  ]),
  allergies: z.string().optional(),
  medical_history: z.string().optional(),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

// ─── Indicateur d'étape ──────────────────────────────────────────────────────
function StepIndicator({ current, total, _ }: { current: number; total: number; _: (k: string) => string }) {
  const labels = [_("auth.register.step_identity"), _("auth.register.step_medical"), _("auth.register.step_confirmation")];
  return (
    <div className="flex items-center gap-0">
      {Array.from({ length: total }).map((_, i) => {
        const done = i < current - 1;
        const active = i === current - 1;
        return (
          <div key={i} className="flex items-center">
            <div
              className={[
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
                done
                  ? "bg-primary text-white"
                  : active
                    ? "bg-primary text-white ring-4 ring-primary/20"
                    : "bg-surface-container-low text-outline",
              ].join(" ")}
            >
              {done ? (
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <span
              className={[
                "text-xs font-medium ml-1.5",
                active ? "text-primary" : "text-outline",
              ].join(" ")}
            >
              {labels[i]}
            </span>
            {i < total - 1 && (
              <div
                className={[
                  "mx-2 sm:mx-3 h-0.5 w-4 sm:w-8 transition-all",
                  done ? "bg-primary" : "bg-border-subtle",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Field wrapper ────────────────────────────────────────────────────────────
function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-on-surface-variant">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-outline">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

// Classe commune pour les inputs
const inputCls = (hasError: boolean) =>
  [
    "w-full h-11 px-4 rounded-xl border text-sm outline-none bg-surface transition-colors placeholder:text-outline",
    hasError
      ? "border-danger focus:ring-2 focus:ring-danger/20"
      : "border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/15",
  ].join(" ");

// ─── OTP 6 champs ─────────────────────────────────────────────────────────────
function OtpInput({ onComplete, _ }: { onComplete: (code: string) => void; _: (k: string) => string }) {
  const [digits, setDigits] = useState(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    if (d && i < 5) refs.current[i + 1]?.focus();
    const code = [...next.slice(0, i), d, ...next.slice(i + 1)].join("");
    if (code.replace(/\s/g, "").length === 6 && !next.includes(""))
      onComplete(code);
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      if (digits[i]) {
        const n = [...digits];
        n[i] = "";
        setDigits(n);
      } else if (i > 0) refs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const n = Array(6)
      .fill("")
      .map((_, i) => p[i] ?? "");
    setDigits(n);
    refs.current[Math.min(p.length, 5)]?.focus();
    if (p.length === 6) onComplete(p);
  };

  return (
    <div className="flex gap-2 sm:gap-3 justify-center" onPaste={handlePaste}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]"
          maxLength={1}
          value={d}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          aria-label={_("auth.otp.digit_label").replace("{n}", String(i + 1))}
          className={[
            "w-10 sm:w-12 h-12 sm:h-14 text-center text-lg sm:text-xl font-bold rounded-xl border-2 outline-none bg-surface transition-all",
            d
              ? "border-primary text-primary"
              : "border-border-subtle text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/15",
          ].join(" ")}
        />
      ))}
    </div>
  );
}

// ─── Composant principal ─────────────────────────────────────────────────────
export function RegisterPatientPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const [step, setStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  // ── Étape 1 ────────────────────────────────────────────────────────────────
  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: { blood_type: "unknown" },
  });

  const cinId = useId();
  const firstNameId = useId();
  const lastNameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const bloodId = useId();
  const allergiesId = useId();
  const historyId = useId();

  const handleStep1 = (data: Step1Data) => {
    setStep1Data(data);
    setApiError(null);
    setStep(2);
  };

  // ── Étape 2 → soumettre tout ───────────────────────────────────────────────
  const handleStep2 = async (data: Step2Data) => {
    if (!step1Data) return;
    setIsLoading(true);
    setApiError(null);
    setFieldErrors({});

    try {
      await authApi.registerPatient({
        firstName: step1Data.first_name,
        lastName: step1Data.last_name,
        cin: step1Data.cin,
        email: step1Data.email,
        phone: step1Data.phone,
        password: step1Data.password,
        password_confirmation: step1Data.password_confirm,
        weight: undefined,
        height: undefined,
        bloodGroup: data.blood_type === "unknown" ? undefined : data.blood_type,
        allergies: data.allergies ? data.allergies.split(",").map((a) => a.trim()).filter(Boolean) : undefined,
        medicalHistory: data.medical_history || undefined,
      });
      setStep(3);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 422) {
        setFieldErrors(extractValidationErrors(err));
      } else {
        setApiError(
          status === 429
            ? _("auth.error.too_many")
            : _("auth.error.generic"),
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── Étape 3 — vérification OTP e-mail ─────────────────────────────────────
  const handleOtp = async (code: string) => {
    setIsLoading(true);
    setApiError(null);
    try {
      await authApi.verifyEmailOtp(code);
      navigate("/login", { state: { registered: true } });
    } catch {
      setApiError(_("auth.error.otp_wrong"));
      setIsLoading(false);
    }
  };

  const bloodTypes = [
    "A+",
    "A-",
    "B+",
    "B-",
    "AB+",
    "AB-",
    "O+",
    "O-",
    "unknown",
  ] as const;

  return (
    <div className="min-h-screen bg-background flex items-start justify-center px-4 py-10">
      <div className="w-full max-w-[480px]">
        {/* Logo */}
        <Link to="/login" className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="white"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M22 12h-4l-3 9L9 3l-3 9H2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-primary text-xl font-bold">Sehha</span>
        </Link>

        {/* Stepper */}
        <div className="mb-8">
          <StepIndicator current={step} total={3} _={_} />
        </div>

        {/* Titres */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-on-surface">
            {step === 1 && _( "auth.register.patient_title" )}
            {step === 2 && _( "auth.register.medical_title" )}
            {step === 3 && _( "auth.register.verify_title" )}
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            {step === 1 && _( "auth.register.step1_desc" )}
            {step === 2 &&
              _( "auth.register.step2_desc_medical" )}
            {step === 3 &&
              `${_( "auth.register.step3_sent_to" )} ${step1Data?.email}`}
          </p>
        </div>

        {/* Erreur API globale */}
        {apiError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-danger-light border border-danger/20 rounded-xl px-4 py-3 text-danger mb-5"
          >
            <svg
              className="shrink-0 mt-0.5"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-sm">{apiError}</p>
          </div>
        )}

        {/* ── ÉTAPE 1 ────────────────────────────────────────────────────────── */}
        {step === 1 && (
          <form
            onSubmit={form1.handleSubmit(handleStep1)}
            className="space-y-4"
            noValidate
          >
            <div className="grid grid-cols-2 gap-4">
              <Field
                id={firstNameId}
                label={_( "auth.register.firstname" )}
                error={form1.formState.errors.first_name?.message}
              >
                <input
                  {...form1.register("first_name")}
                  id={firstNameId}
                  type="text"
                  autoComplete="given-name"
                  placeholder={_( "auth.register.firstname_placeholder" )}
                  className={inputCls(!!form1.formState.errors.first_name)}
                />
              </Field>
              <Field
                id={lastNameId}
                label={_( "auth.register.lastname" )}
                error={form1.formState.errors.last_name?.message}
              >
                <input
                  {...form1.register("last_name")}
                  id={lastNameId}
                  type="text"
                  autoComplete="family-name"
                  placeholder={_( "auth.register.lastname_placeholder" )}
                  className={inputCls(!!form1.formState.errors.last_name)}
                />
              </Field>
            </div>

            <Field
              id={cinId}
              label={_( "auth.register.cin" )}
              error={form1.formState.errors.cin?.message}
              hint={_( "auth.register.cin_hint" )}
            >
              <input
                {...form1.register("cin")}
                id={cinId}
                type="text"
                placeholder={_( "auth.register.cin_placeholder" )}
                autoCapitalize="characters"
                className={inputCls(!!form1.formState.errors.cin)}
              />
            </Field>

            <Field
              id={emailId}
              label={_( "auth.register.email" )}
              error={form1.formState.errors.email?.message}
            >
              <input
                {...form1.register("email")}
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder={_( "auth.register.email_placeholder" )}
                className={inputCls(!!form1.formState.errors.email)}
              />
            </Field>

            <Field
              id={phoneId}
              label={_( "auth.register.phone" )}
              error={form1.formState.errors.phone?.message}
              hint={_( "auth.register.phone_hint" )}
            >
              <input
                {...form1.register("phone")}
                id={phoneId}
                type="tel"
                autoComplete="tel"
                placeholder={_( "auth.register.phone_placeholder" )}
                className={inputCls(!!form1.formState.errors.phone)}
              />
            </Field>

            <Field
              id={passwordId}
              label={_( "auth.register.password" )}
              error={form1.formState.errors.password?.message}
              hint={_( "auth.register.password_hint" )}
            >
              <input
                {...form1.register("password")}
                id={passwordId}
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className={inputCls(!!form1.formState.errors.password)}
              />
            </Field>

            <Field
              id={confirmId}
              label={_( "auth.register.confirm_password" )}
              error={form1.formState.errors.password_confirm?.message}
            >
              <input
                {...form1.register("password_confirm")}
                id={confirmId}
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className={inputCls(!!form1.formState.errors.password_confirm)}
              />
            </Field>

            <button
              type="submit"
              className="w-full h-11 mt-2 rounded-xl bg-primary text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-container transition-all focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {_( "auth.register.continue" )}
            </button>
          </form>
        )}

        {/* ── ÉTAPE 2 ────────────────────────────────────────────────────────── */}
        {step === 2 && (
          <form
            onSubmit={form2.handleSubmit(handleStep2)}
            className="space-y-4"
            noValidate
          >
            <Field
              id={bloodId}
              label={_( "auth.register.blood_type" )}
              error={form2.formState.errors.blood_type?.message}
            >
              <select
                {...form2.register("blood_type")}
                id={bloodId}
                className={inputCls(!!form2.formState.errors.blood_type)}
              >
                <option value="unknown">{_( "auth.register.blood_unknown" )}</option>
                {bloodTypes
                  .filter((t) => t !== "unknown")
                  .map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
              </select>
            </Field>

            <Field
              id={allergiesId}
              label={_( "auth.register.allergies" )}
              error={fieldErrors.allergies}
              hint={_( "auth.register.allergies_hint" )}
            >
              <textarea
                {...form2.register("allergies")}
                id={allergiesId}
                rows={3}
                placeholder={_( "auth.register.allergies_placeholder" )}
                className={[
                  inputCls(!!fieldErrors.allergies),
                  "h-auto py-3 resize-none",
                ].join(" ")}
              />
            </Field>

            <Field
              id={historyId}
              label={_( "auth.register.medical_history" )}
              error={fieldErrors.medical_history}
              hint={_( "auth.register.medical_history_hint" )}
            >
              <textarea
                {...form2.register("medical_history")}
                id={historyId}
                rows={3}
                placeholder={_( "auth.register.medical_history_placeholder" )}
                className={[
                  inputCls(!!fieldErrors.medical_history),
                  "h-auto py-3 resize-none",
                ].join(" ")}
              />
            </Field>

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 h-11 rounded-xl border border-border-subtle text-sm font-medium text-on-surface-variant hover:bg-surface-container-low transition-all"
              >
                {_( "auth.register.back" )}
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 h-11 rounded-xl bg-primary text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-container transition-all disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {_( "auth.register.submitting" )}
                  </>
                ) : (
                  _( "auth.register.create_account" )
                )}
              </button>
            </div>
          </form>
        )}

        {/* ── ÉTAPE 3 — OTP ──────────────────────────────────────────────────── */}
        {step === 3 && (
          <div className="space-y-6">
            <OtpInput onComplete={handleOtp} _={_} />
            {isLoading && (
              <div className="flex justify-center">
                <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            )}
            <p className="text-xs text-center text-outline">
              {_( "auth.register.not_received" )}{" "}
              <button
                type="button"
                onClick={() => authApi.requestOtp()}
                className="text-primary hover:underline font-medium"
              >
                {_( "auth.register.resend_code" )}
              </button>
            </p>
          </div>
        )}

        {/* Lien connexion */}
        {step < 3 && (
          <p className="text-center text-sm text-on-surface-variant mt-6">
            {_( "auth.register.has_account" )}{" "}
            <Link
              to="/login"
              className="text-primary font-medium hover:underline"
            >
              {_( "auth.register.login_link" )}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
