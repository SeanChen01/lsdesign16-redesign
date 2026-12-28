"""Import public project pages and their own images. Run with --inventory or --download.

The inventory is preserved for source attribution and completeness checks.
"""
import concurrent.futures
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import runpy
import sys
import time
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path('/tmp/lsdesign-project-import')
CACHE.mkdir(exist_ok=True)
INDEX = 'https://www.lsdesign16.com/室內設計作品'


def fetch(url):
    url = urllib.parse.quote(url, safe=':/?=&%,~')
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=35) as response:
                return response.read()
        except Exception:
            if attempt == 2:
                raise
            time.sleep(attempt + 1)


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.links = []
        self.images = []
        self.text = []
        self.skip = 0
        self.body = False
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'body':
            self.body = True
        if tag in ('script', 'style'):
            self.skip += 1
        if tag == 'a' and attrs.get('data-testid') == 'gallery-item-click-action-link':
            self.links.append(attrs['href'])
        if tag == 'img':
            match = re.search(r'static\.wixstatic\.com/media/([^/]+)', attrs.get('src', ''))
            if match:
                asset = urllib.parse.unquote(match.group(1))
                if re.search(r'\.(?:jpe?g|png|webp)$', asset, re.I):
                    if asset not in [image['asset'] for image in self.images]:
                        self.images.append({'asset': asset, 'alt': attrs.get('alt', '')})

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.skip = max(0, self.skip - 1)
        if tag == 'body':
            self.body = False

    def handle_data(self, text):
        text = text.replace('\u200b', '').strip()
        if self.body and not self.skip and text:
            self.text.append(text)


def inventory_page(item):
    index, url = item
    path = CACHE / f'{index:02}.html'
    html = path.read_text() if path.exists() else fetch(url).decode('utf-8')
    path.write_text(html)
    page = Page(html)
    text = page.text
    marker = next((i for i, value in enumerate(text) if 'Use tab to navigate' in value), -1)
    content = text[marker + 1:]
    content = [value for value in content if value not in ('bottom of page', 'top of page')]
    content = content[:1] + [line for line in content[1:] if line.startswith(('Location:', 'Type:', 'Area:'))]
    return {'order': index, 'url': url, 'text': content, 'images': page.images}


def inventory():
    html = fetch(INDEX).decode('utf-8')
    (CACHE / 'index.html').write_text(html)
    links = list(dict.fromkeys(Page(html).links))
    if not links:
        raise RuntimeError('No project links found; source markup changed.')
    def safe_inventory(item):
        try:
            return inventory_page(item)
        except Exception as error:
            index, url = item
            # Retain only this project's actual cover when its source album is unavailable.
            block = re.search(r'<a[^>]*data-testid="gallery-item-click-action-link"[^>]*href="' + re.escape(url) + r'"[^>]*>(.*?)</a>', html, re.S)
            images = Page('<body>' + block.group(1) + '</body>').images if block else []
            return {'order': index, 'url': url, 'text': ['新莊S宅'], 'images': images,
                    'status': 'source-unavailable', 'error': str(error)}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        pages = list(executor.map(safe_inventory, enumerate(links, 1)))
    (ROOT / 'docs/source-inventory.json').write_text(json.dumps(pages, ensure_ascii=False, indent=2) + '\n')
    for page in pages:
        print(page['order'], page['url'], len(page['images']), page['text'][:5], flush=True)


def download():
    pages = json.loads((ROOT / 'docs/source-inventory.json').read_text())
    tasks = []
    projects = []
    for page in pages:
        slug = urllib.parse.unquote(urllib.parse.urlparse(page['url']).path).strip('/')
        # English directory IDs stay stable even when display titles change.
        directory = f'assets/images/projects/original-{page["order"]:02}'
        folder = ROOT / directory
        folder.mkdir(exist_ok=True)
        title = page['text'][0]
        metadata = {}
        for line in page['text'][1:]:
            for key, prefix in [('location', 'Location:'), ('area', 'Area:')]:
                if line.startswith(prefix): metadata[key] = line[len(prefix):].strip()
        if not page['images']:
            raise RuntimeError(f'No images for {title}')
        images = []
        for i, image in enumerate(page['images'], 1):
            ext = Path(image['asset']).suffix.lower()
            path = f'{directory}/{i:02}{ext}'
            url = f'https://static.wixstatic.com/media/{image["asset"]}/v1/fit/w_1800,h_1800,q_85/photo{ext}'
            images.append({'src': path, 'alt': f'{title} — 空間照片 {i:02}', 'source': 'https://static.wixstatic.com/media/' + image['asset']})
            tasks.append((url, ROOT / path))
        projects.append({'id': f'original-{page["order"]:02}', 'title': title, 'category': 'RESIDENTIAL / 住宅空間',
                         'description': '原站相簿頁面目前無法開啟，暫顯示作品列表封面。' if page.get('status') else '', 'source': page['url'], 'sourceStatus': page.get('status', 'complete'), 'wide': page['order'] % 3 == 0, **metadata, 'cover': images[0], 'images': images})
        (folder / 'README.md').write_text(f'# {title}\n\n來源：{page["url"]}\n\n照片依原頁面順序編號，完整清單由 data/projects.json 管理。\n')

    def save(task):
        url, path = task
        if path.with_suffix('.webp').exists():
            return
        if path.exists() and path.stat().st_size > 1000:
            return
        data = fetch(url)
        if not (data.startswith(b'\xff\xd8') or data.startswith(b'\x89PNG') or data.startswith(b'RIFF')):
            raise RuntimeError(f'Invalid image response: {url}')
        path.write_bytes(data)

    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        for n, _ in enumerate(executor.map(save, tasks), 1):
            if n % 20 == 0 or n == len(tasks):
                print(f'Downloaded {n}/{len(tasks)} photos', flush=True)
    # Keep manually curated and user-provided article content across image imports.
    existing_path = ROOT / 'data/projects.json'
    existing = {project.get('source'): project for project in json.loads(existing_path.read_text()).get('projects', [])} if existing_path.exists() else {}
    for project in projects:
        previous = existing.get(project['source'], {})
        for key in ('article', 'articleTitle', 'articleKind', 'articleNotice', 'award'):
            if key in previous:
                project[key] = previous[key]
    (ROOT / 'data/projects.json').write_text(json.dumps({'projects': projects}, ensure_ascii=False, indent=2) + '\n')
    runpy.run_path(str(ROOT / 'tools/optimize-images.py'))['main']()
    # Existing optimized files were skipped during download; normalize their paths too.
    content = (ROOT / 'data/projects.json').read_text()
    for _, path in tasks:
        if path.with_suffix('.webp').exists():
            content = content.replace(str(path.relative_to(ROOT)), str(path.with_suffix('.webp').relative_to(ROOT)))
    (ROOT / 'data/projects.json').write_text(content)
    print(f'Imported {len(projects)} projects, {len(tasks)} photos.', flush=True)


if __name__ == '__main__':
    if '--inventory' in sys.argv:
        inventory()
    elif '--download' in sys.argv:
        download()
    else:
        raise SystemExit('Choose --inventory or --download')
