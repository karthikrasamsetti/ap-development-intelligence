"""Explicit admin/operator command to inspect candidate sources, no auto-approval."""
import argparse,json
from .source_registry_v36 import proposed_sources,activate_sources
from .source_monitor import registry
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--activate",nargs="*",default=[],help="Opt-in candidate source keys for THIS process only")
    args=ap.parse_args()
    if args.activate:activate_sources(args.activate)
    print(json.dumps({"active":registry(),"candidate_sources":proposed_sources(),
      "notice":"Source registry activation is process-local; copy vetted entries to source_registry.py for persistence. No records are published."},indent=2))
if __name__=="__main__":main()
