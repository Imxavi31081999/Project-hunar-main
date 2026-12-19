"""Regenerate everything SEO-related that depends on the product list.

Run from the project root after editing assets/js/products.js:

    python tools/build_seo.py

It rewrites, in catalogue.html, the filter chips, the product cards (real HTML so
search engines can read them) and the JSON-LD block, and regenerates sitemap.xml
(including product image entries) and robots.txt.
"""
import os, re, json, html, datetime, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SITE = 'https://projecthunar.in'
ORDER = ['Crochet Bags', 'Crochet', 'Bags', 'Pouches', 'Madhubani Art', 'Home & Cushions', 'Garments', 'Accessories']
BLURB = {
    'Crochet Bags': 'Hand-crocheted tote and hobo bags',
    'Crochet': 'Crochet flowers and soft toys',
    'Bags': 'Quilted laptop and tote bags',
    'Pouches': 'Quilted cosmetic pouches',
    'Madhubani Art': 'Hand-painted Madhubani (Mithila) art',
    'Home & Cushions': 'Cushions and home decor',
    'Garments': 'Handstitched garments',
    'Accessories': 'Handmade accessories',
}


def read(p):
    return open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')


def write(p, t):
    open(p, 'w', encoding='utf-8', newline='').write(t)


def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower().replace('&', 'and')).strip('-')


def load_items():
    js = read('assets/js/products.js')
    items = []
    for name in ('madhubaniItems', 'handmadeItems'):
        block = re.search(r'const %s = \[(.*?)\n\];' % name, js, re.S).group(1)
        for line in block.split('\n'):
            m = re.search(r'src:\s*"([^"]+)",\s*label:\s*"([^"]+)",\s*cat:\s*"([^"]+)"', line)
            if not m:
                continue
            src, label, cat = m.groups()
            im = re.search(r'images:\s*\[(.*?)\]', line)
            extra = re.findall(r'"([^"]+)"', im.group(1)) if im else []
            items.append({'src': src, 'label': json.loads('"%s"' % label), 'cat': cat, 'new': 'isNew: true' in line,
                          'sidx': len(items), 'images': [src] + extra,
                          'slug': os.path.splitext(os.path.basename(src))[0]})
    return items


def esc(t):
    return html.escape(t, quote=True)


def add_btn(it, long=False):
    return '<button type="button" class="cat-add" data-add-enquiry%s data-slug="%s" data-label="%s" data-img="%s" data-cat="%s">+ Add to list</button>' % (
        ' data-long="1"' if long else '', it['slug'], esc(it['label']), esc(it['src']), esc(it['cat']))


def swap(text, tag, body):
    a = '<!-- %s:START -->' % tag
    b = '<!-- %s:END -->' % tag
    i = text.index(a) + len(a)
    j = text.index(b)
    return text[:i] + '\n' + body + '\n' + text[j:]


