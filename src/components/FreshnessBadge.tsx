import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { PriceFreshnessStatus } from '../types/buildwise';

export function FreshnessBadge({ status }: { status: PriceFreshnessStatus }) {
  switch (status) {
    case 'Verified recently':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#267B54]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Verified recently (Demo)</span>
        </span>
      );
    case 'Recently updated':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F6FC2]">
          <RefreshCw className="h-3.5 w-3.5 shrink-0" />
          <span>Recently updated (Sample)</span>
        </span>
      );
    case 'Awaiting verification':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8840E]">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>Awaiting verification</span>
        </span>
      );
    case 'Outdated':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D95338]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>Outdated (&gt;30d)</span>
        </span>
      );
    case 'Price unavailable':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C7480]">
          <HelpCircle className="h-3.5 w-3.5 shrink-0" />
          <span>Price unavailable</span>
        </span>
      );
  }
}
