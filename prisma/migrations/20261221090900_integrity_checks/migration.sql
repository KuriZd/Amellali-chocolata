-- Restricciones de integridad que Prisma no expresa en el esquema.
-- Evitan inventario negativo, importes inválidos y porcentajes fuera de rango.
ALTER TABLE "ingredients"
  ADD CONSTRAINT "ingredients_physical_stock_nonneg" CHECK ("physical_stock" >= 0),
  ADD CONSTRAINT "ingredients_reserved_stock_nonneg" CHECK ("reserved_stock" >= 0),
  ADD CONSTRAINT "ingredients_min_stock_nonneg" CHECK ("min_stock" >= 0),
  ADD CONSTRAINT "ingredients_average_cost_nonneg" CHECK ("average_cost" >= 0);

ALTER TABLE "inventory_lots"
  ADD CONSTRAINT "inventory_lots_remaining_range" CHECK ("remaining_quantity" >= 0 AND "remaining_quantity" <= "initial_quantity"),
  ADD CONSTRAINT "inventory_lots_unit_cost_nonneg" CHECK ("unit_cost" >= 0);

ALTER TABLE "inventory_reservations"
  ADD CONSTRAINT "inventory_reservations_quantities" CHECK (
    "quantity" > 0 AND "consumed_quantity" >= 0 AND "released_quantity" >= 0
    AND "consumed_quantity" + "released_quantity" <= "quantity"
  );

ALTER TABLE "inventory_movements"
  ADD CONSTRAINT "inventory_movements_quantity_nonzero" CHECK ("quantity" <> 0),
  ADD CONSTRAINT "inventory_movements_stock_after_nonneg" CHECK ("stock_after" >= 0);

ALTER TABLE "orders"
  ADD CONSTRAINT "orders_amounts_nonneg" CHECK (
    "subtotal" >= 0 AND "discount_total" >= 0 AND "delivery_fee" >= 0
    AND "total" >= 0 AND "amount_paid" >= 0 AND "deposit_required" >= 0
  );

ALTER TABLE "order_items"
  ADD CONSTRAINT "order_items_quantity_pos" CHECK ("quantity" > 0),
  ADD CONSTRAINT "order_items_price_nonneg" CHECK ("unit_price" >= 0);

ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_pos" CHECK ("amount" > 0);
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_amount_pos" CHECK ("amount" > 0);

ALTER TABLE "products" ADD CONSTRAINT "products_base_price_nonneg" CHECK ("base_price" >= 0);

ALTER TABLE "production_capacity"
  ADD CONSTRAINT "production_capacity_nonneg" CHECK ("capacity_units" >= 0 AND "committed_units" >= 0);

ALTER TABLE "cost_settings"
  ADD CONSTRAINT "cost_settings_percent_range" CHECK (
    "overhead_percent" >= 0 AND "waste_percent" >= 0 AND "waste_percent" < 100
    AND "target_margin_percent" >= 0 AND "target_margin_percent" < 100
  );

ALTER TABLE "business_hours" ADD CONSTRAINT "business_hours_weekday_range" CHECK ("weekday" BETWEEN 0 AND 6);
