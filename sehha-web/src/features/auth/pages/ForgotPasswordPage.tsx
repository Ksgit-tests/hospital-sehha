import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../services/auth.api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

export function ForgotPasswordPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await authApi.resetPassword(email);
      setSent(true);
    } catch {
      setError(_( "auth.forgot.error" ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="w-full max-w-[400px] space-y-6">
        <Link to="/login" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="text-primary text-xl font-bold">Sehha</span>
        </Link>

        {sent ? (
          <div className="text-center space-y-4 py-8">
            <div className="w-14 h-14 bg-success/10 rounded-2xl flex items-center justify-center mx-auto">
              <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-success">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-on-surface">{_( "auth.forgot.sent_title" )}</h2>
            <p className="text-sm text-on-surface-variant">
              {_( "auth.forgot.sent_desc" )}
            </p>
            <Link to="/login" className="inline-block text-sm text-primary font-medium hover:underline">
              {_( "auth.forgot.back" )}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-on-surface">{_( "auth.forgot.title" )}</h2>
              <p className="text-sm text-on-surface-variant mt-1">
                {_( "auth.forgot.subtitle" )}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-on-surface-variant">
                {_( "auth.forgot.email" )}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(null); }}
                placeholder={_( "auth.forgot.email_placeholder" )}
                required
                className="w-full h-11 px-4 rounded-xl border border-border-subtle text-sm outline-none bg-surface focus:border-primary focus:ring-2 focus:ring-primary/15 placeholder:text-outline"
              />
              {error && <p className="text-xs font-medium text-danger">{error}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading || !email}
              className="w-full h-11 rounded-xl bg-primary text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-container transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {_( "auth.forgot.sending" )}
                </>
              ) : (
                _( "auth.forgot.submit" )
              )}
            </button>

            <p className="text-center text-sm text-on-surface-variant">
              <Link to="/login" className="text-primary font-medium hover:underline">
                ← {_( "auth.forgot.back" )}
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
