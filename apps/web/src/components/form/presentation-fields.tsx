import { withFieldGroup } from "@/components/form/use-app-form";

/** Maps the group's fields onto form fields of the same name. */
export const PRESENTATION_FIELDS = {
  name: "name",
  content: "content",
  price: "price",
} as const;

export const PresentationFields = withFieldGroup({
  defaultValues: { name: "", content: "", price: "" },
  props: { contentLabel: "Contenido", disabled: false },
  render: ({ group, contentLabel, disabled }) => (
    <>
      <group.AppField name="name">
        {(field) => (
          <field.TextField
            label="Nombre de la presentación"
            disabled={disabled}
            required
          />
        )}
      </group.AppField>
      <group.AppField name="content">
        {(field) => (
          <field.TextField
            label={contentLabel}
            inputMode="decimal"
            disabled={disabled}
            required
          />
        )}
      </group.AppField>
      <group.AppField name="price">
        {(field) => (
          <field.TextField
            label="Precio por envase (MXN)"
            inputMode="decimal"
            disabled={disabled}
            required
          />
        )}
      </group.AppField>
    </>
  ),
});
