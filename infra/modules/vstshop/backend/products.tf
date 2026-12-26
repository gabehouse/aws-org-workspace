locals {
  vst_catalog = {
    "rvst" = {
      name        = "RVST"
      price_cents = 1999
      s3_key      = "RVST.zip"
      imagePath   = "product-media/rvst-gui.png"
      youtubeId   = "aFQ3-jnN87g"
      description = "Instant, mix-ready roots reggae and classic dub guitar tones with zero menu-diving. Plug in your DI guitar, stomp on curated pre-amp and post-amp pedals, and lock into authentic skanks, cocked-wah bubbles, and BPM-synced Space Echo throws in seconds."
    }
  }
}
resource "stripe_product" "vst" {
  for_each = local.vst_catalog
  name     = each.value.name
}

resource "stripe_price" "vst_price" {
  for_each    = stripe_product.vst
  product     = each.value.id
  unit_amount = local.vst_catalog[each.key].price_cents
  currency    = "usd"
}

resource "local_file" "product_config" {
  filename = "${path.module}/../../../../services/vstshop-frontend/src/product_config.json"
  content = jsonencode([
    for k, v in local.vst_catalog : {
      id          = k
      name        = v.name
      price       = format("$%.2f", v.price_cents / 100)
      imagePath   = v.imagePath
      youtubeId   = v.youtubeId
      description = v.description
    }
  ])
}
