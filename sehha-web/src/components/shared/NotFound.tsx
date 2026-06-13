import { Link } from "react-router-dom";
import { ROUTES } from "../../router/routes";
import { useLocaleStore } from "../../stores/localeStore";
import { useT } from "../../lib/i18n";

export function NotFound() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-display-lg text-primary font-bold mb-2">404</h1>
        <p className="text-headline-md text-text-secondary mb-8">
          {_("common.not_found_title")}
        </p>
        <Link
          to={ROUTES.LOGIN}
          className="inline-block bg-primary text-white px-6 py-3 rounded-xl hover:bg-primary-container transition-smooth"
        >
          {_("common.back_home")}
        </Link>
      </div>
    </div>
  );
}
