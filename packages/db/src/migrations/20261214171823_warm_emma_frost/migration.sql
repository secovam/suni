CREATE INDEX "branch_seller_archived_idx" ON "customer_branches" ("seller_id","archived");--> statement-breakpoint
CREATE INDEX "branch_customer_archived_idx" ON "customer_branches" ("customer_id","archived");--> statement-breakpoint
CREATE INDEX "contact_branch_archived_idx" ON "contact" ("branch_id","archived");--> statement-breakpoint
CREATE INDEX "contact_customer_archived_idx" ON "contact" ("customer_id","archived");--> statement-breakpoint
CREATE INDEX "customer_seller_archived_idx" ON "customer" ("seller_id","archived");