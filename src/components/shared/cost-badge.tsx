"use client";

import { getCostLevel } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";

interface CostBadgeProps {
  costIndex: number;
  /** Show the daily range text inline (useful for mobile) */
  showRange?: boolean;
  /** Compact mode — symbol only, range on hover */
  compact?: boolean;
  className?: string;
}

/**
 * Reusable cost indicator badge that shows ₹ symbols, label, and
 * estimated daily budget range (on hover via tooltip + optionally inline).
 *
 * Usage:
 *   <CostBadge costIndex={city.costIndex} />               — default with tooltip
 *   <CostBadge costIndex={2} showRange />                   — with inline range
 *   <CostBadge costIndex={3} compact />                     — symbol only
 */
export function CostBadge({ costIndex, showRange = false, compact = false, className = "" }: CostBadgeProps) {
  const level = getCostLevel(costIndex);

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 cursor-default ${className}`}
        title={level.tooltip}
      >
        <Badge variant="secondary" className={`text-[10px] border-0 ${level.badgeBg} ${level.badgeColor}`}>
          {level.symbol}
        </Badge>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex flex-col cursor-default ${className}`}
      title={level.tooltip}
    >
      <Badge variant="secondary" className={`text-[10px] border-0 ${level.badgeBg} ${level.badgeColor} gap-1`}>
        {level.symbol} {level.label}
      </Badge>
      {showRange && (
        <span className={`text-[10px] mt-0.5 ${level.color} opacity-80`}>
          {level.rangeLabel}
        </span>
      )}
    </span>
  );
}

/**
 * Inline cost range text — shows "Est. ₹3k–₹7k/day" without the badge.
 * Useful in detail views and list items.
 */
export function CostRangeText({ costIndex, className = "" }: { costIndex: number; className?: string }) {
  const level = getCostLevel(costIndex);
  return (
    <span className={`text-[11px] ${level.color} ${className}`} title={level.tooltip}>
      {level.rangeLabel}
    </span>
  );
}
