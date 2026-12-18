import { Feather } from "lucide-react";

interface InkFlowLogoProps {
  collapsed?: boolean;
}

export function InkFlowLogo({ collapsed = false }: InkFlowLogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
        <Feather className="h-4.5 w-4.5" strokeWidth={2.25} />
      </div>
      {!collapsed && (
        <div className="flex flex-col">
          <span className="text-base font-bold tracking-tight text-slate-900">
            InkFlow
          </span>
          <span className="text-[11px] font-medium text-slate-400">
            Publishing Studio
          </span>
        </div>
      )}
    </div>
  );
}