PAGE_TMPL = """<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<base href="../">
<title>%(title)s | Project Hunar</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(url)s">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="Images/icons/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="Images/icons/apple-touch-icon.png">
<meta property="og:type" content="product">
<meta property="og:title" content="%(title)s | Project Hunar">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(url)s">
<meta property="og:image" content="%(img)s">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
%(ld)s
</script>
%(pixel)s
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/main.css?v=20261222">
<link rel="stylesheet" href="assets/css/refresh.css?v=20261236">
</head>
<body>

%(nav)s

<section class="light" style="padding-top:clamp(7rem,12vw,10rem);">
  <div class="grid-overlay"></div>
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="catalogue.html">Catalogue</a><span>/</span><a href="catalogue.html#%(catslug)s">%(cat)s</a><span>/</span><span aria-current="page">%(label)s</span></nav>
    <div class="pdp">
      <div class="pdp-gallery" id="pdpGallery">
        <div class="pdp-main"><img id="pdpMain" src="%(img0)s" alt="%(alt0)s" width="900" height="1100">%(badge)s</div>
%(thumbs)s
      </div>
      <div class="pdp-info">
        <span class="cat-card-cat">%(cat)s</span>
        <h1 class="pdp-title">%(label)s</h1>
        <p class="body-text">%(label)s, handmade by trained women artisans at Project Hunar, the social enterprise of Anubhav NGO. Available in custom colours, prints and sizes.</p>
        <ul class="pdp-points">
          <li>Handmade by women artisans</li>
          <li>Custom orders and bulk orders from 25 pieces</li>
          <li>Sample available before you place a bulk order</li>
        </ul>
        <div class="pdp-buy">
          <label class="pdp-qty">Pieces <small>(minimum 25)</small><input id="pdpQty" type="number" inputmode="numeric" min="25" step="1" value="25"></label>
          %(addbtn)s
        </div>
        <div class="cta-row">
          <a class="btn btn-ghost" href="enquiry.html">View enquiry list</a>
          <a class="btn btn-ghost" href="%(wa)s" target="_blank" rel="noopener">Enquire on WhatsApp</a>
        </div>
        <p class="pdp-note">No online payment. Add products to your enquiry list and send it once. Our team calls you with the bulk price, sample cost and measurements.</p>
        <a class="pdp-back" href="catalogue.html#%(catslug)s">&larr; Back to %(cat)s</a>
      </div>
    </div>
%(related)s
  </div>
</section>

<footer>
  <a href="https://www.anubhavngo.in" target="_blank" rel="noopener" aria-label="Anubhav NGO" style="display:block;width:max-content;margin:0 auto 1rem;"><img src="https://anubhavngo.in/wp-content/uploads/2025/07/Group-5-scaled.png" alt="Anubhav NGO" style="height:26px;width:auto;filter:brightness(0) invert(1);opacity:.85;display:block;"></a>
  <div>Project Hunar — A social enterprise initiative of <a href="https://www.anubhavngo.in" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;">Anubhav Educational &amp; Social Welfare Society</a></div>
</footer>
<div class="credit-row"><span>Designed &amp; developed by</span><a href="https://rixesstudio.com/index.html" target="_blank" rel="noopener" aria-label="Rixes Studio"><img src="assets/img/site/rixes-logo-long.svg" alt="Rixes Studio" width="777" height="98"></a></div>

<script src="assets/js/cart.js?v=20261216"></script>
<script src="assets/js/product.js?v=20261216"></script>
<script src="assets/js/enquiry.js?v=20261216"></script>
<script src="assets/js/tracking.js?v=20261101"></script>
</body>
</html>
"""


