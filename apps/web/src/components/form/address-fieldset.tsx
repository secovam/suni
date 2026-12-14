import { useSelector } from "@tanstack/react-form";

import { withFieldGroup } from "@/components/form/use-app-form";
import { POSTAL_CODE_LENGTH, useAddressLookup } from "@/hooks/use-postal-code";

interface AddressValues {
  postalCode: string;
  suburb: string;
  city: string;
  state: string;
  street: string;
  extNumber: string;
  intNumber: string;
}

const FILLED_BY_POSTAL_CODE = "Se llena con el código postal";

const EMPTY_ADDRESS: AddressValues = {
  postalCode: "",
  suburb: "",
  city: "",
  state: "",
  street: "",
  extNumber: "",
  intNumber: "",
};

/** Maps the group's fields onto form fields of the same name. */
export const ADDRESS_FIELDS = {
  postalCode: "postalCode",
  suburb: "suburb",
  city: "city",
  state: "state",
  street: "street",
  extNumber: "extNumber",
  intNumber: "intNumber",
} as const;

export const AddressFieldset = withFieldGroup({
  defaultValues: EMPTY_ADDRESS,
  // oxlint-disable-next-line func-name-matching -- rules-of-hooks needs a capitalized component name to allow the hooks below
  render: function Render({ group }) {
    const zip = useSelector(group.store, (state) => state.values.postalCode);
    const address = useAddressLookup(zip);

    return (
      <fieldset className="space-y-4">
        <legend className="text-foreground mb-4 text-lg font-semibold">
          Dirección
        </legend>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <group.AppField
            listeners={{
              onChange: ({ value }) =>
                address.fill(value, {
                  getPostalCode: () => group.getFieldValue("postalCode"),
                  set: (field, fieldValue) =>
                    group.setFieldValue(field, fieldValue),
                }),
            }}
            name="postalCode"
          >
            {(field) => (
              <field.DigitsField
                autoComplete="postal-code"
                hint={address.hint}
                label="Código postal"
                maxLength={POSTAL_CODE_LENGTH}
                required
              />
            )}
          </group.AppField>
          <group.AppField name="suburb">
            {(field) => (
              <field.SelectField
                creatable
                label="Colonia"
                options={address.suburbOptions}
                placeholder={
                  address.suburbLocked
                    ? FILLED_BY_POSTAL_CODE
                    : "Selecciona o escribe la colonia..."
                }
                readOnly={address.suburbLocked}
                required
              />
            )}
          </group.AppField>
          <group.AppField name="city">
            {(field) => (
              <field.TextField
                autoComplete="address-level2"
                label="Municipio"
                placeholder={address.regionLocked ? FILLED_BY_POSTAL_CODE : ""}
                readOnly={address.regionLocked}
                required
              />
            )}
          </group.AppField>
          <group.AppField name="state">
            {(field) => (
              <field.TextField
                autoComplete="address-level1"
                label="Estado"
                placeholder={address.regionLocked ? FILLED_BY_POSTAL_CODE : ""}
                readOnly={address.regionLocked}
                required
              />
            )}
          </group.AppField>
          <group.AppField name="street">
            {(field) => (
              <field.TextField
                autoComplete="address-line1"
                label="Calle"
                required
              />
            )}
          </group.AppField>
          <group.AppField name="extNumber">
            {(field) => <field.TextField label="Número exterior" required />}
          </group.AppField>
          <group.AppField name="intNumber">
            {(field) => <field.TextField label="Número interior" />}
          </group.AppField>
        </div>
      </fieldset>
    );
  },
});
