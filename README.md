# cert-machine

**An experimental mathematics lab for generating candidates, finding patterns and proving what survives.**

[Research](https://carlostoledo.co/reports/) · [Replay a result](RERUN.md) · [Contribute](CONTRIBUTING.md) · [Cite](CITATION.cff)

How many questions does it take to learn a hidden rule? It depends on **when you get to see the answers**.

Imagine a box with 64 switches and one light. You choose the switches, and the box answers with a single bit. Its rule is the XOR of at most four products of switches. If you must plan every test in advance, the worst case takes **43,745** questions. With one round of follow-ups, **2,143** suffice. No deterministic strategy can guarantee fewer, even with more rounds.

[Try the switches](https://carlostoledo.co/reports/overlap.html) · [Read the proof](paper/overlap.pdf) · [Download the replay ZIP](https://carlostoledo.co/reports/overlap-replay.zip) · [Inspect the evidence](corpus/overlap/)

That result counts exact, noiseless answers. It says nothing about the time it takes to compute the next question.

<a id="start-here"></a>
<a id="what-the-machine-holds"></a>

## Three ways to use the lab

| Question | What the work establishes | Start here |
|---|---|---|
| Can the next question depend on the first answers? | For four-term Boolean polynomials, two batches achieve the optimal worst-case query count. | [Overlap](corpus/overlap/) |
| Why do so many promising graphs fail to grow? | A 132-edge pattern rules out a whole family of candidates for a 40-vertex Ramsey graph. Other families remain open. | [Square](corpus/r310-square/) · [Proof and search ZIPs](https://github.com/carlostoledo1891/cert-machine/releases/tag/r310-square-v1) |
| Can a published decimal be ruled out with integer arithmetic? | A finite product over primes already exceeds the claimed interval in an Erdős problem. | [Certificate](certs/erdos852-certificate.json) · [Verifier](tools/verify_erdos852.py) |

<a id="check-a-result-yourself-in-ten-seconds"></a>

## Run a check

From the repository root, use Python 3.9 or later. This example uses the standard library and the source files in the checkout.

```sh
python3 tools/verify_erdos852.py certs/erdos852-certificate.json --sources corpus/sources
```

Look for `REFUTED` and `0 failures`. The first refers to the published claim. The second means the verifier reproduced the refutation and detected the deliberately corrupted inputs. [See more one-command checks](RERUN.md).

<a id="the-problem"></a>
<a id="the-loop"></a>
<a id="what-a-certificate-is"></a>
<a id="what-the-machine-can-decide--and-what-it-cannot"></a>
<a id="red-controls"></a>
<a id="the-frozen-envelope"></a>
<a id="provenance"></a>
<a id="the-trust-base-honestly"></a>
<a id="what-this-is-not"></a>

## From a search to a result

1. **Generate.** Enumerate structures, sample candidates or ask a model to propose them. Scores and floating-point estimates help decide where to spend time.
2. **Test.** Look for a witness, a counterexample or an exact bound. Keep the inputs and the limits of the search with the result.
3. **Check independently.** Use a separate implementation, exact arithmetic or a proof kernel. Try a deliberately wrong input to demonstrate that the check can fail.
4. **Share.** Give readers the statement, its limits, a replay ZIP and a link to the matching source revision. A web page is optional.

Independent exact certification of machine-generated mathematics is the checking part of the lab. A claim can be **certified**, **refuted** by contradictory evidence, or **refused** when the method or inputs cannot decide it. A failed search alone leaves the question open.

[Method paper](https://carlostoledo.co/paper/cert-machine-method.pdf) · [Claims register](https://carlostoledo.co/reports/claims.html) · [Verification rules](RULES.md)

<a id="build"></a>

## Work with the code

| Task | Entry point |
|---|---|
| Run the generator and update the local ledger | `make engine` |
| Explore existing experiments | [experiments/](experiments/) · [instruments/](instruments/) |
| Inspect the records and inputs | [certs/](certs/) · [corpus/](corpus/) |
| Build one existing report | `make page R=interval-recovery` |
| Run selected checks or prepare a release | [Contributor guide](CONTRIBUTING.md) |

<a id="what-has-come-back-from-outside"></a>
<a id="for-evaluation-teams-tasks-graded-by-an-exact-verifier"></a>
<a id="verified-reward-running"></a>
<a id="defects-found-and-fixed"></a>

## Reproduce or challenge a result

[Report an independent replay](https://github.com/carlostoledo1891/cert-machine/issues/new?template=rerun.yml) · [Submit a claim](https://github.com/carlostoledo1891/cert-machine/issues/new?template=claim.yml) · [External replays](corpus/external-reruns.json)

The [earlier technical guide](https://github.com/carlostoledo1891/cert-machine/blob/dd15fb87204241711c41f0bf444c39f967eb5e78/README.md) preserves the evaluation tasks, implementation details, outside checks and corrections as recorded at that revision.

## License

Carlos Toledo · [MIT](LICENSE) · [Zenodo archive](https://doi.org/10.5281/zenodo.22225860)

Third-party material in [corpus/sources/](corpus/sources/) retains its original rights. Check the license supplied with each dataset before redistributing it.
