import { o } from "../../index";
import { cancel } from "./cancel";
import { create } from "./create";
import { get } from "./get";
import { list } from "./list";
import { setStatus } from "./set-status";
import { update } from "./update";

export const purchasesRouter = o.prefix("/purchases").tag("Purchases").router({
  list,
  get,
  create,
  update,
  setStatus,
  cancel,
});
