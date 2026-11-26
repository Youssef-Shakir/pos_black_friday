from odoo import fields, models


class PosConfig(models.Model):
    _inherit = "pos.config"

    black_friday_enabled = fields.Boolean(
        string="Black Friday (Buy 2, Pay 1)",
        help="For every two items in an order, the cheaper one is free.",
    )
