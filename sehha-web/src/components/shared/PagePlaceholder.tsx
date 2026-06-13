import { Link } from "react-router-dom";

interface PagePlaceholderProps {
  title: string;
  description?: string;
  backLink?: string;
  backLabel?: string;
}

export function PagePlaceholder({
  title,
  description,
  backLink,
  backLabel = "Retour",
}: PagePlaceholderProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-surface rounded-3xl p-8 max-w-md text-center shadow-card">
        <h1 className="text-headline-md text-primary font-semibold mb-2">
          {title}
        </h1>
        {description && (
          <p className="text-body-md text-text-secondary mb-6">{description}</p>
        )}
        {backLink && (
          <Link
            to={backLink}
            className="inline-block bg-primary text-white px-6 py-2 rounded-xl hover:bg-primary-container transition-smooth"
          >
            {backLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
