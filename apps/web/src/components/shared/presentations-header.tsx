import { Button } from "@suni/ui/components/button";
import type { RefObject } from "react";

import type { StatusFilter } from "@/components/shared/filters";
import { StatusSegmented } from "@/components/shared/status-tabs";

interface PresentationsHeaderProps {
  headingId: string;
  focusRef: RefObject<HTMLDivElement | null>;
  canManage: boolean;
  onCreate: () => void;
  hasPresentations: boolean;
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}

export function PresentationsHeader({
  headingId,
  focusRef,
  canManage,
  onCreate,
  hasPresentations,
  status,
  onStatusChange,
}: PresentationsHeaderProps) {
  return (
    <>
      <div
        className="mb-4 flex flex-wrap items-center justify-between gap-3"
        ref={focusRef}
        tabIndex={-1}
      >
        <h2 id={headingId} className="font-semibold">
          Presentaciones
        </h2>
        {canManage ? (
          <Button onClick={onCreate} size="sm" type="button">
            Agregar presentación
          </Button>
        ) : null}
      </div>
      {hasPresentations ? (
        <div className="mb-4">
          <StatusSegmented
            gender="feminine"
            onValueChange={onStatusChange}
            value={status}
          />
        </div>
      ) : null}
    </>
  );
}
