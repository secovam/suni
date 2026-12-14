import { Button } from "@suni/ui/components/button";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { useRef, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { UserFormDialog } from "@/components/users/user-form-dialog";
import { UsersDataTable } from "@/components/users/users-table";

export const Route = createFileRoute("/_auth/users/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { session } = Route.useRouteContext();
  const [creating, setCreating] = useState(false);
  const createButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          <Button
            className="w-full sm:w-auto"
            onClick={() => setCreating(true)}
            ref={createButtonRef}
          >
            <Plus aria-hidden />
            Nuevo usuario
          </Button>
        }
        description="Administra los usuarios del sistema"
        icon={Users}
        title="Usuarios"
      />
      <UsersDataTable currentUserId={session.user.id} />
      <UserFormDialog
        finalFocus={createButtonRef}
        onOpenChange={setCreating}
        open={creating}
      />
    </div>
  );
}
