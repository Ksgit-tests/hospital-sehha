// src/features/auth/pages/OtpPage.tsx
import { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../../stores/authStore";
import { authApi } from "../services/auth.api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

const OTP_LENGTH = 6;
const OTP_EXPIRY_SECONDS = 5 * 60; // 5 minutes

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function OtpPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(OTP_EXPIRY_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const storeLogin = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string })?.email ?? "";

  // ─── Countdown timer ───────────────────────────────────────────────────────
  useEffect(() => {
    if (timeLeft <= 0) return;
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft]);

  // ─── Focus premier champ au mount ──────────────────────────────────────────
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // ─── Gestion saisie ────────────────────────────────────────────────────────
  const handleChange = (index: number, value: string) => {
    // Accepter seulement les chiffres
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    setError(null);

    // Avancer au champ suivant
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit si tous les champs sont remplis
    if (digit && index === OTP_LENGTH - 1) {
      const code = [...next.slice(0, -1), digit].join("");
      if (code.length === OTP_LENGTH && !code.includes("")) {
        submitOtp(code);
      }
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
    if (e.key === "ArrowLeft" && index > 0)
      inputRefs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1)
      inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH)
      .fill("")
      .map((_, i) => pasted[i] ?? "");
    setDigits(next);
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
    if (pasted.length === OTP_LENGTH) submitOtp(pasted);
  };
  // ─── Soumission OTP ────────────────────────────────────────────────────────
  const ROLE_DEST: Record<string, string> = {
    medecin: "/doctor",
    infirmier: "/nurse",
    admin: "/admin",
  };

  const submitOtp = useCallback(
    async (code: string) => {
      if (!email) {
        setError(_( "auth.otp.email_missing" ));
        return;
      }
      setIsSubmitting(true);
      setError(null);
      try {
        const result = await authApi.verifyOtp(code, email);
        const data = result as unknown as {
          token?: string;
          user: import("../../../types").User;
        };
        const token = data.token ?? null;
        storeLogin(data.user, token ?? undefined);
        navigate(ROLE_DEST[data.user.role] ?? "/login", { replace: true });
      } catch (err: unknown) {
        const status = (err as { response?: { status?: number } })?.response
          ?.status;
        setError(
          status === 422
            ? _( "auth.otp.error_wrong" )
            : status === 429
              ? _( "auth.otp.error_many" )
              : _( "auth.otp.error_generic" ),
        );
        setDigits(Array(OTP_LENGTH).fill(""));
        setTimeout(() => inputRefs.current[0]?.focus(), 50);
      } finally {
        setIsSubmitting(false);
      }
    },
    [email, storeLogin, navigate, _],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < OTP_LENGTH || digits.includes("")) {
      setError(_( "auth.otp.incomplete" ));
      return;
    }
    submitOtp(code);
  };

  const handleResend = async () => {
    if (!email) return;
    setIsResending(true);
    setError(null);
    setResendSuccess(false);
    try {
      await authApi.requestOtp();
      setTimeLeft(OTP_EXPIRY_SECONDS);
      setDigits(Array(OTP_LENGTH).fill(""));
      setResendSuccess(true);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } catch {
      setError(_( "auth.otp.resend_error" ));
    } finally {
      setIsResending(false);
    }
  };

  const isExpired = timeLeft <= 0;
  const isFilled = digits.every((d) => d !== "");

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="w-full max-w-105">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10">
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

        {/* Titre */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-on-surface">
            {_( "auth.otp.title" )}
          </h1>
          <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
            {_( "auth.otp.sent_to" )}{" "}
            <span className="font-medium text-on-surface">
              {email || _( "auth.otp.your_email" )}
            </span>
            .
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Champs OTP */}
          <div>
              <div
                className="flex gap-2 sm:gap-3 justify-center sm:justify-between"
                onPaste={handlePaste}
                aria-label={_( "auth.otp.title" )}
              >
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]"
                    maxLength={1}
                    value={digit}
                    disabled={isExpired || isSubmitting}
                    aria-label={_( "auth.otp.digit_label" ).replace("{n}", String(i + 1))}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className={[
                      "w-10 sm:w-12 h-12 sm:h-14 text-center text-lg sm:text-xl font-bold rounded-xl border-2 outline-none",
                      "transition-all duration-150 bg-surface",
                      "disabled:opacity-40 disabled:cursor-not-allowed",
                      error
                        ? "border-danger text-danger"
                        : digit
                          ? "border-primary text-primary"
                          : "border-border-subtle text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/15",
                    ].join(" ")}
                  />
                ))}
              </div>

            {/* Erreur ou succès renvoi */}
            {error && (
              <p
                role="alert"
                className="mt-3 text-xs text-danger font-medium flex items-center gap-1.5"
              >
                <svg
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {error}
              </p>
            )}
            {resendSuccess && !error && (
              <p className="mt-3 text-xs text-success font-medium">
                ✓ {_( "auth.otp.sent_success" )}
              </p>
            )}
          </div>

          {/* Timer + renvoi */}
          <div className="flex items-center justify-between text-sm">
            {isExpired ? (
              <span className="text-danger text-xs font-medium">
                {_( "auth.otp.expired" )}
              </span>
            ) : (
              <span className="text-outline text-xs tabular-nums">
                {_( "auth.otp.expires_in" )}{" "}
                <span
                  className={
                    timeLeft < 60
                      ? "text-danger font-semibold"
                      : "text-on-surface font-medium"
                  }
                >
                  {formatTime(timeLeft)}
                </span>
              </span>
            )}
            <button
              type="button"
              onClick={handleResend}
              disabled={
                isResending ||
                (!isExpired && timeLeft > OTP_EXPIRY_SECONDS - 30)
              }
              className={[
                "text-xs font-medium transition-colors",
                isResending
                  ? "text-outline"
                  : "text-primary hover:text-primary-container",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              ].join(" ")}
            >
              {isResending ? _( "auth.otp.resending" ) : _( "auth.otp.resend" )}
            </button>
          </div>

          {/* Bouton valider */}
          <button
            type="submit"
            disabled={!isFilled || isSubmitting || isExpired}
            className={[
              "w-full h-11 rounded-xl bg-primary text-white text-sm font-semibold",
              "transition-all duration-200",
              "hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-primary/40",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "flex items-center justify-center gap-2",
            ].join(" ")}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {_( "auth.otp.verifying" )}
              </>
            ) : (
              _( "auth.otp.submit" )
            )}
          </button>
        </form>

        {/* Retour au login */}
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="mt-6 w-full text-center text-sm text-on-surface-variant hover:text-on-surface transition-colors"
        >
          ← {_( "auth.otp.back" )}
        </button>
      </div>
    </div>
  );
}
