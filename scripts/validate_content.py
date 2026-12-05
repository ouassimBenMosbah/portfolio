#!/usr/bin/env python3
"""Validate content/*.json against content/schema/*.schema.json (needs `pip install jsonschema`)."""
import json, pathlib, sys
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

root = pathlib.Path(__file__).resolve().parent.parent / "content"
schemas = {p.name: json.loads(p.read_text()) for p in (root / "schema").glob("*.json")}
registry = Registry().with_resources((n, Resource.from_contents(s)) for n, s in schemas.items())
errors = 0
for data_file in sorted(root.glob("*.json")):
    name = f"{data_file.stem}.schema.json"
    data = json.loads(data_file.read_text())
    v = Draft202012Validator(schemas[name], registry=registry, format_checker=Draft202012Validator.FORMAT_CHECKER)
    errs = list(v.iter_errors(data))
    for e in errs:
        print(f"{data_file.name}: {'/'.join(map(str, e.absolute_path))}: {e.message}")
    errors += len(errs)
    print(f"{data_file.name}: {'OK' if not errs else f'{len(errs)} error(s)'}")
sys.exit(1 if errors else 0)
