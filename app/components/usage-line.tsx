import type { Usage } from "@/lib/types";

export function formatTokenCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

export function totalTokens(u: Usage): number {
  return u.inputTokens + u.outputTokens + (u.cacheReadInputTokens ?? 0) + (u.cacheCreationInputTokens ?? 0);
}

/** Same pattern as dmemory's viewer (`app/agent/page.tsx` UsageLine): a compact total
 *  plus a `$` equivalent, expandable into in/out/cached. On the subscription, `$` is an
 *  equivalent figure, not a charge. */
export function UsageLine({ usage, costUsd, label }: { usage?: Usage; costUsd?: number; label?: string }) {
  if (!usage) return null;
  const cached = (usage.cacheReadInputTokens ?? 0) + (usage.cacheCreationInputTokens ?? 0);
  const total = totalTokens(usage);
  const parts = [`${formatTokenCount(total)} tokens`];
  if (costUsd !== undefined) parts.push(`$${costUsd < 0.01 ? costUsd.toFixed(4) : costUsd.toFixed(2)} eq.`);

  return (
    <details className="text-xs text-muted-foreground">
      <summary className="cursor-pointer select-none tabular-nums">
        {label ? `${label}: ` : ""}
        {parts.join(" · ")}
      </summary>
      <div className="mt-1 pl-3 tabular-nums">
        {formatTokenCount(usage.inputTokens)} in / {formatTokenCount(usage.outputTokens)} out
        {cached ? ` / ${formatTokenCount(cached)} cached` : ""}
        {cached > 0 && (
          <span className="block opacity-80">
            Cached tokens are billed far cheaper than fresh ones, so a large number here barely affects real usage.
          </span>
        )}
      </div>
    </details>
  );
}
