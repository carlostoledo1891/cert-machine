# Contributing to cert-machine

The fastest contribution is an independent check of a result. A counterexample, a smaller witness or a clearer account of what the proof covers is useful too.

## Reproduce a result

1. Choose a row in [RERUN.md](RERUN.md) or a project with a replay package, such as [Overlap](corpus/overlap/).
2. Record the commit with `git rev-parse HEAD`. Read the statement and its assumptions before running the check.
3. Save the command, exit status and the first point of disagreement, if any. Include your implementation and its inputs if you wrote a separate check.
4. [Report the replay](https://github.com/carlostoledo1891/cert-machine/issues/new?template=rerun.yml). A disagreement is worth reporting even if the cause is still unclear.

To propose a different problem, [submit a claim](https://github.com/carlostoledo1891/cert-machine/issues/new?template=claim.yml) with a precise statement, a public source and a witness or testable prediction.

## Develop an experiment

Use the environment specified by the individual project. The root scripts use [Node.js](.node-version) and [Python](.python-version). Some experiments require additional tools. The small check below uses only the Python standard library.

```sh
python3 tools/verify_strassen.py certs/strassen-certificate.json --sources corpus/sources
```

Keep the question, code and inputs together. Record what would falsify the result. If the work is exploratory, describe it as such. Preserve previous evidence when changing the method. A finite search can rule out the configurations it covered.

Before proposing a checked result, include a command that reproduces it and a control that fails for a known reason. Keep the search separate from the final check. The [rulebook](RULES.md) gives the full criteria for public verdicts.

## Run the relevant checks

| Change | Command |
|---|---|
| An existing experiment | Use its own replay or `make test ONLY=word` with part of a check name. Confirm the intended checks ran. |
| Rule text | Edit [the JSON](rules/rules.json), run `node tools/check-rules.js --write`, then `node tools/check-rules.js`. |
| Navigation or redirect | `node tools/check-links.js` |
| One report | `make page R=interval-recovery` runs that builder. Replace the example with the name after `build-report-`. |
| Intended website update | `make page R=interval-recovery SYNC=1` builds the report, synchronizes the site and runs page checks. Bare `make page` synchronizes and checks without running a named builder. |

Some builders write their own assets directly. Review `git diff` after running one. A global site build is optional for research. For a moved public URL, retain a permanent HTTP 301 from the old path and test the directory and file forms that readers use.

## Prepare a result for release

Write the claim and its limits first. Include the proof or replay ZIP, a checksum and a link to the corresponding source commit. Describe which steps are computational and which require a mathematical argument. Test the replay from a fresh directory.

Keep private data, credentials, machine-specific paths and unpublished material out of patches. Submit only the files the change requires. Identify third-party sources and licenses. [The project license](LICENSE) applies to the project's own work.
