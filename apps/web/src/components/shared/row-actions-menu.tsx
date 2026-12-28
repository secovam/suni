import { Button } from "@suni/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@suni/ui/components/dropdown-menu";
import { MoreVertical, Pencil } from "lucide-react";

import { ArchiveMenuItem } from "@/components/shared/archive-menu-item";

interface RowActionsMenuProps {
  name: string;
  archived: boolean;
  onEdit?: () => void;
  onChangeStatus?: () => void;
}

// `relative z-10` keeps the trigger above the full-row link in entity tables.
export function RowActionsMenu({
  name,
  archived,
  onEdit,
  onChangeStatus,
}: RowActionsMenuProps) {
  const showEdit = !archived && !!onEdit;

  if (!showEdit && !onChangeStatus) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button className="relative z-10" size="icon-sm" variant="ghost" />
        }
      >
        <span className="sr-only">Acciones de {name}</span>
        <MoreVertical aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
          {showEdit ? (
            <DropdownMenuItem onClick={onEdit}>
              <Pencil aria-hidden className="mr-2 size-4" />
              Editar
            </DropdownMenuItem>
          ) : null}
          {onChangeStatus ? (
            <ArchiveMenuItem
              isOwnArchived={archived}
              onClick={onChangeStatus}
            />
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
