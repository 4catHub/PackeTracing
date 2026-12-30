export function ArchitectureSelection({ name, role }: { name: string; role: string }) {
  return <div className="sticky top-[5.5rem] z-10 rounded-lg border border-border bg-card p-3 shadow-sm sm:static" aria-live="polite">
    <p className="text-sm font-semibold">{name}</p>
    <p className="text-sm text-muted-foreground break-keep">{role}</p>
  </div>;
}
