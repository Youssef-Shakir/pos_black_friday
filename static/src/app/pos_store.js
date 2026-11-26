/** @odoo-module */

import { patch } from "@web/core/utils/patch";
import { PosStore } from "@point_of_sale/app/store/pos_store";

patch(PosStore.prototype, {
    async pay() {
        const order = this.get_order();
        if (order && this.config.black_friday_enabled && !order.finalized) {
            this.applyBlackFriday(order);
        }
        return super.pay(...arguments);
    },

    /**
     * Buy 2, pay for the most expensive one.
     * Units are sorted by price (high -> low); the customer pays for the first
     * ceil(n/2) units and the remaining floor(n/2) cheapest units are free.
     */
    applyBlackFriday(order) {
        // 1. Reset any previous promotion (order may have changed since).
        for (const line of order.get_orderlines()) {
            if (line.is_black_friday_free) {
                line.is_black_friday_free = false;
                line.set_discount(0);
            }
        }

        // 2. Eligible lines: normal sold items, whole quantities, no manual discount.
        const eligible = order.get_orderlines().filter(
            (line) =>
                line.get_quantity() > 0 &&
                Number.isInteger(line.get_quantity()) &&
                !line.get_discount() &&
                !line.combo_parent_id &&
                !line.refunded_orderline_id &&
                line.get_unit_price() > 0
        );

        // 3. Expand into single units and sort by unit price, highest first.
        const units = [];
        for (const line of eligible) {
            for (let i = 0; i < line.get_quantity(); i++) {
                units.push({ line, price: line.get_unit_price() });
            }
        }
        units.sort((a, b) => b.price - a.price);

        const freeCount = Math.floor(units.length / 2);
        if (!freeCount) {
            return;
        }

        // 4. Count free units per line (the cheapest ones are at the end).
        const freePerLine = new Map();
        for (const unit of units.slice(units.length - freeCount)) {
            freePerLine.set(unit.line, (freePerLine.get(unit.line) || 0) + 1);
        }

        // 5. Apply: fully free lines get 100% discount, partially free lines are split.
        for (const [line, freeQty] of freePerLine) {
            const qty = line.get_quantity();
            if (freeQty === qty) {
                line.set_discount(100);
                line.is_black_friday_free = true;
            } else {
                line.set_quantity(qty - freeQty, true);
                const freeLine = this.models["pos.order.line"].create({
                    order_id: order,
                    product_id: line.product_id,
                    qty: freeQty,
                    price_unit: line.price_unit,
                    price_type: "manual",
                    price_extra: line.price_extra,
                    tax_ids: line.tax_ids.map((tax) => ["link", tax]),
                    attribute_value_ids: line.attribute_value_ids.map((v) => ["link", v]),
                    note: line.note,
                    customer_note: line.customer_note,
                    full_product_name: line.full_product_name,
                    discount: 100,
                    is_black_friday_free: true,
                });
                freeLine.setDirty?.();
            }
        }
        order.recomputeOrderData();
    },
});
