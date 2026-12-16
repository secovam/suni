import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@suni/ui/components/alert-dialog";
import { Button } from "@suni/ui/components/button";
import { useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

interface ConfirmActionButtonProps {
  trigger: ReactNode;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  /** Outline trigger for rows where the action repeats on every entry. */
  quiet?: boolean;
  pending: boolean;
  onConfirm: () => void;
  /** The trigger disappears once the status changes, so focus needs a place to land. */
  finalFocus: RefObject<HTMLElement | null>;
}

export function ConfirmActionButton({
  trigger,
  title,
  description,
  confirmLabel,
  destructive = false,
  quiet = false,
  pending,
  onConfirm,
  finalFocus,
}: ConfirmActionButtonProps) {
  const [open, setOpen] = useState(false);
  const confirmedRef = useRef(false);

  return (
    <AlertDialog
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          confirmedRef.current = false;
        }

        setOpen(nextOpen);
      }}
      open={open}
    >
      <AlertDialogTrigger
        render={
          <Button
            disabled={pending}
            size="sm"
            type="button"
            variant={destructive || quiet ? "outline" : "default"}
          />
        }
      >
        {pending ? "Guardando…" : trigger}
      </AlertDialogTrigger>
      <AlertDialogContent
        finalFocus={() => (confirmedRef.current ? finalFocus.current : true)}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Volver</AlertDialogCancel>
          <AlertDialogAction
            // Closes before the refetch, which can remove this button and leave
            // focus nowhere; errors still show as a toast.
            onClick={() => {
              confirmedRef.current = true;
              setOpen(false);
              onConfirm();
            }}
            variant={destructive ? "destructive" : "default"}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