def build_product_pages(items):
    cat = read('catalogue.html')
    pixel = re.search(r'<!-- Meta Pixel Code -->.*?<!-- End Meta Pixel Code -->', cat, re.S).group(0)
    nav = re.search(r'<nav class="nav" id="siteNav">.*?</nav>\s*</nav>|<nav class="nav" id="siteNav">.*?</button>\s*</nav>', cat, re.S).group(0)
    out = 'product'
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.endswith('.html'):
            os.remove(os.path.join(out, f))
    for it in items:
        label = it['label']
        url = '%s/product/%s.html' % (SITE, it['slug'])
        wa = 'https://wa.me/917982799527?text=' + urllib.parse.quote('Hi Project Hunar, I would like to enquire about: %s' % label)
        alts = ['%s — handmade by women artisans at Project Hunar%s' % (label, '' if k == 0 else ' (photo %d)' % (k + 1)) for k in range(len(it['images']))]
        thumbs = ''
        if len(it['images']) > 1:
            thumbs = '        <div class="pdp-thumbs">\n' + '\n'.join(
                '          <button type="button" class="pdp-thumb%s" data-full="%s" data-alt="%s" aria-label="Show photo %d"><img src="%s" alt="" loading="lazy" width="120" height="150"></button>'
                % (' active' if k == 0 else '', esc(s), esc(alts[k]), k + 1, esc(s)) for k, s in enumerate(it['images'])) + '\n        </div>'
        rel = [r for r in items if r['cat'] == it['cat'] and r is not it][:4]
        related = ''
        if rel:
            related = '    <div class="pdp-related">\n      <h2 class="pdp-related-title">More from %s</h2>\n      <div class="cat-grid">\n' % esc(it['cat']) + '\n'.join(
                '        <article class="cat-card">\n          <div class="cat-card-media"><img src="%s" alt="%s" loading="lazy" width="600" height="750"></div>\n          <div class="cat-card-body"><span class="cat-card-cat">%s</span><h3 class="cat-card-title"><a href="product/%s.html">%s</a></h3></div>\n        </article>'
                % (esc(r['src']), esc(r['label']), esc(r['cat']), r['slug'], esc(r['label'])) for r in rel) + '\n      </div>\n    </div>'
        desc = '%s — handmade by women artisans at Project Hunar (Anubhav NGO). Custom and bulk orders from 25 pieces.' % label
        ld = {
            '@context': 'https://schema.org',
            '@graph': [
                {'@type': 'BreadcrumbList', 'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
                    {'@type': 'ListItem', 'position': 2, 'name': 'Catalogue', 'item': SITE + '/catalogue.html'},
                    {'@type': 'ListItem', 'position': 3, 'name': label, 'item': url}]},
                {'@type': 'Product', 'name': label, 'category': it['cat'], 'url': url,
                 'image': [SITE + '/' + s for s in it['images']],
                 'brand': {'@type': 'Brand', 'name': 'Project Hunar'}, 'description': desc},
            ],
        }
        page = PAGE_TMPL % {
            'title': esc(label), 'desc': esc(desc), 'url': url, 'img': SITE + '/' + it['src'],
            'ld': json.dumps(ld, indent=1, ensure_ascii=False), 'pixel': pixel,
            'nav': nav.replace(' class="active"', ''), 'cat': esc(it['cat']), 'catslug': slug(it['cat']), 'label': esc(label),
            'img0': esc(it['images'][0]), 'alt0': esc(alts[0]), 'thumbs': thumbs, 'wa': esc(wa), 'related': related,
            'addbtn': add_btn(it, True).replace('class="cat-add"', 'class="btn btn-primary pdp-add"'), 'badge': '<span class="cat-badge new">New</span>' if it['new'] else '',
        }
        write(os.path.join(out, it['slug'] + '.html'), page)


