#!/usr/bin/env python3
"""Draft a deterministic git-path report. It does not infer semantics or test success."""
from pathlib import Path
import argparse,subprocess,datetime
ROOT=Path(__file__).resolve().parents[2]
def git(*args):
    p=subprocess.run(['git',*args],cwd=ROOT,capture_output=True,text=True)
    if p.returncode:raise RuntimeError(p.stderr.strip() or 'Git command failed')
    return p.stdout

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--task',required=True);ap.add_argument('--base',default='HEAD');a=ap.parse_args()
    if not a.task.replace('-','').replace('_','').isalnum():raise SystemExit('Invalid task ID')
    try:
        changed=set(git('diff','--name-only',a.base,'--').splitlines())
        changed.update(git('diff','--cached','--name-only','--').splitlines())
        changed.update(git('ls-files','--others','--exclude-standard').splitlines())
        sha=git('rev-parse','--short','HEAD').strip()
    except Exception as e:raise SystemExit(f'Could not inspect git: {e}')
    task=ROOT/'.ai'/'tasks'/a.task;task.mkdir(parents=True,exist_ok=True)
    result=task/'RESULT.md'
    if result.exists():
        print(f'{result} already exists. Skipped to avoid overwriting human/agent notes.');return
    paths='\n'.join(f'- `{x}`' for x in sorted(changed)) or '- None detected'
    result.write_text(f"""# {a.task} — result draft

Generated: {datetime.date.today().isoformat()}
Base: `{a.base}` | HEAD: `{sha}`

## Changed / untracked paths (not proof of task ownership)
{paths}

## Functional summary
TODO: Verify in source and describe actual behavior.

## Tests and checks
TODO: Enter exact commands, exit codes, and failures; none are inferred by this script.

## Risks / unresolved items
TODO

## Module memory updated
TODO

## Next action
TODO
""",encoding='utf-8')
    print(f'Created {result.relative_to(ROOT)}. Review the draft before handoff.')
if __name__=='__main__':main()
