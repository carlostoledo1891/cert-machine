# The square survives a missing vertex

[Interactive graphs](https://carlostoledo.co/reports/square.html) · [Paper](../../paper/square.pdf) · [Proof and search archives](https://github.com/carlostoledo1891/cert-machine/releases/tag/r310-square-v1)

Can a graph on 40 vertices avoid both a triangle and an independent set of ten? This result rules out one family of candidates. It leaves the full Ramsey question open.

Arrange 35 vertices in a circle. Join two whenever their shorter circular distance is 1, 7, 11 or 16. Remove one vertex and its eight incident edges. The remaining 34 vertices carry **132 specified edges**.

Any graph avoiding both forbidden configurations that contains this pattern has at most 39 vertices. Extra edges inside the pattern are allowed. At 39 vertices, four of the five vertices outside the pattern must form a square.

## Choose the evidence

| Question | Download | Inspect here |
|---|---|---|
| Why does the obstruction hold? | [Proof ZIP](https://github.com/carlostoledo1891/cert-machine/releases/download/r310-square-v1/square-proof.zip) | [Graph data](square-evidence.json) · [Replay log](replay.txt) |
| How often did the pattern occur in the search? | [Search ZIP](https://github.com/carlostoledo1891/cert-machine/releases/download/r310-square-v1/square-search.zip) | [Search counts](square-search.json) |

The search found the pattern in **740,417 of 981,205** graphs from a particular collection. This fraction describes that collection. It does not estimate the prevalence in all graphs.

## Verify a download

Save the chosen ZIP here and run the corresponding command.

```sh
shasum -a 256 -c square-proof.zip.sha256
shasum -a 256 -c square-search.zip.sha256
```

An `OK` confirms the downloaded bytes match the [release manifest](release.json). To check the mathematics, inspect the reduction in the paper and replay the certificates using the instructions in the proof archive. The proof uses SAT certificates for the encoded cases. The translation from graphs to formulas is a separate part of the argument.
