// src/features/auth/pages/RegisterProfessionalPage.tsx
import { useState, useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { authApi } from "../services/auth.api";
import { extractValidationErrors } from "../../../lib/api.helpers";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

const step1Schema = z
  .object({
    first_name: z.string().min(2, "Prénom requis"),
    last_name: z.string().min(2, "Nom requis"),
    cin: z
      .string()
      .regex(/^[A-Z]{1,2}[0-9]{6,7}$/i, "CIN invalide (ex: AB123456)"),
    email: z.string().email("E-mail invalide"),
    phone: z
      .string()
      .regex(/^(\+212|0)[5-7][0-9]{8}$/, "Numéro marocain invalide"),
    password: z.string().min(8, "8 caractères minimum"),
    password_confirm: z.string(),
    role: z.enum(["medecin", "infirmier"]),
  })
  .refine((d) => d.password === d.password_confirm, {
    message: "Les mots de passe ne correspondent pas",
    path: ["password_confirm"],
  });
// Le type Step1Data est dérivé du schéma Zod, il contient les champs du formulaire d'inscription professionnel step1
type Step1Data = z.infer<typeof step1Schema>;

const step2Schema = z.object({
  specialty: z.string().min(2, "Spécialité requise"),
  years_experience: z.number().min(0).max(60),
  hospital: z.string().min(2, "Établissement requis").optional(),
});

type Step2Data = z.infer<typeof step2Schema>;

function StepIndicator({ current, total, _ }: { current: number; total: number; _: (k: string) => string }) {
  const labels = [_("auth.register.step_identity"), _("auth.register.step_medical_pro"), _("auth.register.step_validation")];
  return (
    <div className="flex items-center gap-0">
      {Array.from({ length: total }).map((_, i) => {
        const done = i < current - 1,
          active = i === current - 1;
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

const inputCls = (hasError: boolean) =>
  [
    "w-full h-11 px-4 rounded-xl border text-sm outline-none bg-surface transition-colors placeholder:text-outline",
    hasError
      ? "border-danger focus:ring-2 focus:ring-danger/20"
      : "border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/15",
  ].join(" ");

// ─── Zone upload diplôme ──────────────────────────────────────────────────────
function DiplomaUpload({
  onChange,
  error,
  _,
}: {
  onChange: (f: File | null) => void;
  error?: string;
  _: (k: string) => string;
}) {
  // State pour gérer le fichier sélectionné, l'état de drag-and-drop et les erreurs spécifiques au fichier
  const [file, setFile] = useState<File | null>(null);
  // pour stocker le fichier sélectionné
  const [dragOver, setDragOver] = useState(false);
  // error spécifique au fichier (ex: format/taille invalide) qui a priorité sur l'erreur API
  const [fileError, setFileError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validate = (f: File): string | null => {
    if (!ACCEPTED_TYPES.includes(f.type))
      return _( "auth.register.diploma_error_format" );
    if (f.size > MAX_FILE_SIZE) return _( "auth.register.diploma_error_size" );
    return null;
  };

  const handle = (f: File) => {
    const err = validate(f);
    setFileError(err);
    if (!err) {
      setFile(f);
      onChange(f);
    } else {
      onChange(null);
    }
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handle(f);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handle(f);
  };

  const displayError = fileError ?? error;

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={[
          "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all",
          "focus:outline-none focus:ring-2 focus:ring-primary/30",
          dragOver
            ? "border-primary bg-primary/5"
            : file
              ? "border-primary/40 bg-primary/3"
              : displayError
                ? "border-danger bg-danger-light"
                : "border-border-subtle hover:border-primary/40 hover:bg-surface-container-low",
        ].join(" ")}
      >
        {file ? (
          <div className="space-y-2">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mx-auto">
              <svg
                width="20"
                height="20"
                fill="none"
                stroke="#004e47"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <p className="text-sm font-medium text-primary">{file.name}</p>
            <p className="text-xs text-outline">
              {(file.size / 1024 / 1024).toFixed(2)} Mo
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                onChange(null);
                setFileError(null);
              }}
              className="text-xs text-danger hover:underline"
            >
              {_( "auth.register.diploma_delete" )}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="w-10 h-10 bg-surface-container-low rounded-xl flex items-center justify-center mx-auto">
              <svg
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="text-sm text-on-surface-variant font-medium">
              {_( "auth.register.diploma_label" )}
              <br />
              <span className="font-normal text-outline">
                {_( "auth.register.diploma_browse" )}
              </span>
            </p>
            <p className="text-xs text-outline">{_( "auth.register.diploma_format" )}</p>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={onInputChange}
      />
      {displayError && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
          {displayError}
        </p>
      )}
    </div>
  );
}

// ─── Composant principal ─────────────────────────────────────────────────────
export function RegisterProfessionalPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const [step, setStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [diplomaFile, setDiplomaFile] = useState<File | null>(null);
  const [diplomaError, setDiplomaError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: { years_experience: 1, specialty: "", hospital: "" },
  });
  // Génération d'IDs uniques pour les champs de formulaire afin d'associer les labels et les erreurs de manière accessible, en utilisant le hook useId de React
  const firstNameId = useId();
  const lastNameId = useId();
  const cinId = useId();
  const emailId = useId();
  const phoneId = useId();
  const roleId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const specialtyId = useId();
  const yearsId = useId();
  const hospitalId = useId();

  const watchRole = form1.watch("role");

  const handleStep1 = (data: Step1Data) => {
    setStep1Data(data);
    setApiError(null);
    setStep(2);
  };

  const handleStep2Submit = async (data: Step2Data) => {
    if (!diplomaFile) {
      setDiplomaError(_( "auth.register.diploma_required" ));
      return;
    }
    if (!step1Data) return;
    setIsLoading(true);
    setApiError(null);
    setDiplomaError(null);

    try {
      await authApi.registerProfessional(
        {
          firstName: step1Data.first_name,
          lastName: step1Data.last_name,
          cin: step1Data.cin,
          email: step1Data.email,
          phone: step1Data.phone,
          password: step1Data.password,
          password_confirmation: step1Data.password_confirm,
          role: step1Data.role,
          specialty: data.specialty,
          yearsExperience: data.years_experience,
          hospital: data.hospital || undefined,
        },
        diplomaFile,
      );
      setStep(3);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 422) {
        const errs = extractValidationErrors(err);
        if (errs.diploma) {
          setDiplomaError(errs.diploma);
        } else {
          setApiError(_( "auth.error.generic_pro" ));
        }
      } else {
        setApiError(
          status === 429
            ? _( "auth.error.too_many_pro" )
            : _( "auth.error.generic" ),
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-start justify-center px-4 py-10">
      <div className="w-full max-w-[480px]">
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

        <div className="mb-8">
          <StepIndicator current={step} total={3} _={_} />
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-on-surface">
            {step === 1 && _( "auth.register.professional_title" )}
            {step === 2 && _( "auth.register.professional_info_title" )}
            {step === 3 && _( "auth.register.submitted_title" )}
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            {step === 1 && _( "auth.register.step1_desc" )}
            {step === 2 &&
              _( "auth.register.step2_desc_pro" )}
            {step === 3 && _( "auth.register.step3_submitted" )}
          </p>
        </div>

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

        {/* ── ÉTAPE 1 ──────────────────────────────────────────────────────── */}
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
                  placeholder={_( "auth.register.lastname_placeholder" )}
                  className={inputCls(!!form1.formState.errors.last_name)}
                />
              </Field>
            </div>

            <Field
              id={roleId}
              label={_( "auth.register.role" )}
              error={form1.formState.errors.role?.message}
            >
              <select
                {...form1.register("role")}
                id={roleId}
                className={inputCls(!!form1.formState.errors.role)}
              >
                <option value="">{_( "auth.register.role_placeholder" )}</option>
                <option value="medecin">{_( "auth.register.role_doctor" )}</option>
                <option value="infirmier">{_( "auth.register.role_nurse" )}</option>
              </select>
            </Field>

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
                className={inputCls(!!form1.formState.errors.cin)}
              />
            </Field>

            <Field
              id={emailId}
              label={_( "auth.register.email_pro" )}
              error={form1.formState.errors.email?.message}
            >
              <input
                {...form1.register("email")}
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder={_( "auth.register.email_pro_placeholder" )}
                className={inputCls(!!form1.formState.errors.email)}
              />
            </Field>

            <Field
              id={phoneId}
              label={_( "auth.register.phone" )}
              error={form1.formState.errors.phone?.message}
            >
              <input
                {...form1.register("phone")}
                id={phoneId}
                type="tel"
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
              className="w-full h-11 mt-2 rounded-xl bg-primary text-white text-sm font-semibold flex items-center justify-center hover:bg-primary-container transition-all focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {_( "auth.register.continue" )}
            </button>
          </form>
        )}

        {/* ── ÉTAPE 2 — Infos pro + Diplôme ────────────────────────────────── */}
        {step === 2 && (
          <form
            onSubmit={form2.handleSubmit(handleStep2Submit)}
            className="space-y-4"
            noValidate
          >
            <div className="bg-warning/10 border border-warning/30 rounded-xl px-4 py-3 text-sm text-warning">
              <strong>{_( "auth.register.diploma_important" )}</strong> {_( "auth.register.diploma_notice" )}
            </div>

            <Field
              id={specialtyId}
              label={_( "auth.register.specialty" )}
              error={form2.formState.errors.specialty?.message}
            >
              <input
                {...form2.register("specialty")}
                id={specialtyId}
                type="text"
                placeholder={
                  watchRole === "medecin"
                    ? _( "auth.register.specialty_placeholder_doctor" )
                    : _( "auth.register.specialty_placeholder_nurse" )
                }
                className={inputCls(!!form2.formState.errors.specialty)}
              />
            </Field>

            <Field
              id={yearsId}
              label={_( "auth.register.years_experience" )}
              error={form2.formState.errors.years_experience?.message}
            >
              <input
                {...form2.register("years_experience")}
                id={yearsId}
                type="number"
                min={0}
                max={60}
                className={inputCls(!!form2.formState.errors.years_experience)}
              />
            </Field>

            <Field
              id={hospitalId}
              label={_( "auth.register.hospital" )}
              error={form2.formState.errors.hospital?.message}
              hint={_( "auth.register.hospital_hint" )}
            >
              <input
                {...form2.register("hospital")}
                id={hospitalId}
                type="text"
                placeholder={_( "auth.register.hospital_placeholder" )}
                className={inputCls(!!form2.formState.errors.hospital)}
              />
            </Field>

            <DiplomaUpload
              onChange={setDiplomaFile}
              error={diplomaError ?? undefined}
              _={_}
            />

            <div className="flex gap-3">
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
                  _( "auth.register.submit_request" )
                )}
              </button>
            </div>
          </form>
        )}

        {/* ── ÉTAPE 3 — En attente ──────────────────────────────────────────── */}
        {step === 3 && (
          <div className="text-center space-y-6 py-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
              <svg
                width="32"
                height="32"
                fill="none"
                stroke="#004e47"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-on-surface">
                {_( "auth.register.request_received" )}
              </h3>
              <p className="text-sm text-on-surface-variant mt-2 leading-relaxed max-w-[280px] mx-auto">
                {_( "auth.register.request_desc" ).replace("{hours}", _( "auth.register.request_hours" ))}{" "}
                <strong className="text-primary">{step1Data?.email}</strong>.
              </p>
            </div>
            <div className="bg-surface-container-low rounded-xl px-5 py-4 text-left space-y-2 text-sm">
              <p className="font-medium text-on-surface-variant">{_( "auth.register.next_steps" )}</p>
              <div className="space-y-1.5 text-on-surface-variant">
                <p>① {_( "auth.register.step_verify_diploma" )}</p>
                <p>② {_( "auth.register.step_activate" )}</p>
                <p>③ {_( "auth.register.step_email_confirm" )}</p>
              </div>
            </div>
            <Link
              to="/login"
              className="inline-block w-full h-11 rounded-xl bg-primary text-white text-sm font-semibold flex items-center justify-center hover:bg-primary-container transition-all focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {_( "auth.register.back_to_login" )}
            </Link>
          </div>
        )}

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
