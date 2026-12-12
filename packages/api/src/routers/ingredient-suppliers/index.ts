import { o } from "../../index";
import { create } from "./create";
import { list } from "./list";
import { setArchived } from "./set-archived";
import { update } from "./update";

export const ingredientSuppliersRouter = o
  .prefix("/ingredient-suppliers")
  .tag("Ingredient Suppliers")
  .router({ list, create, update, setArchived });
