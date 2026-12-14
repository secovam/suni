import type { AppRouterOutputs } from "@suni/api/routers/index";
import { roles } from "@suni/auth/permissions";
import type { Role } from "@suni/auth/permissions";
import { userSchema } from "@suni/db/validation/users";
import { Badge } from "@suni/ui/components/badge";
import { Button } from "@suni/ui/components/button";
import { cn } from "@suni/ui/lib/utils";
import { revalidateLogic } from "@tanstack/react-form";
import {
  BriefcaseBusiness,
  Check,
  Loader2,
  Mail,
  Shield,
  User,
  Users,
} from "lucide-react";
import type { z } from "zod";

import { useAppForm } from "@/components/form/use-app-form";
import { useCreateUser, useUpdateUser } from "@/hooks/use-users";

const ROLE_OPTIONS = [
  {
    value: "salesperson",
    label: "Vendedor",
    badge: null,
    description: "Solo sus propios clientes, sucursales y contactos.",
    icon: User,
    modules: [
      "Clientes (propios)",
      "Sucursales (propias)",
      "Contactos (propios)",
    ],
  },
  {
    value: "sales_manager",
    label: "Gerente de ventas",
    badge: null,
    description: "Toda la cartera comercial del equipo de Ventas.",
    icon: Users,
    modules: [
      "Todos los clientes",
      "Todas las sucursales",
      "Todos los contactos",
    ],
  },
  {
    value: "admin",
    label: "Administrador",
    badge: "Compras",
    description: "Ingredientes, proveedores y órdenes de compra.",
    icon: BriefcaseBusiness,
    modules: ["Ingredientes", "Proveedores", "Órdenes de compra"],
  },
  {
    value: "sysadmin",
    label: "Administrador del sistema",
    badge: "Acceso total",
    description: "Control completo de todos los módulos y usuarios.",
    icon: Shield,
    modules: ["Administración", "Ventas (todo)", "Gestión de usuarios"],
  },
] as const;

interface UserFormProps {
  user?: AppRouterOutputs["users"]["get"];
  layout?: "dialog" | "page";
  onSuccess: () => void;
  onCancel: () => void;
}

export function UserForm({
  user,
  layout = "page",
  onSuccess,
  onCancel,
}: UserFormProps) {
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  const submitting = createUser.isPending || updateUser.isPending;

  // SAFETY: Checked membership in `roles` before narrowing to `Role`.
  const initialRole: Role =
    user?.role && user.role in roles ? (user.role as Role) : "salesperson";

  const defaultValues: z.input<typeof userSchema> = {
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: initialRole,
  };

  const form = useAppForm({
    defaultValues,
    // Valida al enviar y, después del primer envío, en cada cambio.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: userSchema },
    onSubmit: ({ value }) => {
      if (user) {
        updateUser.mutate({ id: user.id, ...value }, { onSuccess });
      } else {
        createUser.mutate(value, { onSuccess });
      }
    },
  });

  const isDialog = layout === "dialog";

  return (
    <form
      className={isDialog ? "flex min-h-0 flex-1 flex-col gap-4" : "space-y-6"}
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <div
        className={
          isDialog
            ? "min-h-0 flex-1 space-y-5 overflow-y-auto pr-1"
            : "space-y-6"
        }
      >
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <form.AppField name="name">
            {(field) => (
              <field.TextField
                autoComplete="name"
                label="Nombre completo"
                placeholder="Ej. María López"
                required
              />
            )}
          </form.AppField>

          <form.AppField name="email">
            {(field) => (
              <field.TextField
                autoComplete="email"
                label="Correo electrónico"
                placeholder="Ej. maria.lopez@suni.com"
                required
                type="email"
              />
            )}
          </form.AppField>
        </div>

        <form.Field name="role">
          {(field) => {
            const error = field.state.meta.errors[0]?.message;

            const selectedRole =
              ROLE_OPTIONS.find(
                (option) => option.value === field.state.value
              ) ?? ROLE_OPTIONS[0];

            return (
              <fieldset className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <legend className="flex items-center gap-2 text-sm leading-none font-medium select-none">
                    Rol y permisos
                    <span className="text-destructive">*</span>
                  </legend>
                  <span className="text-muted-foreground text-xs">
                    Elige un nivel de acceso
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const selected = field.state.value === option.value;

                    return (
                      <label
                        className={cn(
                          "group has-focus-visible:ring-ring relative flex cursor-pointer items-start gap-3 rounded-lg border p-2.5 text-left transition-colors has-focus-visible:ring-2 has-focus-visible:ring-offset-2 sm:p-3.5",
                          selected
                            ? "border-primary bg-primary/5 ring-primary/20 ring-1"
                            : "border-border bg-card hover:border-foreground/30 hover:bg-muted/40"
                        )}
                        key={option.value}
                      >
                        <input
                          aria-describedby={
                            error ? "user-role-error" : undefined
                          }
                          checked={selected}
                          className="sr-only"
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={() => field.handleChange(option.value)}
                          type="radio"
                          value={option.value}
                        />

                        <div
                          className={cn(
                            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md transition-colors",
                            selected
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground/75 group-hover:text-foreground"
                          )}
                        >
                          <Icon aria-hidden className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5 pr-7">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-foreground text-sm leading-snug font-medium">
                              {option.label}
                            </span>
                            {option.badge ? (
                              <Badge
                                variant={
                                  option.value === "sysadmin"
                                    ? "default"
                                    : "secondary"
                                }
                              >
                                {option.badge}
                              </Badge>
                            ) : null}
                          </div>
                          <p className="text-foreground/75 text-xs leading-relaxed">
                            {option.description}
                          </p>
                        </div>

                        <span
                          aria-hidden
                          className={cn(
                            "absolute top-3 right-3 flex size-4 items-center justify-center rounded-full border transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-foreground/30 bg-background"
                          )}
                        >
                          {selected ? (
                            <Check className="size-2.5" strokeWidth={3} />
                          ) : null}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="bg-muted/35 flex flex-wrap items-center gap-2 rounded-lg border px-3.5 py-2.5">
                  <span className="text-foreground text-xs font-semibold">
                    Permisos de {selectedRole.label}:
                  </span>
                  {selectedRole.modules.map((moduleName) => (
                    <span
                      className="border-primary/20 bg-primary/5 text-foreground inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium"
                      key={moduleName}
                    >
                      <Check aria-hidden className="text-primary size-3" />
                      {moduleName}
                    </span>
                  ))}
                </div>

                {error ? (
                  <p
                    className="text-destructive text-sm"
                    id="user-role-error"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}
              </fieldset>
            );
          }}
        </form.Field>
      </div>

      <div
        className={cn(
          "flex shrink-0 flex-col gap-2.5 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
        )}
      >
        {user ? (
          <div />
        ) : (
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <Mail aria-hidden className="size-3.5 shrink-0" />
            <span>Iniciará sesión con enlace mágico a su correo.</span>
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button
            className="w-full sm:w-auto"
            disabled={submitting}
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            Cancelar
          </Button>
          <Button
            className="w-full sm:w-auto"
            disabled={submitting}
            type="submit"
          >
            {submitting ? <Loader2 className="animate-spin" /> : null}
            {user ? "Guardar cambios" : "Crear usuario"}
          </Button>
        </div>
      </div>
    </form>
  );
}
