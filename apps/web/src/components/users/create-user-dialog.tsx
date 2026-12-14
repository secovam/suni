import { Button } from "@suni/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@suni/ui/components/dialog";
import { Plus, UserPlus } from "lucide-react";
import { useState } from "react";

import { UserForm } from "@/components/users/user-form";

export function CreateUserDialog() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger render={<Button className="w-full sm:w-auto" />}>
        <Plus aria-hidden />
        Nuevo usuario
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] flex-col overflow-hidden sm:max-w-2xl">
        <div className="flex shrink-0 items-center gap-3.5 border-b pr-7 pb-4">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
            <UserPlus aria-hidden className="size-5" />
          </div>
          <DialogHeader className="text-left">
            <DialogTitle>Nuevo usuario</DialogTitle>
            <DialogDescription>
              Registra a un integrante del equipo y define su nivel de acceso.
            </DialogDescription>
          </DialogHeader>
        </div>
        <UserForm layout="dialog" onCancel={close} onSuccess={close} />
      </DialogContent>
    </Dialog>
  );
}
