import { Icon } from "@iconify/react";

interface AdminPageHeaderProps {
  title: string;
  description: string;
  statLabel: string;
  statValue: number;
  statIcon: string;
  statIconClassName?: string;
}

export default function AdminPageHeader({
  title,
  description,
  statLabel,
  statValue,
  statIcon,
  statIconClassName = "bg-accent-2/15 text-accent-2",
}: AdminPageHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-accent-2 text-xs font-semibold tracking-wider uppercase">
          Dashboard Admin
        </p>
        <h1 className="text-primary mt-1 text-2xl font-bold sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      <div className="bg-footer border-accent-2/20 flex w-fit items-center gap-3 rounded-lg border px-4 py-2.5">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full ${statIconClassName}`}
        >
          <Icon icon={statIcon} width={20} />
        </div>
        <div>
          <p className="text-xs text-gray-500">{statLabel}</p>
          <p className="text-primary text-lg font-bold">{statValue}</p>
        </div>
      </div>
    </header>
  );
}
