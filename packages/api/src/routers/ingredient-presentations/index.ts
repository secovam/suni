import { o } from "../../index";
import { create } from "./create";
import { setArchived } from "./set-archived";
import { update } from "./update";

export const ingredientPresentationsRouter = o
  .prefix("/ingredient-presentations")
  .tag("Ingredient Presentations")
  .router({ create, update, setArchived });
