"""Convert local raster images to WebP; run before publishing new images.
Requires cwebp (Homebrew: brew install webp). Originals are backed up outside the site.
"""
from pathlib import Path
import concurrent.futures
import json
import shutil
import subprocess
import tarfile
import tempfile
from datetime import datetime

ROOT = Path(__file__).resolve().parents[1]
LIMIT = 600 * 1024

def main():
    encoder = shutil.which('cwebp')
    if not encoder:
        raise SystemExit('Please install cwebp: brew install webp')
    files = sorted(p for p in (ROOT / 'assets/images').rglob('*') if p.suffix.lower() in ('.jpg', '.jpeg', '.png'))
    if not files:
        print('All images are already WebP.')
        return
    for path in files:
        if path.with_suffix('.webp').exists():
            raise SystemExit(f'Target already exists: {path.with_suffix(".webp")}')
    backup = Path(tempfile.gettempdir()) / ('lsdesign-original-images-' + datetime.now().strftime('%Y%m%d-%H%M%S') + '.tar')
    with tarfile.open(backup, 'w') as archive:
        for path in files:
            archive.add(path, arcname=path.relative_to(ROOT))
    def convert(path):
        target = path.with_suffix('.webp')
        # Keep original dimensions and use the highest tested quality under the cap.
        for quality in (90, 85, 80, 75, 70, 60, 50, 40, 30, 20, 10):
            subprocess.run([encoder, '-quiet', '-m', '6', '-q', str(quality), str(path), '-o', str(target)], check=True, capture_output=True)
            if target.stat().st_size <= LIMIT:
                return {'path': str(target.relative_to(ROOT)), 'before': path.stat().st_size, 'after': target.stat().st_size, 'quality': quality}
        raise RuntimeError(f'Unable to meet size limit: {path}')
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = []
        for result in pool.map(convert, files):
            results.append(result)
            if len(results) % 25 == 0:
                print(f'Converted {len(results)}/{len(files)}', flush=True)
    replacements = {str(p.relative_to(ROOT)): str(p.with_suffix('.webp').relative_to(ROOT)) for p in files}
    # Only replace local paths; preserve official source URLs and inventory records.
    for path in [ROOT / 'index.html', ROOT / 'data/projects.json', * (ROOT / 'src').rglob('*.sass')]:
        content = path.read_text()
        for old, new in replacements.items():
            content = content.replace(old, new)
        path.write_text(content)
    for path in files:
        path.unlink()
    report = {'images': len(results), 'beforeBytes': sum(r['before'] for r in results), 'afterBytes': sum(r['after'] for r in results), 'maximumBytes': max(r['after'] for r in results), 'files': results}
    (ROOT / 'docs/image-optimization.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k:v for k,v in report.items() if k != 'files'}))
    print(f'Original backup: {backup}')

if __name__ == '__main__':
    main()
