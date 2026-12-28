import { Button } from "@suni/ui/components/button";
import { DialogFooter } from "@suni/ui/components/dialog";
import type { ReactNode } from "react";

interface DialogFormProps {
  saving: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  children: ReactNode;
}

export function DialogForm({
  saving,
  onSubmit,
  onCancel,
  children,
}: DialogFormProps) {
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {children}
      <DialogFooter>
        <Button
          disabled={saving}
          onClick={onCancel}
          type="button"
          variant="outline"
        >
          Cancelar
        </Button>
        <Button disabled={saving} type="submit">
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
