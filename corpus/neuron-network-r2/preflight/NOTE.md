# Preflight note

Outcome-blind preflight of 2026-12-11 (no network trained on any task of round 2 or of the circuits experiment).
`out.txt` was produced before one line of `train_step_bench.py` was changed: the absolute path to round 1's confirm
folder was replaced by `os.path.expanduser('~/Projects/cert-machine/corpus/neuron-network/confirm')`, so that no home
path is committed. No other line differs.
