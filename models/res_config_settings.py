from odoo import fields, models


class ResConfigSettings(models.TransientModel):
    _inherit = "res.config.settings"

    pos_black_friday_enabled = fields.Boolean(
        related="pos_config_id.black_friday_enabled",
        readonly=False,
    )
