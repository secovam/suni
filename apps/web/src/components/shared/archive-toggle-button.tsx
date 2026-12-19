import { Button } from "@suni/ui/components/button";
import { Archive, ArchiveRestore } from "lucide-react";
import type { Ref } from "react";

interface ArchiveToggleButtonProps {
  archived: boolean;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export function ArchiveToggleButton({
  archived,
  onClick,
  ref,
}: ArchiveToggleButtonProps) {
  return (
    <Button onClick={onClick} ref={ref} variant="outline">
      {archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
      {archived ? "Desarchivar" : "Archivar"}
    </Button>
  );
}
