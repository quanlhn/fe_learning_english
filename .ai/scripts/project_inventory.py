#!/usr/bin/env python3
"""Generate a deterministic, filtered source path inventory. No AI tokens used."""
from pathlib import Path
from collections import Counter
import json, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'.ai'/'generated'/'inventory.json'
SKIP={'node_modules','dist','build','.angular','.git','coverage','.next','.cache','.ai','.agents'}
EXT={'.ts','.html','.scss','.css','.json'}
def main():
    root=ROOT/'src'
    if not root.is_dir():
        print('No src/ folder; this is a template or nonstandard source layout.');return
    files=[]
    for p in root.rglob('*'):
        if p.is_file() and p.suffix in EXT and not any(x in SKIP for x in p.relative_to(ROOT).parts):
            files.append(p.relative_to(ROOT).as_posix())
    files.sort()
    cmd=subprocess.run(['git','rev-parse','--verify','HEAD'],cwd=ROOT,capture_output=True,text=True)
    meta={'verified_commit':cmd.stdout.strip() if cmd.returncode==0 else None,
          'source_root':'src','total_files':len(files),
          'extensions':dict(Counter(Path(p).suffix for p in files)), 'paths':files}
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(meta,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    print(f'Wrote {OUT.relative_to(ROOT)} ({len(files)} paths). Read selectively; this is not a semantic module map.')
if __name__=='__main__':main()
