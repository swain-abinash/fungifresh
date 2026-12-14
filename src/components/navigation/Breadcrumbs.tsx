import { ChevronRight, Home } from "lucide-react";
import { Link } from "@/i18n/navigation";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[var(--ff-text-muted)]">
        <li>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-semibold hover:text-[var(--ff-primary)] transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            {item.href ? (
              <Link
                href={item.href}
                className="font-semibold hover:text-[var(--ff-primary)] transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-bold text-[var(--ff-text)]" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
