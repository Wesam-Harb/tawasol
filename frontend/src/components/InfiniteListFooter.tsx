import React from "react";
import { Loader2 } from "lucide-react";

interface InfiniteListFooterProps {
  isFetchingNextPage: boolean;
  hasNextPage?: boolean;
  itemCount: number;
  loadingLabel?: string;
}

export const InfiniteListFooter: React.FC<InfiniteListFooterProps> = ({
  isFetchingNextPage,
  hasNextPage,
  itemCount,
  loadingLabel = "Loading more...",
}) => {
  if (itemCount === 0 && !isFetchingNextPage) return null;

  if (isFetchingNextPage) {
    return (
      <div className="py-space-lg flex items-center justify-center gap-2 text-on-surface-variant text-[13px] font-medium">
        <Loader2 className="w-4 h-4 animate-spin text-tertiary" />
        <span>{loadingLabel}</span>
      </div>
    );
  }

  if (!hasNextPage) {
    return (
      <div className="py-space-md text-center text-[12px] text-on-surface-variant">
        You&apos;re all caught up
      </div>
    );
  }

  return null;
};
