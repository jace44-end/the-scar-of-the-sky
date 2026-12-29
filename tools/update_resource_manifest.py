"""修改课堂脚本或增删素材后运行；--check 仅检查清单是否需要更新。"""
import argparse
import hashlib
import json
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    game = Path(__file__).resolve().parents[1] / 'game'
    path = game / 'classroom.chunks.json'
    original = path.read_text(encoding='utf-8')
    manifest = json.loads(original)
    digest = hashlib.sha256()
    size = 0
    for name in manifest['files']:
        data = (game / name).read_bytes()
        # Windows 的课堂脚本可能检出为 CRLF；分卷由 .gitattributes 保持原字节。
        if name.endswith('.js'):
            data = data.replace(b'\r\n', b'\n')
        digest.update(data)
        size += len(data)
    types = {'.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'}
    manifest.update(size=size, sha256=digest.hexdigest(), assets={
        asset.relative_to(game).as_posix(): types[asset.suffix]
        for asset in sorted(game.rglob('*'))
        if asset.is_file() and asset.suffix in types
    })
    updated = json.dumps(manifest, ensure_ascii=False, indent=2) + '\n'
    if args.check:
        if json.loads(original) != manifest:
            parser.exit(1, '资源清单需要更新，请运行 tools/update_resource_manifest.py。\n')
        print('资源清单有效。')
    else:
        if updated != original:
            with path.open('w', encoding='utf-8', newline='\n') as stream:
                stream.write(updated)
        print(f"已更新：{len(manifest['files'])} 个页面文件，{len(manifest['assets'])} 个素材。")


if __name__ == '__main__':
    main()