def main():
    all_items = load_items()
    items = [i for i in all_items if i['new']] + [i for i in all_items if not i['new']]
    cats = [c for c in ORDER if any(i['cat'] == c for i in items)]

    chips = ['<ul class="shop-cats" id="catFilters">']
    chips.append('  <li><button type="button" class="cat-chip active" data-cat="All" aria-pressed="true">All products<span>%d</span></button></li>' % len(items))
    nnew = sum(1 for i in items if i['new'])
    if nnew:
        chips.append('  <li><button type="button" class="cat-chip cat-chip-new" data-cat="Latest Arrivals" aria-pressed="false">Latest arrivals<span>%d</span></button></li>' % nnew)
    for c in cats:
        n = sum(1 for i in items if i['cat'] == c)
        chips.append('  <li><button type="button" class="cat-chip" data-cat="%s" aria-pressed="false">%s<span>%d</span></button></li>' % (esc(c), esc(c), n))
    chips.append('</ul>')

    cards = []
    for n, it in enumerate(items):
        alt = '%s — handmade by women artisans at Project Hunar' % it['label']
        wa = 'https://wa.me/917982799527?text=' + urllib.parse.quote('Hi Project Hunar, I would like to enquire about: %s' % it['label'])
        cards.append(
            '      <article class="cat-card" data-order="%d" data-new="%s" data-cat="%s" data-src="%s" data-name="%s">\n'
            '        <div class="cat-card-media"><img src="%s" alt="%s" loading="lazy" decoding="async" width="600" height="750">%s</div>\n'
            '        <div class="cat-card-body">\n'
            '          <span class="cat-card-cat">%s</span>\n'
            '          <h2 class="cat-card-title"><a href="product/%s.html">%s</a></h2>\n'
            '          <div class="cat-actions">%s<a class="cat-enquire" href="%s" target="_blank" rel="noopener">WhatsApp</a></div>\n'
            '        </div>\n'
            '      </article>' % (n, '1' if it['new'] else '0', esc(it['cat']), esc(it['src']), esc(it['label'].lower()), esc(it['src']), esc(alt), '<span class="cat-badge new">New</span>' if it['new'] else '', esc(it['cat']), it['slug'], esc(it['label']), add_btn(it), esc(wa)))

    ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
                    {'@type': 'ListItem', 'position': 2, 'name': 'Catalogue', 'item': SITE + '/catalogue.html'},
                ],
            },
            {
                '@type': 'CollectionPage',
                '@id': SITE + '/catalogue.html#page',
                'url': SITE + '/catalogue.html',
                'name': 'Project Hunar Product Catalogue',
                'inLanguage': 'en-IN',
                'isPartOf': {'@id': SITE + '/#website'},
                'about': {'@id': SITE + '/#organization'},
                'mainEntity': {
                    '@type': 'ItemList',
                    'numberOfItems': len(items),
                    'itemListElement': [
                        {
                            '@type': 'ListItem', 'position': n + 1,
                            'item': {
                                '@type': 'Product',
                                'name': it['label'],
                                'url': '%s/product/%s.html' % (SITE, it['slug']),
                                'category': it['cat'],
                                'image': SITE + '/' + it['src'],
                                'brand': {'@type': 'Brand', 'name': 'Project Hunar'},
                                'description': '%s. Handmade by women artisans at Project Hunar (Anubhav NGO). Handmade by women artisans. Enquire for details.' % it['label'],
                            },
                        }
                        for n, it in enumerate(items)
                    ],
                },
            },
        ],
    }
    ld_html = '<script type="application/ld+json">\n' + json.dumps(ld, indent=1, ensure_ascii=False) + '\n</script>'

    latest = [i for i in all_items if i['new']]
    home_cards = []
    for it in latest:
        alt = '%s \u2014 handmade by women artisans at Project Hunar' % it['label']
        home_cards.append(
            '      <article class="cat-card">\n'
            '        <div class="cat-card-media"><img src="%s" alt="%s" loading="lazy" decoding="async" width="600" height="750"><span class="cat-badge new">New</span></div>\n'
            '        <div class="cat-card-body">\n'
            '          <span class="cat-card-cat">%s</span>\n'
            '          <h3 class="cat-card-title"><a href="product/%s.html">%s</a></h3>\n'
            '          <div class="cat-actions">%s</div>\n'
            '        </div>\n'
            '      </article>' % (esc(it['src']), esc(alt), esc(it['cat']), it['slug'], esc(it['label']), add_btn(it)))
    home = read('index.html')
    if latest:
        home = swap(home, 'LATEST', '\n'.join(home_cards))
    write('index.html', home)

    cat = read('catalogue.html')
    cat = swap(cat, 'CHIPS', '    ' + '\n    '.join(chips))
    cat = swap(cat, 'CARDS', '\n'.join(cards))
    cat = swap(cat, 'LD', ld_html)
    write('catalogue.html', cat)

    build_product_pages(items)

    today = datetime.date.today().isoformat()
    urls = [
        (SITE + '/', '1.0', 'weekly', [i['src'] for i in items[:0]]),
        (SITE + '/catalogue.html', '0.9', 'weekly', [i['src'] for i in items]),
    ] + [(SITE + '/product/%s.html' % i['slug'], '0.7', 'monthly', i['images']) for i in items]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
    labels = {s: i['label'] for i in items for s in i['images']}
    for loc, prio, freq, imgs in urls:
        sm.append('  <url>')
        sm.append('    <loc>%s</loc>' % loc)
        sm.append('    <lastmod>%s</lastmod>' % today)
        sm.append('    <changefreq>%s</changefreq>' % freq)
        sm.append('    <priority>%s</priority>' % prio)
        for s in imgs:
            sm.append('    <image:image><image:loc>%s/%s</image:loc><image:title>%s</image:title></image:image>' % (SITE, html.escape(s.replace(' ', '%20')), esc(labels[s])))
        sm.append('  </url>')
    sm.append('</urlset>')
    write('sitemap.xml', '\n'.join(sm) + '\n')

    write('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /archive/\nDisallow: /tools/\n\nSitemap: %s/sitemap.xml\n' % SITE)
    print('built: %d products, %d categories' % (len(items), len(cats)))


main()
