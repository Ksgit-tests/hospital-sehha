// src/features/auth/pages/LoginPage.tsx
import { useState, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { useLogin } from "../hooks/useLogin";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

const schema = z.object({
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});
type FormData = z.infer<typeof schema>;
type UserType = "patient" | "soignant";

function IconEye({ visible }: { visible: boolean }) {
  return visible ? (
    <svg
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-on-surface-variant">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function LoginPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const [userType, setUserType] = useState<UserType>("patient");
  const [showPwd, setShowPwd] = useState(false);
  const emailId = useId();
  const passwordId = useId();

  const { isLoading, errorMessage, submit, clearError } = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data: FormData) =>
    submit({ email: data.email, password: data.password, role: userType });

  const switchType = (t: UserType) => {
    setUserType(t);
    clearError();
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Branding panel */}
      <aside className="hidden lg:flex lg:w-[44%] bg-primary flex-col justify-between p-12 relative overflow-hidden">
        <div
          aria-hidden
          className="absolute -top-20 -right-20 w-80 h-80 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="absolute -bottom-12 -left-12 w-60 h-60 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)",
          }}
        />

        <div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <svg
                width="20"
                height="20"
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
            <span className="text-white text-2xl font-bold tracking-tight">
              Sehha
            </span>
          </div>
          <p className="text-white/40 text-xs mt-1.5 tracking-wide uppercase">
            {_("auth.brand.subtitle")}
          </p>
        </div>

        <div className="space-y-5">
          <div className="w-8 h-0.5 bg-white/25" />
          <h1 className="text-white text-[2rem] font-semibold leading-tight">
            {_("auth.brand.tagline_1")}
            <br />
            <span className="text-white/50">{_("auth.brand.tagline_2")}</span>
          </h1>
          <p className="text-white/45 text-sm leading-relaxed max-w-[18rem]">
            {_("auth.brand.description")}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {[_("auth.brand.role_patient"), _("auth.brand.role_doctor"), _("auth.brand.role_nurse"), _("auth.brand.role_admin")].map((r) => (
            <span
              key={r}
              className="text-xs text-white/50 border border-white/15 rounded-full px-3 py-1"
            >
              {r}
            </span>
          ))}
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-[390px] space-y-6 sm:space-y-7">
          <div className="flex items-center gap-2 lg:hidden">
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
          </div>

          <div>
            <h2 className="text-2xl font-bold text-on-surface">{_("auth.login.title")}</h2>
            <p className="text-sm text-on-surface-variant mt-1">
              {_("auth.login.subtitle")}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={_("auth.login.tablist_label")}
            className="flex bg-surface-container-low rounded-xl p-1 gap-1"
          >
            {(["patient", "soignant"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={userType === t}
                type="button"
                onClick={() => switchType(t)}
                className={[
                  "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200",
                  userType === t
                    ? "bg-surface text-primary shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface",
                ].join(" ")}
              >
                {t === "patient" ? _("auth.login.patient_tab") : _("auth.login.caregiver_tab")}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <Field
              id={emailId}
              label={_("auth.login.email")}
              error={errors.email?.message}
            >
              <input
                {...register("email")}
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder={_("auth.login.email_placeholder")}
                aria-invalid={!!errors.email}
                className={[
                  "w-full h-11 px-4 rounded-xl border text-sm outline-none bg-surface transition-colors placeholder:text-outline",
                  errors.email
                    ? "border-danger focus:ring-2 focus:ring-danger/20"
                    : "border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/15",
                ].join(" ")}
              />
            </Field>

            <Field
              id={passwordId}
              label={_("auth.login.password")}
              error={errors.password?.message}
            >
              <div className="relative">
                <input
                  {...register("password")}
                  id={passwordId}
                  type={showPwd ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder={_("auth.login.password_placeholder")}
                  aria-invalid={!!errors.password}
                  className={[
                    "w-full h-11 px-4 pr-11 rounded-xl border text-sm outline-none bg-surface transition-colors placeholder:text-outline",
                    errors.password
                      ? "border-danger focus:ring-2 focus:ring-danger/20"
                      : "border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/15",
                  ].join(" ")}
                />
                <button
                  type="button"
                  aria-label={showPwd ? _("auth.login.hide_password") : _("auth.login.show_password")}
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface-variant transition-colors"
                >
                  <IconEye visible={showPwd} />
                </button>
              </div>
            </Field>

            <div className="flex justify-end -mt-2">
              <Link
                to="/auth/forgot-password"
                className="text-xs text-primary hover:underline"
              >
                {_("auth.login.forgot_password")}
              </Link>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 bg-danger-light border border-danger/20 rounded-xl px-4 py-3 text-danger"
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
                <p className="text-sm">{errorMessage}</p>
              </div>
            )}

            {userType === "soignant" && !errorMessage && (
              <p className="text-xs text-outline text-center -mt-1">
                {_("auth.login.verification_note")}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-xl bg-primary text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {_("auth.login.connecting")}
                </>
              ) : (
                _("auth.login.submit")
              )}
            </button>
          </form>

          <p className="text-center text-sm text-on-surface-variant">
            {_("auth.login.no_account")}{" "}
            <Link
              to={
                userType === "patient"
                  ? "/register/patient"
                  : "/register/professional"
              }
              className="text-primary font-medium hover:underline"
            >
              {userType === "patient"
                ? _("auth.login.signup_patient")
                : _("auth.login.signup_caregiver")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
