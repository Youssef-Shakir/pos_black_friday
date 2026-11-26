{
    "name": "POS Black Friday - Buy 2, Pay for 1",
    "version": "18.0.1.0.0",
    "category": "Point of Sale",
    "summary": "For every 2 items in a POS order, the cheaper one is free",
    "description": """
Black Friday promotion for Point of Sale.

When the cashier clicks "Payment", the order is re-calculated so that for
every two units the customer only pays for the more expensive one:

* 2 items  -> pays 1 (the highest priced)
* 3 items  -> pays 2
* 5 items  -> pays 3
* 6 items  -> pays 3

The cheapest units are given for free (100% discount).
Enable it per POS in Point of Sale > Configuration > Settings > Pricing.
""",
    "depends": ["point_of_sale"],
    "data": [
        "views/res_config_settings_views.xml",
    ],
    "assets": {
        "point_of_sale._assets_pos": [
            "pos_black_friday/static/src/**/*",
        ],
    },
    "installable": True,
    "application": False,
    "license": "LGPL-3",
}
