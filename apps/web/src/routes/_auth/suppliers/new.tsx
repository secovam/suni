import { createFileRoute } from "@tanstack/react-router";
import { Truck } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { SupplierForm } from "@/components/suppliers/supplier-form";

export const Route = createFileRoute("/_auth/suppliers/new")({
  staticData: {
    permissions: { supplier: ["create"] },
    redirectTo: "/suppliers",
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        description="Registra un proveedor en el directorio"
        icon={Truck}
        title="Nuevo proveedor"
      />
      <SupplierForm />
    </div>
  );
}
