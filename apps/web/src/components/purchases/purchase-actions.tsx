import type {
  AppRouterInputs,
  AppRouterOutputs,
} from "@suni/api/routers/index";
import { Button } from "@suni/ui/components/button";
import { Link } from "@tanstack/react-router";
import { ClipboardCheck, Send } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { RefObject } from "react";

import { useCancelPurchaseOrder } from "@/hooks/use-purchase-orders";
import { useCancelPurchase, useSetPurchaseStatus } from "@/hooks/use-purchases";

import { ConfirmActionButton } from "./confirm-action-button";
import { purchaseAction } from "./purchase-display";

type Purchase = Pick<
  AppRouterOutputs["purchases"]["get"],
  "id" | "folio" | "status"
>;

type Step = AppRouterInputs["purchases"]["setStatus"]["status"];

interface StepCopy {
  icon: LucideIcon;
  trigger: string;
  title: string;
  /** Follows "La compra <folio>". */
  description: string;
  confirm: string;
}

const STEP_COPY = {
  sent: {
    icon: Send,
    trigger: "Enviar orden",
    title: "¿Enviar la compra?",
    description:
      "pasará a Enviada junto con sus órdenes vigentes. Esta acción no envía correos a los proveedores.",
    confirm: "Confirmar envío",
  },
  confirmed: {
    icon: ClipboardCheck,
    trigger: "Confirmar compra",
    title: "¿Confirmar la compra?",
    description: "pasará a Confirmada junto con sus órdenes vigentes.",
    confirm: "Confirmar compra",
  },
} satisfies Record<Step, StepCopy>;

interface ActionProps {
  purchase: Purchase;
  finalFocus: RefObject<HTMLElement | null>;
  quiet?: boolean;
}

function PurchaseStepButton({
  purchase,
  step,
  finalFocus,
  quiet,
}: ActionProps & { step: Step }) {
  const setStatus = useSetPurchaseStatus();
  const copy = STEP_COPY[step];

  return (
    <ConfirmActionButton
      confirmLabel={copy.confirm}
      description={
        <>
          La compra <strong className="break-all">{purchase.folio}</strong>{" "}
          {copy.description}
        </>
      }
      finalFocus={finalFocus}
      onConfirm={() => setStatus.mutate({ id: purchase.id, status: step })}
      pending={setStatus.isPending}
      quiet={quiet}
      title={copy.title}
      trigger={
        <>
          <copy.icon aria-hidden />
          {copy.trigger}
          <span className="sr-only"> {purchase.folio}</span>
        </>
      }
    />
  );
}

export function PurchaseActions({ purchase, finalFocus, quiet }: ActionProps) {
  const action = purchaseAction(purchase.status);

  if (action === "edit") {
    return (
      <Button
        nativeButton={false}
        render={
          <Link
            params={{ purchaseId: purchase.id }}
            to="/purchases/$purchaseId/edit"
          />
        }
        size="sm"
        variant={quiet ? "outline" : "default"}
      >
        Editar borrador
        <span className="sr-only"> {purchase.folio}</span>
      </Button>
    );
  }

  return action ? (
    <PurchaseStepButton
      finalFocus={finalFocus}
      purchase={purchase}
      quiet={quiet}
      step={action}
    />
  ) : null;
}

export function CancelPurchaseButton({ purchase, finalFocus }: ActionProps) {
  const cancel = useCancelPurchase();

  return (
    <ConfirmActionButton
      confirmLabel="Cancelar compra"
      description="Se cancelarán las órdenes vigentes de esta compra."
      destructive
      finalFocus={finalFocus}
      onConfirm={() => cancel.mutate({ id: purchase.id })}
      pending={cancel.isPending}
      title="¿Cancelar esta compra?"
      trigger="Cancelar compra"
    />
  );
}

export function CancelOrderButton({
  orderId,
  finalFocus,
}: {
  orderId: string;
  finalFocus: RefObject<HTMLElement | null>;
}) {
  const cancel = useCancelPurchaseOrder();

  return (
    <ConfirmActionButton
      confirmLabel="Cancelar orden"
      description="Si es la última orden vigente, también se cancelará la compra."
      destructive
      finalFocus={finalFocus}
      onConfirm={() => cancel.mutate({ id: orderId })}
      pending={cancel.isPending}
      title="¿Cancelar esta orden?"
      trigger="Cancelar orden"
    />
  );
}
