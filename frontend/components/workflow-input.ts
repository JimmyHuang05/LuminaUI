interface FieldDefinition {
  type: string;
  choices?: (string | number)[];
  min?: number;
  max?: number;
  step?: number;
}

export function workflowInput(
  id: string,
  field: FieldDefinition,
  value: number | boolean | string,
  unit = "",
) {
  if (field.choices) {
    const select = document.createElement("select");
    select.id = id;
    for (const choice of field.choices) {
      select.add(new Option(String(choice) + unit, String(choice)));
    }
    select.value = String(value);
    return select;
  }
  const input = document.createElement("input");
  input.id = id;
  if (field.type === "boolean") {
    input.type = "checkbox";
    input.checked = Boolean(value);
  } else {
    input.type = "number";
    for (const key of ["min", "max", "step"] as const) {
      if (field[key] != null) input[key] = String(field[key]);
    }
    input.value = String(value);
  }
  return input;
}
