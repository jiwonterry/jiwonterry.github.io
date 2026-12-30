/* Mock data for the FASHIONGO Buyer app mockup.
 * Everything here is invented sample data (no real buyers, vendors or orders).
 * Screens read it through window.MOCK; edit freely when a screen needs another case. */
(function () {
  'use strict';

  // Small garment illustrations as data URIs (Artifacts cannot load remote images).
  var SHAPES = {
    dress: 'M38 14h24l4 14-6 4 10 52H30l10-52-6-4z',
    top: 'M30 18l14-6h12l14 6 8 20-10 4-4-8v42H36V34l-4 8-10-4z',
    pants: 'M32 14h36l4 72H56l-6-46-6 46H28z',
    jacket: 'M28 20l14-8 8 8 8-8 14 8 6 58H64V40l-2 38H38l-2-38v38H22z',
    skirt: 'M36 18h28l12 64H24z',
    knit: 'M30 18l14-6h12l14 6 10 32-10 2-2-12v40H32V40l-2 12-10-2z'
  };
  function img(kind, bg, fg) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="' + bg + '"/><path d="' + SHAPES[kind] + '" fill="' + fg + '"/></svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function variants(style, colors, sizes, prefix) {
    var out = [];
    colors.forEach(function (c) {
      sizes.forEach(function (s) {
        out.push({ id: prefix + '-' + c.code + '-' + s, color: c.name, size: s, sku: style + '-' + c.code + '-' + s });
      });
    });
    return out;
  }

  // FASHIONGO catalog (what the buyer purchased or saved)
  var FG_PRODUCTS = [
    { id: 'fg-1001', name: 'Contrast Trim V-neck Ribbed Sweater', style: 'T6516TE', vendor: '7th Ray', price: 14.00, msrp: 34.00, image: 'app/assets/items/26699678.jpg', url: 'https://www.fashiongo.net/Item/26699678',
      variants: variants('T6516TE', [{ name: 'Marsala', code: 'MAR' }, { name: 'Teal', code: 'TEA' }], ['S', 'M', 'L', 'XL']), source: 'purchased', lastOrder: '2026-11-04', available: 'In stock' },
    { id: 'fg-1002', name: 'Floral Lace Midi Dress', style: 'UD6373S', vendor: 'EB Luxe', price: 48.75, msrp: 118.00, image: 'app/assets/items/26205079.jpg', url: 'https://www.fashiongo.net/Item/26205079',
      variants: variants('UD6373S', [{ name: 'Sage', code: 'SAG' }, { name: 'White', code: 'WHT' }], ['S', 'M', 'L']), source: 'purchased', lastOrder: '2026-10-28', available: 'In stock' },
    { id: 'fg-1003', name: 'Elegant Satin Side Knot Detail Draped Midi Dress', style: 'IDO14514-G', vendor: 'INA', price: 20.60, msrp: 49.00, image: 'app/assets/items/26539537.jpg', url: 'https://www.fashiongo.net/Item/26539537',
      variants: variants('IDO14514-G', [{ name: 'Beige', code: 'BEI' }, { name: 'Champagne', code: 'CHM' }, { name: 'Lipstick Red', code: 'LRD' }], ['S', 'M', 'L']), source: 'purchased', lastOrder: '2026-10-19', available: 'Low stock' },
    { id: 'fg-1004', name: 'Metallic Fringes Halter Maxi Dress', style: 'FD-D12167', vendor: '1 Fashion', price: 22.99, msrp: 55.00, image: 'app/assets/items/22928606.jpg', url: 'https://www.fashiongo.net/Item/22928606',
      variants: variants('FD-D12167', [{ name: 'Default', code: 'DEF' }], ['S', 'M', 'L', 'XL']), source: 'purchased', lastOrder: '2026-09-30', available: 'In stock' },
    { id: 'fg-1005', name: 'Oversized Button Down Sweater Cardigan', style: 'MSW11387', vendor: '&merci', price: 20.75, msrp: 49.00, image: 'app/assets/items/26101326.jpg', url: 'https://www.fashiongo.net/Item/26101326',
      variants: variants('MSW11387', [{ name: 'Ballerina Pink', code: 'BPK' }, { name: 'Black', code: 'BLK' }, { name: 'Butter Yellow', code: 'BYL' }, { name: 'Choco Brown', code: 'CBR' }, { name: 'Cloud Dancer', code: 'CLD' }], ['S', 'M', 'L']), source: 'purchased', lastOrder: '2026-09-12', available: 'Sold out' },
    { id: 'fg-1006', name: 'Oversized poplin shirt', style: 'T7781', vendor: 'Ivy & Rue', price: 15.50, msrp: 38.00, image: img('top', '#e8f2f1', '#3f8f88'),
      variants: variants('T7781', [{ name: 'White', code: 'WHT' }, { name: 'Blue stripe', code: 'BST' }], ['S', 'M', 'L']), source: 'favorite', lastOrder: null, available: 'In stock' },
    { id: 'fg-1007', name: 'Smocked tiered maxi dress', style: 'D2210', vendor: 'Marble Row', price: 24.00, msrp: 59.00, image: img('dress', '#fbefe2', '#d18a3e'),
      variants: variants('D2210', [{ name: 'Rust', code: 'RST' }], ['S', 'M', 'L']), source: 'favorite', lastOrder: null, available: 'In stock' },
    { id: 'fg-1008', name: 'Fold Over Off The Shoulder Sweater Maxi Dress', style: 'C6944D', vendor: 'et clet', price: 27.75, msrp: 66.00, image: 'app/assets/items/26553667.jpg', url: 'https://www.fashiongo.net/Item/26553667',
      variants: variants('C6944D', [{ name: 'Beige', code: 'BEI' }, { name: 'Wine', code: 'WIN' }], ['S', 'M', 'L']), source: 'purchased', lastOrder: '2026-08-21', available: 'In stock' },
    { id: 'fg-1009', name: 'Pleated tennis skirt', style: 'S5604', vendor: 'Sunset Lane', price: 12.50, msrp: 30.00, image: img('skirt', '#e6f0e8', '#4f8a5f'),
      variants: [], source: 'favorite', lastOrder: null, available: 'In stock', noSku: true },
    { id: 'fg-1010', name: 'Quilted puffer vest', style: 'J1302', vendor: 'Hollow Pine Co.', price: 27.00, msrp: 64.00, image: img('jacket', '#e9e6f2', '#5c5390'),
      variants: variants('J1302', [{ name: 'Navy', code: 'NVY' }], ['S', 'M', 'L']), source: 'purchased', lastOrder: '2026-11-02', available: 'In stock', duplicateSku: true }
  ];

  // Products already pushed or linked to Shopify (Manage products). The 6 FASHIONGO items are real listings (photos in app/assets/items, links in `url`).
  var SYNCED = [
    { fgId: 'fg-1001', shopifyId: 'gid://shopify/Product/9001', title: 'Contrast Trim V-neck Ribbed Sweater', options: 'Color, Size · 8 variants', shopifyQty: 14, inTransit: 24,
      alerts: ['price'], lastPurchase: '2026-11-04' },
    { fgId: 'fg-1002', shopifyId: 'gid://shopify/Product/9002', title: 'Floral Lace Midi Dress', options: 'Color, Size · 6 variants', shopifyQty: 3, inTransit: 0,
      alerts: ['lowStock', 'restocked'], lastPurchase: '2026-10-28' },
    { fgId: 'fg-1003', shopifyId: 'gid://shopify/Product/9003', title: 'Elegant Satin Side Knot Detail Draped Midi Dress', options: 'Color, Size · 9 variants', shopifyQty: 22, inTransit: 12,
      alerts: ['newVariant'], lastPurchase: '2026-10-19' },
    { fgId: 'fg-1004', shopifyId: 'gid://shopify/Product/9004', title: 'Metallic Fringes Halter Maxi Dress', options: 'Size · 4 variants', shopifyQty: 31, inTransit: 0,
      alerts: [], lastPurchase: '2026-09-30' },
    { fgId: 'fg-1005', shopifyId: 'gid://shopify/Product/9005', title: 'Oversized Button Down Sweater Cardigan (Store edit)', options: 'Color, Size · 15 variants', shopifyQty: 2, inTransit: 0,
      alerts: ['lowStock', 'description', 'images'], lastPurchase: '2026-09-12', linked: true },
    { fgId: 'fg-1008', shopifyId: 'gid://shopify/Product/9008', title: 'Fold Over Off The Shoulder Sweater Maxi Dress', options: 'Color, Size · 6 variants', shopifyQty: 9, inTransit: 16,
      alerts: ['name'], lastPurchase: '2026-08-21' }
  ];

  // Shopify products that are NOT linked yet (matching flow, step 1)
  var SHOPIFY_PRODUCTS = [
    { id: 'gid://shopify/Product/7101', title: 'Poplin button-down shirt', vendor: 'Store brand', image: img('top', '#e8f2f1', '#3f8f88'),
      variants: [
        { id: 'v1', option: 'White / S', sku: 'T7781-WHT-S' }, { id: 'v2', option: 'White / M', sku: 'T7781-WHT-M' }, { id: 'v3', option: 'White / L', sku: 'T7781-WHT-L' },
        { id: 'v4', option: 'Blue stripe / S', sku: 'T7781-BST-S' }, { id: 'v5', option: 'Blue stripe / M', sku: 'T7781-BST-M' },
        { id: 'v6', option: 'Blue stripe / L', sku: 'BST-L-OLD' }, { id: 'v7', option: 'Pink / S', sku: 'T7781-PNK-S' }, { id: 'v8', option: 'Pink / M', sku: '' }
      ] },
    { id: 'gid://shopify/Product/7102', title: 'Tiered maxi dress', vendor: 'Store brand', image: img('dress', '#fbefe2', '#d18a3e'),
      variants: [{ id: 'v1', option: 'S', sku: 'D2210-RST-S' }, { id: 'v2', option: 'M', sku: 'D2210-RST-M' }, { id: 'v3', option: 'L', sku: 'D2210-RST-L' }] },
    { id: 'gid://shopify/Product/7103', title: 'Puffer vest', vendor: 'Store brand', image: img('jacket', '#e9e6f2', '#5c5390'),
      variants: [{ id: 'v1', option: 'S', sku: 'J1302-NVY-S' }, { id: 'v2', option: 'S (old stock)', sku: 'J1302-NVY-S' }, { id: 'v3', option: 'M', sku: 'J1302-NVY-M' }] },
    { id: 'gid://shopify/Product/7104', title: 'Gift card', vendor: 'Store brand', image: null, variants: [{ id: 'v1', option: '$25', sku: 'GIFT-25' }] }
  ];

  var LOCATIONS = [
    { id: 'loc-1', name: 'Main warehouse', address: '1200 S Main St, Los Angeles, CA 90015' },
    { id: 'loc-2', name: 'Melrose boutique', address: '7400 Melrose Ave, Los Angeles, CA 90046' },
    { id: 'loc-3', name: 'Pop-up (Austin)', address: '210 Congress Ave, Austin, TX 78701' }
  ];

  var NOTICES = [
    { date: '2026-11-08', title: 'Holiday shipping cut-off dates are posted', body: 'Vendors list their last ship dates for December orders on each product page.' },
    { date: '2026-11-01', title: 'Transfers now show tracking for Label it orders', body: 'Shipments sent with Label it update the Shopify transfer automatically.' },
    { date: '2026-10-20', title: 'New: link existing Shopify products by SKU', body: 'Go to Manage products and choose Match existing product.' }
  ];

  var PENDING_LOCATION = { po: 'PO-48213', vendor: 'Marble Row', shipTo: '88 Ocean Blvd, Long Beach, CA 90802', items: 12 };

  var ALERT_LABELS = {
    name: 'Name updated', description: 'Description updated', price: 'Price updated', images: 'Images updated',
    newVariant: 'New variant', restocked: 'Restocked by vendor', lowStock: 'Low stock'
  };

  window.MOCK = {
    store: { shopifyName: 'Emily Terry', fgStore: 'Emily Terry', fgEmail: 'buyer@example.com' },
    settings: { pricing: 'margin', margin: 120, markup: 15, createOnOrder: true, receiveInventory: true, lowStock: true, lowStockQty: 5,
      emailLowStock: true, emailUpdates: true, complete: true },
    fgProducts: FG_PRODUCTS,
    synced: SYNCED,
    shopifyProducts: SHOPIFY_PRODUCTS,
    locations: LOCATIONS,
    notices: NOTICES,
    pendingLocation: PENDING_LOCATION,
    alertLabels: ALERT_LABELS,
    fg: function (id) { return FG_PRODUCTS.filter(function (p) { return p.id === id; })[0]; },
    money: function (n) { return '$' + Number(n).toFixed(2); },
    date: function (iso) {
      if (!iso) return '—';
      var d = new Date(iso + 'T00:00:00');
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    },
    retail: function (p, s) {
      s = s || window.MOCK.settings;
      var v = s.pricing === 'markup' ? p.price + Number(s.markup) : p.price * (1 + Number(s.margin) / 100);
      return Math.round(v * 100) / 100;
    }
  };
})();
