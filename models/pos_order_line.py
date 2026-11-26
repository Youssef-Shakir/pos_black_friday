from odoo import api, fields, models


class PosOrderLine(models.Model):
    _inherit = "pos.order.line"

    is_black_friday_free = fields.Boolean(
        string="Black Friday Free Item",
        help="Technical: line made free by the Black Friday promotion.",
    )

    @api.model
    def _load_pos_data_fields(self, config_id):
        fields_list = super()._load_pos_data_fields(config_id)
        if fields_list:
            fields_list.append("is_black_friday_free")
        return fields_list
