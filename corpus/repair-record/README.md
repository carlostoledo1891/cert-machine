# Selective repair from audit records

Version 1.0 · cert-machine · 7 December 2026

This release contains the complete synthetic study. From the extracted directory, run `python3 -B study.py` with Python 3.9+ and Node.js 18+ on the path. The replay uses the Python standard library and Node's built-in modules. It checks the examples, reconstructs all controlled records, compares both implementations and rescores the saved model choices. A successful replay ends with “two implementations agree for every projected record”. Run without Python's optimization flag, which disables assertions. To check the packaged files first, run `shasum -a 256 -c SHA256SUMS` or `sha256sum -c SHA256SUMS`.

- `PROTOCOL.md` states the design and extension rule frozen before the results. The repository preserves the [protocol freeze](https://github.com/carlostoledo1891/cert-machine/commit/7fd90036) and the [implementation freeze](https://github.com/carlostoledo1891/cert-machine/commit/073c304a).
- `study.py` generates admissible histories forward. `decider.js` reconstructs repairs from the visible record and implements both replay controls. `cases.jsonl` gives one line per case, visibility level and error-location condition. Its visible object is the deciders' entire input. The original target, possible targets and method outputs are for scoring.
- `summary.json` holds per-method counts for each condition. Unsupported includes guesses that happened to match the generating history. Wrong state is a subset of unsupported. Checks count candidate evaluations.
- `agent_batch.py` defines the prospectively fixed menu tasks and scorer. `model-pin.json` identifies the model files. `model-replies.json` holds all synthetic prompts and raw choices. `model-result.json` records accepted events and qualifying episodes. `model-runtime.json` reports collection time. Offline scoring uses the stored replies and needs no model weights.
- `instrument.js` is the public interactive report's display logic. The selector presents evidence and witnesses saved by the study. The web browser does not rerun the model.
- The report and paper are available at https://carlostoledo.co/reports/repair-record.html and https://carlostoledo.co/paper/repair-record.pdf. Repository source and licensing are at https://github.com/carlostoledo1891/cert-machine.
