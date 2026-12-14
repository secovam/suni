import type { AppRouterOutputs } from "@suni/api/routers/index";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@suni/ui/components/dialog";
import { UserPen, UserPlus } from "lucide-react";
import type { RefObject } from "react";

import { UserForm } from "@/components/users/user-form";

type EditableUser = AppRouterOutputs["users"]["list"]["items"][number];

interface UserFormDialogProps {
  /** Absent to create a new user. */
  user?: EditableUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus?: RefObject<HTMLElement | null>;
}

export function UserFormDialog({
  user,
  open,
  onOpenChange,
  finalFocus,
}: UserFormDialogProps) {
  const close = () => onOpenChange(false);
  const Icon = user ? UserPen : UserPlus;

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent
        className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] flex-col overflow-hidden sm:max-w-3xl"
        finalFocus={finalFocus}
      >
        <div className="flex shrink-0 items-center gap-3.5 border-b pr-7 pb-4">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
            <Icon aria-hidden className="size-5" />
          </div>
          <DialogHeader className="text-left">
            <DialogTitle>
              {user ? "Editar usuario" : "Nuevo usuario"}
            </DialogTitle>
            <DialogDescription>
              {user
                ? `Actualiza el nombre, correo o permisos de ${user.name}.`
                : "Registra a un integrante del equipo y define su nivel de acceso."}
            </DialogDescription>
          </DialogHeader>
        </div>
        <UserForm
          key={user?.id ?? "new"}
          onCancel={close}
          onSuccess={close}
          user={user}
        />
      </DialogContent>
    </Dialog>
  );
}
