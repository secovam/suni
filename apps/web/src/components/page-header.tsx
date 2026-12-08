import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  titleBadge?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  titleBadge,
  actions,
}: PageHeaderProps) {
  return (
    <header className="bg-card flex flex-col gap-4 rounded-xl border px-5 py-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-lg">
            <Icon aria-hidden className="text-primary size-4.5" />
          </div>
          <h1 className="text-primary line-clamp-3 min-w-0 pt-1 text-xl font-bold wrap-break-word sm:line-clamp-2 sm:pt-0">
            {title}
          </h1>
          {titleBadge ? (
            <div className="shrink-0 self-center">{titleBadge}</div>
          ) : null}
        </div>
        {description === null || description === undefined ? null : (
          <div className="text-muted-foreground text-sm">{description}</div>
        )}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
