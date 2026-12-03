import { o } from "../../index";
import { cancel } from "./cancel";
import { get } from "./get";
import { list } from "./list";

export const purchaseOrdersRouter = o
  .prefix("/purchase-orders")
  .tag("Purchase orders")
  .router({ list, get, cancel });
