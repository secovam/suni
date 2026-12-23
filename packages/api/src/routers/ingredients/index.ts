import { o } from "../../index";
import { create } from "./create";
import { get } from "./get";
import { list } from "./list";
import { priceHistory } from "./price-history";
import { setArchived } from "./set-archived";
import { update } from "./update";

export const ingredientsRouter = o
  .prefix("/ingredients")
  .tag("Ingredients")
  .router({
    list,
    get,
    create,
    update,
    setArchived,
    priceHistory,
  });
