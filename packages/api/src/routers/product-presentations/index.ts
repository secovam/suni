import { o } from "../../index";
import { create } from "./create";
import { setArchived } from "./set-archived";
import { update } from "./update";

export const productPresentationsRouter = o
  .prefix("/product-presentations")
  .tag("Product Presentations")
  .router({ create, update, setArchived });
