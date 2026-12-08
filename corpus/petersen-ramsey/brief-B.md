# Brief: decider B for the Petersen-graph lane

You are writing one program, `decide_b.mjs`, in this folder. It decides a finite claim about a graph exactly. A
second program was written by someone else from the same documents. You will not see it, and you must not look for
it. The two programs are compared field by field afterwards. Your program is useful only if it is written from the
documents below alone.

## What you may read

Only the files in this folder:

- `preregistration.json`: the sealed pre-registration. It defines the graphs S and Sbar, the Petersen graph P and
  its labelling, what an embedding is, the four items T1 to T4, the five red controls, and the exact output format
  (`outputFormat`).
- `paper.pdf`, and `paper.txt` (its text, extracted with pdftotext): the paper whose claim is checked.

Do not open any other file on this machine, do not search the disk, and do not use the network. If something in the
documents is ambiguous, follow the pre-registration's `statement` and `outputFormat`, and say what you decided in
your final message.

## What the program must do

- Run as `node decide_b.mjs` with no arguments, with Node.js and its standard library only (no npm packages;
  `node:crypto` for the sha256).
- Print exactly one JSON object on stdout, in the format of `outputFormat`, with `"decider": "B"`. Nothing else on
  stdout. Diagnostics, if any, go to stderr.
- Build S from the paper's definition, and Sbar from S, in your own code.
- Count embeddings exactly: every injective map from P's 10 vertices into the graph that sends each of P's 15 edges
  to an edge. Count all of them. Do not divide by symmetries, do not fix a vertex "without loss of generality", and do
  not stop at the first one found. The counts for the controls are stated in the pre-registration; your program must
  compute them, not print them.
- When a count is not zero, print the first embedding your search finds as the witness, and check it edge by edge
  before printing `witnessChecked: true`.
- Decide whether S is self-complementary by a search of your own, and check any permutation you print on all 210
  pairs of vertices before printing `permutationChecked: true`. Report the number of nodes your search visited.
- Build the four control graphs as the pre-registration states them, and print their counts.
- Finish well inside 600 seconds on a laptop.
- Use integers for every count. Print `seconds` (your running time) and `node` (`process.version`).

Design the search yourself. Clarity matters more than speed, as long as it finishes in time.

## What to return

Your final message is JSON only, with these keys:

- `file`: the path of `decide_b.mjs`;
- `search`: one paragraph on how your embedding search and your isomorphism search work, and why each is exhaustive;
- `ran`: what `node decide_b.mjs` took, in seconds, on your last run, and whether its output parsed as JSON;
- `decisions`: any place where the documents were ambiguous and what you chose;
- `readOnly`: confirm that you read only the three files of this folder.
