> Copy of ~/Downloads/neuron_to_network_research_program.md (sha256 ac960fa2467c234ad580b1deb8e8d7b16681c4d6c18a2f77ba07b5c67be5bec9, received 2026-12-10), without section 18 (funding) and its sources R23-R28. A plan written outside this repository: its new statements are proposals until checked here.

# From a verified neuron to trainable, verifiable neural networks

## Consolidated research program for Carlos Toledo

**Owner:** Carlos Toledo  
**Project:** cert-machine / neuron–Allen  
**Prepared:** 10 December 2026  
**Starting report:** [Neuron–Allen](https://carlostoledo.co/reports/neuron-allen.html)  
**Status:** Proposed research and execution guide. New network experiments, simulations, and proof extensions below have not been completed.

This document consolidates the conversation and the earlier expansion plan, adds a closer primary-literature review, and develops new mathematical and experimental directions. It is self-contained. The selected topic is neuron mathematics, networks made from the declared neuron units, controlled learning comparisons, correspondence with recorded cells, temporal computation, and research funding. Meta's Universal Brain Model is outside this direction.

The main recommendation is to build a small trainable network from the static dendritic unit, compare it fairly with conventional and existing nonmonotonic units, and independently check selected properties of the trained network. Continue the Allen waveform audit in parallel. Difficulty obtaining recordings need not block the static network experiment.

## Contents

1. Executive decisions and priorities
2. Starting evidence and reproduction repairs
3. What the closest prior work changes
4. Specify the neuron and separate model families
5. Mathematical extensions and initial calculations
6. A minimal trainable architecture
7. The first controlled learning experiment
8. Fairness, metrics, and statistical decisions
9. Additional network experiments
10. Verification after training
11. Allen raw-data and simulator correspondence
12. GLIF theorem and numerical extensions
13. Unequal-input XOR and parameter robustness
14. Temporal neurons and spiking networks
15. Biological heterogeneity and model reduction
16. Reproducibility, artifacts, and reporting
17. Roadmap and decision gates
18. Funding and collaboration
19. Copy-ready execution brief
20. Sources and snapshot identifiers

## 1. Executive decisions and priorities

### The central research question

> Does a network built from a formally specified nonmonotonic dendritic unit offer a useful trade-off between learnability, predictive performance, computational cost, and verifiable behavior?

The existing XOR theorem concerns what one specified unit can represent. A network study asks whether optimization discovers useful functions, whether they generalize, and what remains provable after training. Universal superiority is not the success criterion. A smaller correct circuit, a measured sample-efficiency advantage, an efficient implementation, or a precise limitation can each be valuable.

| Priority | Work | First deliverable |
|---|---|---|
| P0 | Freeze definitions, artifacts, and prior observations. | Baseline manifest and expansion protocol. |
| P1 | Formalize the hard neuron's interval interpretation. | Reference implementation, boundary controls, equivalence theorem. |
| P2 | Build a constructed circuit and a separately trained network. | Parity circuit and randomized-initialization trainability results. |
| P3 | Compare on Boolean tasks and Fashion-MNIST. | Complete results across frozen seeds and baselines. |
| P4 | Check frozen networks and quantify input robustness. | Finite truth-table certificates and local stability bounds. |
| Parallel | Connect a few Allen sweeps to raw NWB data and the native SDK. | A complete waveform-to-output comparison. |
| Later | Add branches, temporal state, heterogeneous dynamics, and larger tasks. | One hypothesis-driven extension at a time. |

The later experiment catalog is a prioritized backlog, not an instruction to execute a large Cartesian product immediately.

### Keep the scientific objects distinct

| Object | What it establishes | What remains separate |
|---|---|---|
| Formal static neuron | Properties of a declared input–output function. | Full behavior of a living cell. |
| Constructed network | A deliberately wired function. | Whether training discovers it. |
| Trained network | An outcome of a specified learning procedure. | Correctness or robustness on every input. |
| Network certificate | A checked property of a frozen model and domain. | Unrestricted correctness or biological fidelity. |
| Allen replay | Execution of identified cell models and inputs. | Agreement with recordings and predictive generalization. |
| Temporal model | Explicit state, dynamics, events, and readout. | Transfer from the static theorem without additional evidence. |

## 2. Starting evidence and reproduction repairs

### 2.1 Reviewed evidence

The review examined the report, Lean and HOL4 statement material, two numerical deciders, stored results, controls, and reproduction scripts. It checked 87 pinned file hashes, reconstructed the retained certificate, and compared saved decider outputs. It did not rebuild every proof or rerun the complete corpus from raw Allen recordings. [R01], [R02], [R03], [R04], [R05], [R08]

During this consolidation, the live report, second certificate, fetcher, and replay driver remained byte-for-byte unchanged from the earlier reviewed snapshot.

The retained experiment covers 1,218 GLIF1 fits and 30,868 long-square sweeps. Its metadata-derived constant-current replay is a declared computation; raw-waveform and native-SDK correspondence remain separate targets.

In that retained computation, exact and floating-point spike counts agree on all 30,868 sweeps; decider A's first-spike indices also agree. This numerical agreement does not establish native-SDK correspondence on raw waveforms. [R03]

| Retained-result decomposition | Human | Mouse |
|---|---:|---:|
| Sweeps | 4,657 | 26,211 |
| Positive recorded counts | 2,263 | 13,224 |
| Exact matches on positive-count sweeps | 38 / 2,263 | 210 / 13,224 |
| Matches under the null-as-zero amendment | 2,430 / 4,657 | 12,935 / 26,211 |
| Zero–zero matches in that amendment | 2,392 | 12,725 |

About 98.4% of amended matches are zero–zero cases. These are descriptive decompositions of already observed outputs, not a preregistered biological-fit judgment. They motivate separate positive-count, silent-trial, timing, and baseline analyses. [R03]

The 583 unavailable amended brackets have nonseparating outcomes: the largest amplitude interpreted as nonspiking is at least the smallest amplitude with recorded spikes. Their cause remains unresolved. They are not simply cases missing one response class.

### 2.2 Repair reproduction before scaling

The fetcher needs a data directory and human/mouse model-list files; the report's argument-free command is incomplete. The acquisition log contains timestamps, while the replay checks the historical log digest. [R06], [R07]

- Publish the complete, tested command and pinned model-list inputs.
- Separate scientific-content identity from each acquisition's provenance log.
- Distinguish checking saved records, recomputing numbers, and rebuilding proofs.
- Preserve the original protocol, results, and amendment as historical records.
- Retain changed source bytes as a new snapshot rather than replacing old evidence.

## 3. What the closest prior work changes

The broad idea of dendritic networks is established. The contribution must be a specific model, result, method, or rigorous comparison.

| Primary work | Relevant distinction | Consequence |
|---|---|---|
| Gidon et al., 2020, and ModelDB 254217 | Biological motivation and a temporal compartmental mechanism. | Preserve credit; the isolated gain rule is not a full-cell simulation. |
| Georgescu et al., ADA/PyNADA, 2023 | Trains a nonmonotonic ReLU(z)·exp(−αz+c) activation, including a leaky version; PyNADA adds separate basal and apical branches. | Include ADA and count extra branch computation. |
| Chavlis and Poirazi, 2025 | Sparse sampling and dendrite-to-soma topology with ordinary leaky-ReLU nodes. The published discussion reports comparability with sparse ANN variants. | Separate activation from sparsity and topology; use the published version. |
| Wu et al., 2026 | Under matched parametric complexity, their tested dendritic and point-neuron networks have comparable learning capacity; local aggregation motivates communication-cost analysis. | Measure memory traffic and implementation cost instead of presuming a capacity advantage. |
| Yoon et al., two-argument soft XOR | Learns a shared inner activation network receiving two arguments. | A later richer-neuron comparator, with all internal computation counted. |
| Neftci, Mostafa and Zenke, 2019 | Surrogate-gradient learning for hard spike decisions. | A training-method foundation, not a guarantee for this particular unit. |
| Li, Sun and Zang, 2026 | Detailed simulations of XOR-like behavior under different temporal input regimes. | Motivate timing experiments with precise input and output definitions. |
| Perez-Nieves et al., 2021 | Fixed and learned heterogeneous time constants in spiking networks. | A later dynamics experiment with homogeneous controls. |

Sources: [R11], [R12], [R13], [R14], [R16], [R18], [R19], [R22], [R29]. The published sparse-network study acknowledges mask-related computation overhead; fewer weights alone do not establish faster inference or lower energy use. [R16]

A defensible research aim is:

> A dendritic network family whose mathematical specification, training approximation, executed inference function, resource trade-offs, and selected post-training certificates remain explicitly connected.

Do not claim “first dendritic ANN,” “first neuron to compute XOR,” or a theorem about the entire human neuron.

### An important correction to the earlier discussion

For a single hard-output neuron with unrestricted affine input, the dendritic rule is exactly an interval gate. A generic hard interval unit is therefore an equivalent representation and conformance control, not a different function class that this neuron can outperform in expressivity.

Differences between equivalent parameterizations can be optimization results. ADA, Gaussian/RBF-style activations, and ordinary threshold units provide genuinely different comparisons.

## 4. Specify the neuron and separate model families

### 4.1 Source-linked static rule

For b,d,g>0, define

$$
D_{b,d}(z)=
\begin{cases}
0,&z\le b,\\
\exp(-(z-b)/d),&z>b,
\end{cases}
\qquad H(z)=\mathbf1\{gD_{b,d}(z)\ge\theta\}.
$$

The nominal parameters are b=39, d=11.7, g=1, θ=1/2. The original equal-input theorem uses z=a(x₁+x₂). A learned affine drive z=W h+c explicitly enlarges that input family. [R04]

### 4.2 Candidate interval-equivalence theorem

For 0<θ<g,

$$
H(z)=1\iff b<z\le u,\qquad u=b+d\log(g/\theta).
$$

The lower endpoint is excluded; the upper is included.

- If θ≥g>0, the unit never fires because the active exponential is strictly less than one.
- If θ≤0 and g>0, it fires everywhere.
- Negative gains or different somatic rules require separate definitions.

At the nominal parameters,

$$
u=39+11.7\log2\approx47.10982201255136.
$$

This derivation is a proposed formalization target, not a newly completed Lean theorem.

### 4.3 Canonical hard neuron

Define

$$
G(t)=\mathbf1\{0<t\le1\}.
$$

Setting t=(z−b)/(u−b) gives H(z)=G(t). With unrestricted affine weights and biases, use

$$
h_i=G(v_i^\top h_{\mathrm{prev}}+c_i).
$$

This avoids redundant trainable biological scales, gains, and thresholds. Keep the explicit map back to the source-linked parameterization.

If those parameters can be absorbed into weights and bias, a learning advantage cannot be attributed to the numerical constants 39 and 11.7. To study calibrated physical parameters, introduce meaningful constraints as a separate model.

### 4.4 Four distinct variants

| Variant | Forward rule | Interpretation |
|---|---|---|
| Hard single branch | Exact interval predicate, binary hidden values. | Main network target; surrogate backward only. |
| Smooth interval | Bounded smooth approximation. | Separate optimization study. |
| Continuous dendritic output | D(z), without a hard hidden soma decision. | Retains analog amplitude; different model. |
| Multiple analog branches | Sum branch amplitudes before the soma threshold. | Adds compartment structure and parameters. |

The interval simplification is not generally valid branch by branch in

$$
\mathbf1\left\{\sum_j g_jD_j(z_j)\ge\theta\right\}.
$$

Replacing analog branches with independent hard decisions changes that computation.

## 5. Mathematical extensions and initial calculations

All new statements here are candidate proof targets. Planning calculations support the derivations; they are not kernel-checking receipts or physiological measurements.

### 5.1 Formal theorem backlog

| ID | Proposed statement |
|---|---|
| F01 | Hard-output interval equivalence, including degenerate thresholds. |
| F02 | Canonical normalization with an explicit output-preserving parameter map. |
| F03 | Correct composition of Boolean interfaces in a feedforward circuit. |
| F04 | Unequal-input XOR and parameter robustness from Section 13. |
| F05 | Input-noise guarantees and upper bounds for single-gate XOR. |
| F06 | Sound first-layer stability certificates. |
| F07 | Correct frozen-network evaluation under declared exact or rounded arithmetic. |
| F08 | Finite-window GLIF firing and count certificates. |

### 5.2 Constructed Boolean circuits

In the canonical biased architecture, rational gate examples are:

| Gate | Affine input to G |
|---|---|
| XOR | x₁+x₂−1/2 |
| AND | x₁+x₂−3/2 |
| OR | (x₁+x₂)/2−1/4 |
| NOT | 1/2−x |

These extensions require explicit biases; NOT also uses a negative weight. The original no-bias, positive-threshold unit is zero-preserving, as are compositions of such units without constants. That original family cannot implement NOT or constant one.

A full binary XOR tree with n input leaves uses n−1 internal units. A balanced tree has maximum depth ceil(log₂ n). Exact Boolean interfaces and the local theorem support a parity proof by induction.

| Input bits | XOR units | Balanced depth |
|---:|---:|---:|
| 4 | 3 | 2 |
| 8 | 7 | 3 |
| 16 | 15 | 4 |

This is a construction and composition target, not a learning result or minimality claim.

### 5.3 Improve the nominal point's input-noise tolerance

Fix b=39,d=11.7,g=1,θ=1/2. Around each Boolean vertex, allow an **unclipped** real perturbation with infinity norm at most r. Equal input weights a give a scalar-drive change of at most 2ar.

- At a=40, a uniform sufficient radius is r<1/80=0.0125.
- At a=43, it becomes r<2/43≈0.0465116.
- The limiting strict-radius ratio is 160/43≈3.72.

A concrete closed-radius target is a=43 and r=9/200=0.045:

| Nominal active inputs | Drive interval | Output |
|---:|---|---:|
| 0 | [−3.87, 3.87] | 0 |
| 1 | [39.13, 46.87] | 1 |
| 2 | [82.13, 89.87] | 0 |

The displayed 0.045 radius is 3.6 times 0.0125; distinguish that from the ratio of limiting strict bounds.

For a formal proof of the upper single-input response, use

$$
e^t\le1+t+\frac{t^2}{2(1-t/3)},\quad 0\le t<3,
$$

following from n!≥2·3^(n−2) for n≥2. At t=787/1170, this bound equals

$$
\frac{12515929}{6371820}<2.
$$

Exact-rational planning calculations using a positive series and remainder bound for log 2 give

$$
47.10982201255012<u<47.10982201255138.
$$

This is mathematical input tolerance for a chosen abstraction. It does not measure biological noise or trained-network performance.

### 5.4 Gate count versus certified robustness

With the added affine bias, G(x₁+x₂−1/2) computes XOR and is uniformly correct on closed, **unclipped** infinity-norm balls of radius r around all four Boolean vertices whenever r<1/4.

Candidate upper-bound theorem: no single affine interval gate can provide the same uniform guarantee for r≥1/4. Orienting the projection so both weights are positive, separation requires

$$
\min(a_1,a_2)>2r(a_1+a_2).
$$

Since min(a₁,a₂)≤(a₁+a₂)/2, r<1/4. Prove why the negative vertices must occupy opposite sides of the band, and handle reflected orientation and endpoint strictness.

Add two restoration units,

$$
q_i(x_i)=G(x_i-1/2),
\qquad y=G(q_1+q_2-1/2).
$$

This three-unit circuit tolerates every r<1/2 under input-only noise and exact internal interfaces. At r≥1/2, neighborhoods of adjacent oppositely labeled Boolean vertices intersect, making the specification impossible for any deterministic classifier.

An n-input restored parity tree uses 2n−1 units: n input-restoration gates and n−1 XOR gates. This creates a compact study of size, depth, and provable robustness.

Ordinary threshold gates can also restore noisy bits. Include those controls. Clipping to [0,1] changes the geometry and requires a separate theorem; do not transfer the unclipped bounds.

### 5.5 First-layer stability

For a first-layer unit

$$
h_i=\mathbf1\{\ell_i<w_i^\top x+c_i\le u_i\},
\quad s_i=w_i^\top x+c_i,\quad \eta_i=r\|w_i\|_1,
$$

sufficient state-preservation conditions are:

- Active: s_i−η_i>ℓ_i and s_i+η_i≤u_i.
- Inactive below: s_i+η_i≤ℓ_i.
- Inactive above: s_i−η_i>u_i.

If every first-layer bit stays fixed, a frozen deterministic feedforward network receiving only those bits and constants has unchanged output. Require no raw-input skip, live batch-statistic update, or stochastic inference.

Handle zero-weight rows separately. This certificate is sufficient, not maximal: failure does not imply a changed final prediction.

For joint input and parameter changes, with |δx_j|≤ε_j, |δw_j|≤η_j, and |δc|≤η_c, use

$$
|\Delta s|
\le\sum_j\left(|w_j|\varepsilon_j+|x_j|\eta_j+
\eta_j\varepsilon_j\right)+\eta_c.
$$

Retain the cross term. The source dendritic map jumps at activation; a global Lipschitz claim derived only from the exponential's derivative would be invalid.

## 6. A minimal trainable architecture

### 6.1 Initial model

Use two hidden layers of canonical hard interval units and a common linear classification readout. Hidden forward outputs must be exactly zero or one; the readout can provide logits for training.

Keep the first architecture static, feedforward, and single-branch. Biases and signed weights are explicit ANN choices and are counted. Use a custom-gradient operation whose forward output is a floating-point tensor containing exact zeros and ones, with the surrogate backward defined separately. A literal Boolean output dtype can interrupt differentiation or the linear readout. Avoid relying on floating arithmetic cancellation in a straight-through expression.

### 6.2 Surrogate training

The hard rule has zero derivative almost everywhere. A candidate backward surrogate is the derivative of

$$
\widetilde G_\tau(t)=\sigma(t/\tau)\sigma((1-t)/\tau),
\quad \tau>0.
$$

The main forward remains G. This is a biased optimization estimator, not the derivative of the hard objective. Record the surrogate, temperature schedule, gradient scaling, optimizer, initialization, and clipping. The method class is established, but its usefulness here must be measured. [R19]

### 6.3 Initialization and diagnostics

Use training data to initialize preactivations so some examples reach each gate boundary. Never use test data for this calibration.

Record active fractions, always-off/on units, distance to both boundaries, gradient and update magnitudes, distinct hidden patterns, and train/validation performance. A margin penalty that pushes every neuron permanently off can yield a stable constant predictor; accuracy must remain visible.

### 6.4 Smooth and converted models

Treat smooth-forward training as a separate model. Report the frozen smooth result, conversion to hard gates, and any allowed post-conversion fine-tuning separately. Measure the conversion gap. A hard-gate theorem does not certify the smooth model.

### 6.5 Equivalent parameterizations

Compare source-linked and canonical hard implementations with matched initial functions:

1. Mapped updates designed to preserve the same function trajectory.
2. Ordinary independently parameterized optimization.

The first is a conformance test; the second studies optimizer geometry. Different results in the second arm do not establish different representational capacity.

## 7. The first controlled learning experiment

### 7.1 Comparator set

| ID | Hidden rule | Purpose |
|---|---|---|
| H-BAND | Exact interval, surrogate backward. | Main model. |
| H-STEP | Ordinary hard threshold with comparable surrogate treatment. | Controls for binary hidden outputs. |
| S-BAND | Smooth interval. | Optimization and conversion control. |
| RELU | ReLU. | Conventional baseline. |
| GELU | GELU, or a preregistered SiLU substitute. | Smooth conventional baseline. |
| ADA | Published nonmonotonic activation. | Close prior-art comparator. |

A Gaussian/RBF-style comparator can be added after the core study. Do not discard an unfavorable baseline after reading results.

### 7.2 Boolean suite

XOR is a unit/optimizer calibration case. The learning suite should include:

- Parity on 4, 8, then 12 bits.
- Majority on an odd number of bits.
- A 4-to-1 multiplexer: two selectors and four data bits.
- A frozen mixture of AND, OR, and XOR subexpressions.

One explicit mixed function is

$$
((x_1\oplus x_2)\land(x_3\lor x_4))
\oplus((x_5\land x_6)\lor(x_7\land x_8)).
$$

Publish the functions and generators. Partition truth-table rows into training, validation, and test before tuning. Check the complete table only after freezing the final network; report held-out rows separately. Very small tables provide little statistical resolution.

Separate constructed circuits, learning with a supplied hierarchy, and learning without the hierarchy. Both comparators must receive the same structural information. A handwired XOR tree versus an uninformed trained MLP is not a fair learning comparison.

### 7.3 Fashion-MNIST

Use the official 60,000 training and 10,000 test examples; take a fixed validation subset from training. [R20]

Proposed defaults:

- Common flattened pixels, scaling, and output readout.
- Two hidden layers; start at width 64.
- No augmentation initially; add it later to every model together.
- Expand to three budgets after measuring pilot cost.

A dense 784→h→h→10 network with biases and no extra activation parameters has

$$
P=h^2+796h+10.
$$

Widths 32, 64, and 128 give 26,506; 55,050; and 118,282 parameters. Count activation and normalization parameters separately. These are practical proposed sizes, not optimality claims.

### 7.4 Development and confirmation

1. Debug unit and training behavior on tiny synthetic cases.
2. Use three development seeds at one model size.
3. Give each model a small equal tuning allowance, such as six configurations.
4. Freeze settings, stopping rules, metrics, and the test analysis.
5. Run five new, prelisted confirmation seeds per model and budget.
6. Increase to ten seeds only under a rule fixed before confirmation outcomes, or label a later study as a new confirmation attempt.

Six models × three budgets × five seeds is 90 final fits per dataset, before search. Estimate cost from a pilot before committing. A smaller complete frozen matrix is preferable to selectively finishing favorable cells.

These seed counts are budget proposals, not a power analysis. Retain inconclusive findings when uncertainty cannot resolve the practical effect.

## 8. Fairness, metrics, and statistical decisions

### 8.1 Two views

**Controlled architecture:** hold wiring, depth, input processing, and readout fixed while changing the unit.

**Resource trade-off:** vary declared model sizes to compare performance across parameter and measured-compute budgets.

Equal neuron count is insufficient for multi-branch units. Count all trainable values and report fixed masks, constants, states, and activation storage. Equal parameters do not imply equal runtime or memory traffic.

### 8.2 Measurements

| Measurement | Rule |
|---|---|
| Test performance | All declared models and seeds; no best-seed headline. |
| Optimization success | Retain nonconvergence and numerical failures. |
| Sample efficiency | Shared fixed training subsets; unchanged validation/test. |
| Parameter efficiency | Actual counts and performance-versus-size curves. |
| Training cost | Search cost separately from the final fit. |
| Inference latency | Same hardware, batch sizes, warm-up, synchronization, and repeated timing. |
| Memory | Parameters, activations, and runtime peak where measurable. |
| Verification | Coverage, time, memory, certificate size, unresolved reasons. |
| Robustness | Domain, norm, magnitude, and empirical versus certified status. |

Sparse masks may execute dense kernels. Measure actual speed. Energy savings require an energy measurement or justified hardware model.

### 8.3 A practical decision rule

Choose one primary claim before confirmation: accuracy at a budget; lower cost within an accuracy noninferiority margin; sample efficiency; or certified coverage at comparable accuracy.

Also name the primary task, resource budget, and comparator. Treat other contrasts as secondary or exploratory, with an appropriate multiplicity policy if making several confirmatory claims.

Set the smallest worthwhile difference for the chosen task before reading final outcomes. Show paired seed differences and uncertainty. Test images are not independent training runs.

Exploratory sweeps on training and validation results can select a hypothesis; use new seeds and a frozen analysis for confirmation. Document the selection process.

Fresh seeds do not remove selection bias caused by earlier use of the same test labels. Keep exploratory decisions on training/validation data. If test outcomes already influenced the hypothesis or settings, use genuinely held-out examples or a new protocol for prospective confirmation, or explicitly describe the new-seed analysis as conditional on the reused test set.

### 8.4 Hard gates and adversarial evaluation

Failure of a gradient attack is not proof of robustness for a discontinuous or zero-gradient model. [R21]

Use suitable surrogate-gradient or gradient-free attacks, multiple restarts, and sound certificates. Report found counterexamples, proved stability, and the unresolved gap. A mathematical image perturbation ball does not establish unchanged human-perceived semantics.

## 9. Additional network experiments

Run these after the first controlled comparison. Each experiment needs one primary question, a bounded matrix, and a reason to proceed.

### N01 — Separate activation shape from wiring

**Question:** Does any advantage come from the nonmonotonic response, the pattern of connectivity, or their interaction?

Cross a small activation selection with dense, random sparse, and branch-structured connectivity. Begin with hard interval, ordinary ReLU, and ADA units. For each sparse pattern, match the actual number of trainable connections. Include a degree-preserving rewiring control where feasible.

Apply the same locality or input-group information to every relevant baseline. A dendritic architecture given informative feature groups should not be compared only with a baseline denied that information.

Report performance, training failures, resource cost, and the activation-by-topology interaction. The closest published topology study makes this an essential attribution experiment. [R16], [R17]

**Proceed when:** the initial benchmark suggests either a reproducible gain or a specific sparsity bottleneck. Do not start with every possible topology.

### N02 — Sample efficiency

**Question:** At the same model and tuning budget, does the unit need fewer labeled examples?

Use fixed, nested subsets of the training split, for example 1%, 5%, 10%, 25%, and 100%, stratified where appropriate. Share the subsets across models and retain the same validation and test data. Freeze the selection rule and use all prescribed seeds.

Plot performance against both training examples and measured training cost. More epochs on a small subset are additional computation, even though the number of unique examples is unchanged.

**Success criterion:** a predeclared practical improvement over a meaningful range, with uncertainty. A single favorable subset is exploratory.

### N03 — Train for certifiable margins

**Question:** Can training increase certified input tolerance without unacceptable loss of predictive performance?

Add a penalty for examples whose hidden preactivations approach the relevant interval boundaries. Measure margins in input space: simply multiplying a score and its thresholds can enlarge a raw numerical gap without improving robustness.

For an affine score and an infinity-norm perturbation, relate a boundary gap to the weight one-norm. Include downstream correctness, the treatment of the excluded lower endpoint, and zero-weight cases.

Compare ordinary training, margin regularization, and a matched margin-oriented threshold/ReLU baseline. Select regularization strength on validation data only.

**Failure controls:** constant predictions, permanently inactive units, and reduced accuracy must remain visible. A network can be stable because it ignores the task.

### N04 — Compile the hard neuron into comparisons

**Question:** What computation is actually required to execute the frozen hard model?

Compare three implementations of the same specified function:

1. The exponential expression followed by the soma decision.
2. The mathematically equivalent interval predicate.
3. A fixed-point or integer implementation where its arithmetic contract is justified.

The mathematical hard-output function does not require an exponential evaluation on every inference. Compile thresholds once, retaining sound enclosures if their values are transcendental.

Do not assume an ordinary floating exponential and a floating interval comparison agree at every boundary. Prove or test the declared implementation relation, and distinguish exact-real equivalence from agreement between rounded programs.

Measure actual batch-one latency, throughput, memory, and compiler/backend behavior. This experiment can produce an engineering contribution even without better classification accuracy.

### N05 — Precision, quantization, and verification cost

**Question:** How much precision is needed for useful accuracy and affordable certificates?

Try a small declared set of weight precisions after measuring the floating baseline. Count accumulator width, scales, biases, and threshold representations. Bound overflow explicitly.

Separate post-training conversion from quantization-aware training: they have different optimization budgets and produce different models. Recompute certificates for the converted model instead of transferring the original certificate by filename.

Plot accuracy and certificate coverage against storage, latency, precision, and checker time. A compact network with cheap, useful certificates may be valuable even if it is not the most accurate model.

### N06 — Depth, input restoration, and internal faults

**Question:** Can added units improve robustness in a measurable, provable way?

Compare the one-unit XOR, the three-unit restoration construction in Section 5, and trained networks at comparable size. Extend to constructed parity trees and selected learned Boolean tasks.

Keep three perturbation models distinct:

- Noise on the original real-valued input.
- Perturbations of weights, biases, or thresholds.
- Faults introduced into hidden binary states.

Exact binary restoration protects later layers from the first kind under its assumptions. It does not automatically protect against the latter two. Include conventional threshold-based restoration; otherwise an ordinary digital-circuit effect could be misattributed to dendritic behavior.

Use small exhaustive fault sets before proposing error-correcting or redundant architectures.

### N07 — Selectivity, occupancy, and redundancy

**Question:** What functions do trained units actually contribute?

On fixed held-out data, record activation frequency, distance to each boundary, class-conditioned responses, and correlated/redundant hidden outputs. Perform predeclared ablations of units and branches.

Relate these diagnostics to accuracy and certificate coverage. Treat the findings as descriptions of the trained artificial model, not measurements of biological selectivity.

If pruning follows the analysis, freeze a pruning rule on development data and evaluate the resulting new model separately.

### N08 — Multiple analog branches before one soma

**Question:** Does summing analog branch responses provide something the single-interval architecture lacks?

Implement the explicitly different family

$$
h_i=\mathbf1\left\{\sum_{j=1}^{B}g_{ij}D_{ij}(W_{ij}x+c_{ij})\ge\theta_i\right\}.
$$

Begin with B=2 or 4. Specify signs and constraints on gains, branch fan-in, parameter sharing, and whether branches overlap.

Use a control with identical matrices and branch/soma topology but ordinary activations, plus an ADA/PyNADA comparison where practical. Count all branch computations. The existing interval compiler and first-layer binary theorem cannot be applied to the analog branches without a new argument.

Use interval bounds on branch sums for a first verification attempt. Record dependency-related overestimation rather than calling every unresolved bound a failure of the model.

### N09 — Context, continual learning, and convolution

These are later hypotheses, not necessary components of the first paper.

- Add context-dependent gating only when a task has an explicit context variable. Give the same context to the controls.
- Test continual learning with a frozen task order and equal replay-memory, update, and parameter budgets. Compare forgetting and new-task performance separately.
- Introduce convolution only after the dense experiment clarifies the activation question. Preserve receptive fields and weight sharing in the controls.

Large vision benchmarks, recurrent networks, and hardware-specific implementations should follow an observed mechanism or a concrete application.

## 10. Verification after training

### 10.1 Freeze the object being checked

A network certificate should identify:

- Parameter bytes, architecture, and model version.
- Input preprocessing, feature order, normalization, and allowed domain.
- Exact endpoint conventions, readout, and tie-breaking.
- Arithmetic semantics and any quantization or clipping.
- The property claimed, checker version, and resource limits.

Distinguish three objects: a mathematical network whose stored floating parameters are interpreted as exact dyadic numbers; the actual rounded framework execution; and a compiled fixed-point network. Certificates for one do not automatically certify the others.

### 10.2 Useful certificate targets

| Target | Initial scope | What it does not establish |
|---|---|---|
| Complete Boolean function | Every row of a small frozen truth table. | Generalization to arbitrary real inputs. |
| Local input stability | A declared perturbation set around a specified input. | Semantic invariance of an image or real-world safety. |
| Parameter stability | A stated box around frozen parameters. | Successful retraining or arbitrary implementation changes. |
| Compiled conformance | Output equality under an explicit arithmetic/domain contract. | Improved task accuracy. |
| Metric correctness | Exact counts from identified predictions and labels. | Adequacy of the dataset or absence of selection bias. |
| Circuit composition | Local contracts compose under declared interfaces. | Correctness with unmodeled analog or temporal state. |

Start with a small finite property and a local input certificate. Do not make whole-network verification a prerequisite for showing training results.

### 10.3 A sound interval checker

For a preactivation enclosure [L,U] and a gate active on (ℓ,u]:

- **Proved active:** L>ℓ and U≤u.
- **Proved inactive below:** U≤ℓ.
- **Proved inactive above:** L>u.
- **Otherwise:** refine, split, use a stronger method, or return unresolved.

If the threshold itself is enclosed, use the worst compatible endpoint for each inequality. A rounded central estimate is not a proof.

For a hard feedforward network without input bypasses, proving every first-layer output fixed is a sufficient local-stability certificate: later deterministic computation receives the same bits. It can be conservative. A hidden bit may change without changing the final class.

Explore later-layer reasoning only when the first certificate's limitations are measured. Do not assume this family is universally easier to verify than ReLU networks.

### 10.4 Independent re-decision

Keep training in a suitable numerical framework. Export a small, documented format that an independently implemented checker can read.

For early Boolean networks, use exact integers or rational arithmetic and exhaustive inputs. For image networks, start with exact parameter interpretation and sound preactivation bounds. Separate checker cost from training cost.

Every positive certificate should survive an unmodified control and fail appropriately on a targeted mutation:

- Change the lower strict inequality to a non-strict one.
- Move a weight or bias across a decision boundary.
- Swap feature indices while leaving a stale preprocessing hash.
- Understate an interval bound.
- Force an otherwise undecided threshold-straddling case and require the primitive one-pass interval rule to return unresolved. A stronger checker may refine the enclosure or establish a claim-specific result, including unchanged final class despite a changed hidden bit.
- Alter output ties or replace a nonconstant classifier by a constant one.
- Change a compiled model while presenting the previous model's certificate.

A checker should reject the relevant invalid claim or stale artifact identity, not simply reject every input or every changed model. A mutation can preserve some properties while invalidating others. Record the corresponding positive cases.

## 11. Allen raw-data and simulator correspondence

This track strengthens the original biological-data audit. It is independent of whether the new artificial network learns Fashion-MNIST well.

### 11.1 Begin with a complete small bridge

Use two development specimens, ideally one human and one mouse, with three diagnostically selected sweeps each: an apparent silent/null case, a near-onset positive response, and a clearly spiking response. If a category is unavailable, record that and use a declared replacement rule.

These are diagnostic selections, not a representative biological sample.

Complete the chain:

> Identified raw NWB arrays → declared extraction and units → native AllenSDK input → independent numerical implementation → certified discrete reference → comparison with the observed response.

Only then expand toward 12 development specimens and a separately frozen 60-specimen validation set, such as 30 human and 30 mouse. These are feasibility targets, not justified sample sizes. Estimate storage, runtime, donor coverage, and uncertainty first.

Do not label already inspected metadata outcomes as unseen. New raw-trace or timing questions can still be prospectively specified, with the earlier exposure disclosed.

If locked raw-trace outcomes motivate changes to extraction, detector settings, exclusions, implementation, or metrics, that cohort becomes observed development/regression material. Preserve the original attempt and use newly locked cases for a renewed prospective-validation claim.

### 11.2 The input contract

Retain the NWB digest, object paths, specimen and donor IDs where available, source format and reader version, current/voltage units and conversion, native sampling interval, chosen stimulation window, pre-stimulus history, and initial state.

Record configuration dt, actual stimulus dt, and the timestep passed to the simulator. AllenSDK documentation explains that the fitting dt and stimulus sampling rate can differ. [R09]

Also record threshold comparison, reset rule, refractory/held-step count, and whether any resampling, filtering, interpolation, or baseline subtraction occurred.

First reproduce the pinned SDK's semantics. If studying a duration-preserving refractory interpretation, add it as a separate arm: translate a held-step count into a duration and explicitly define conversion to the new timestep, including rounding. Do not silently combine the two interpretations.

### 11.3 Three arithmetic comparisons

1. **Exact decimal interpretation:** the current experiment's declared rational reading of strings.
2. **Exact parsed-input interpretation:** the actual SDK floating inputs treated as exact dyadic values.
3. **Rounded execution:** the simulator's actual floating arithmetic and branching.

These separate input conversion from errors accumulated during execution. A single “exact versus float” column is insufficient if the inputs themselves differ.

Use short exact fixtures to resolve indexing and semantics. For long waveforms, develop validated enclosures with outward rounding or another sound error control.

When the firing predicate is V>θ, an enclosure [L,U] certifies no firing if U≤θ and firing if L>θ. A straddling enclosure must be refined, branched soundly, or refused. Do not reset based on an ordinary floating answer used as a tie-breaker.

This certifies a declared discrete model. It does not prove that its recurrence exactly solves the underlying continuous differential equation.

### 11.4 Restore the meaning of null responses

Preserve the original metadata null. Add distinct fields for trace-derived count, event detector/version, detection window, quality-control flags, and adjudication reason.

Validate the detector on clear positive responses and apparent silent cases. A trace-derived label depends on the detector and window; it is not automatically an infallible biological ground truth.

For rheobase/onset brackets, separate:

- Missing one response class.
- Nonseparating positive and nonpositive responses.
- Mixed stimulation windows or durations.
- Unresolved nulls or waveform quality.
- Repeat-to-repeat variation under a comparable protocol.

If repeated trials support probabilistic onset rather than a deterministic threshold, report that behavior rather than forcing an exact threshold bracket.

### 11.5 Metrics that answer the biological question

Report exact-count agreement separately for positive responses and apparent silent responses, with all denominators. Include an always-zero predictor.

Add signed count error, absolute error, spike-occurrence confusion matrices, per-cell distributions, and exclusion/refusal reasons. For event timing, fix the matching window, event-matching algorithm, unmatched-event penalties, and handling of empty spike trains.

Group uncertainty at the appropriate specimen or donor level. Thousands of sweeps from related cells are not thousands of independent biological subjects.

Where repeated identical-waveform trials exist, report response reliability and compare the model with those repeats under a fixed metric. Repeats help characterize biological variability; they do not add independent cells.

The original GLIF study evaluates held-out noisy inputs using a spike-train metric; square-step count equality is a different evaluation. Reproduce the relevant protocol and metric before making a direct comparison to that paper. [R10]

### 11.6 Diagnose discrepancies before changing the model

Classify each discrepancy as acquisition, preprocessing, simulator semantics, numerical decision, metadata response, or model-versus-recording fit.

Do not improve the agreement percentage by changing several of these simultaneously. Preserve a minimal reproducer and change one identified cause at a time.

An input-contract failure blocks the affected correspondence claim. It need not stop the static theorem or independent learning experiment.

## 12. GLIF theorem and numerical extensions

### 12.1 Finite-window firing threshold

For the explicit recurrence

$$
V_{k+1}=qV_k+\frac{\Delta t}{C}I,\qquad
q=1-\frac{\Delta tG}{C}\in(0,1),
$$

with C,G,Δt,θ>0, I≥0, and V₀=0, before any reset,

$$
V_k=\frac{I}{G}(1-q^k).
$$

For N≥1 updates and firing defined by V>θ,

$$
\text{a first spike occurs by update }N
\iff
I>\frac{\theta G}{1-q^N}.
$$

This distinguishes finite-duration onset from the asymptotic threshold θG. State every initialization, strictness, and indexing assumption in the theorem.

### 12.2 Constant-input spike count

Let K be the first threshold-crossing update from the reset state. Suppose each spike resets to exactly zero, then consumes exactly n held updates with no membrane integration, before the same recurrence resumes.

For this declared convention,

$$
\operatorname{count}(N)=
\begin{cases}
0,&K>N\text{ or no finite }K,\\
1+\left\lfloor\frac{N-K}{n+K}\right\rfloor,&K\le N.
\end{cases}
$$

Prove the event schedule and count formula, then prove correspondence with the implementation's actual array indexing. An off-by-one mismatch at a window endpoint or held step is a real mismatch, even if most counts agree.

This is a candidate extension of the existing discrete model, not a completed proof about every GLIF variant. [R05]

### 12.3 Correct threshold bracket semantics

If the deterministic decision is “spike iff I>R,” a nonspiking current L gives L≤R and a spiking current U gives R<U. Together:

$$
R\in[L,U).
$$

Keep any historical (L,U] convention unchanged in its original record and explain the semantic distinction. Do not silently relabel earlier output as a theorem about the new convention.

Different durations, initial states, or stochastic responses need not share one R.

### 12.4 Extend model complexity only when it answers a discrepancy

Consider GLIF variants with reset adaptation, after-spike currents, or threshold dynamics after the GLIF1 bridge is understood. Pin the complete recurrence and event order.

Choose the extension because it addresses an observed limitation, not merely because a larger model exists. Compare added predictive value against parameter, runtime, and verification cost.

### 12.5 Numerical stress suite

Construct synthetic cases near threshold equality, just inside and outside the stimulus window, at refractory boundaries, with long subthreshold histories, and under timestep changes.

Record certificate coverage, refinement count, precision, runtime, memory, and explicit reasons for refusal. Add mutations of signs, units, reset timing, or inequality strictness.

Use exact rational witnesses for short cases and scalable validated methods for long ones. Formalize checker soundness or the first-crossing witness when it removes a named trust dependency. Additional proof kernels should serve a specific assurance purpose.

## 13. Unequal-input XOR and parameter robustness

This extends the static theorem while retaining its explicit abstraction. All results in this section are proposed formalization targets, not completed additions to the public Lean development.

### 13.1 Exact asymmetric condition

Let the two binary inputs contribute amplitudes a₁ and a₂, with a₁,a₂>b>0, d>0, and g>0. Then the hard neuron computes XOR exactly when

$$
g\exp\left(-\frac{a_1+a_2-b}{d}\right)
<\theta
\le
g\exp\left(-\frac{\max(a_1,a_2)-b}{d}\right).
$$

The left side excludes joint activation; the right side includes the weaker single-input response. The zero-input output is inactive because the condition forces θ>0.

Prove the iff statement, not just one sufficient parameter example. The unequal amplitudes expose the limiting pathway.

For nonpositive gain, XOR is impossible under the same zero-baseline soma rule: the zero-input condition requires θ>0, while an active nonpositive response cannot reach it.

### 13.2 A full independent parameter box

Let all entries vary independently in positive closed intervals:

$$
a_i\in[\ell_i,u_i],\quad
b\in[b_L,b_U],\quad d\in[d_L,d_U],\quad
g\in[g_L,g_U],\quad\theta\in[\theta_L,\theta_U].
$$

Require min(ℓ₁,ℓ₂)>b_U. Define

$$
Y_{\mathrm{off}}=
g_U\exp\left(-\frac{\ell_1+\ell_2-b_U}{d_U}\right),
\qquad
Y_{\mathrm{on}}=
g_L\exp\left(-\frac{\max(u_1,u_2)-b_L}{d_L}\right).
$$

The uniform XOR condition is

$$
Y_{\mathrm{off}}<\theta_L,\qquad
\theta_U\le Y_{\mathrm{on}}.
$$

Under these independence and activation assumptions, the extrema occur at feasible corners. Proving monotonicity makes this an all-tuples characterization; random sampling of the box would not.

For a general correlated uncertainty set, enclosing it by an independent box can be conservative. A failed box test need not produce an allowed counterexample.

### 13.3 Preserve source-inspired correlations

If d=bD and b,D vary independently over positive intervals, retain that relationship. For active inputs the same monotonicity gives

$$
Y_{\mathrm{off}}=
g_U\exp\left(-\frac{\ell_1+\ell_2-b_U}{b_UD_U}\right),
\qquad
Y_{\mathrm{on}}=
g_L\exp\left(-\frac{\max(u_1,u_2)-b_L}{b_LD_L}\right).
$$

The relevant corners are still feasible, so these extrema are exact under the stated assumptions. This particular correlation does not automatically cause conservatism.

Other correlations matter differently. Multiplying g and θ by the same positive uncertain factor leaves their ratio and the decision unchanged. Treating them as independent intervals introduces impossible worst cases.

Specify whether a parameter set describes a synthetic stress test, measured uncertainty, a calibration transformation, or manufacturing tolerance. The mathematics does not provide that interpretation by itself.

### 13.4 A concrete rational robustness target

Use the synthetic box

$$
a_1,a_2\in[159/4,161/4],\quad
b\in[77/2,79/2],\quad
d\in[11,25/2],
$$
$$
g\in[9/10,11/10],\qquad
\theta\in[9/20,11/20].
$$

The smallest activation margin is 1/4. For a single active input,

$$
Y_{\mathrm{on}}\ge
\frac9{10}\left(1-\frac7{44}\right)
=\frac{333}{440}>\frac{11}{20},
$$

using exp(−t)≥1−t.

For two active inputs,

$$
Y_{\mathrm{off}}\le
\frac{11}{10}\frac1{1+16/5}
=\frac{11}{42}<\frac9{20},
$$

using exp(t)≥1+t.

The resulting conservative output margins are 91/440 for the single-input cases and 79/420 for joint activation. Both exceed 1/10. Define the additional error precisely by

$$
\widetilde S=gD_{b,d}(z)+e,\qquad |e|\le1/10,
\qquad \widetilde H=\mathbf1\{\widetilde S\ge\theta\}.
$$

Under this model, all four labels are preserved, including the zero-input case. The bound does not directly apply to adding 1/10 to the canonical preactivation or input amplitudes.

This box is an explicit proof target in dimensionless model coordinates. It is not a measured confidence region for a human neuron. It also differs from perturbing each input bit by a real-valued amount, as in Section 5.

### 13.5 Visualize the entire regime

Publish the exact two-amplitude feasibility region and slices through the uncertainty domain, showing certified XOR, certified failure with a witness, and unresolved regions.

Distinguish a sampled heatmap from a certified partition. Provide boundary examples, including equality at the excluded lower threshold and included upper threshold.

## 14. Temporal neurons and spiking networks

### 14.1 Reproduce one source scenario first

Treat ModelDB 254217 and the later Li–Sun–Zang model as distinct targets with pinned code and environments. [R12], [R13]

The later study makes timing a concrete issue: sustained asynchronous trains and a synchronous single volley do not yield interchangeable behavior in its tested setup. Its proposed mechanism is not a new experimental validation of living cells. [R13]

The exponential factor in a mechanism file is not, by itself, a complete somatic voltage equation. Retain the state, event trigger, currents, compartments, and readout that give it meaning.

Before extension, reproduce one identified source scenario and all four logical input conditions. Record any deviation from the source protocol.

### 14.2 Define what a temporal bit and output mean

For each input pathway, define “0” and “1”: absent versus present train, rate, synaptic weights, event count, duration, spatial locations, and correlation with the other pathway.

Save the realized event-time arrays, not only a random seed. Save simulator version, mechanisms, timestep policy, event order, initial states, and source morphology.

Define the output before simulation:

- Any somatic spike in the whole trial.
- At least a specified count within a fixed interval.
- Sustained activity after an explicit transient.
- A rate or voltage feature crossing a declared threshold.

These definitions can disagree. Initial spiking followed by depolarization block is not “no spikes in the whole trial.”

### 14.3 A bounded temporal regime map

After reproduction, vary one or two factors at a time:

- Relative pathway onset.
- Temporal synchrony or event-time jitter.
- Synaptic strength and pathway imbalance.
- Background input.
- A small, fixed set of morphologies.

Plot all four truth-table responses, variability across realized trials, and failure boundaries. A finite morphology sample does not establish morphology independence.

Include timing controls matched on event count and nominal input strength, and a separate rate/total-drive sweep. A synchronous volley and a prolonged Poisson train can differ in stimulus amount and duration as well as synchrony. Include a dCaAP-disabled or otherwise appropriate passive-mechanism control before attributing an effect to that mechanism.

Use shared realized inputs for paired model comparisons when scientifically appropriate. A fixed seed makes a run reproducible; it does not establish a probability guarantee.

### 14.4 Reduced dynamics and proof transfer

A reduced model needs explicit membrane, synaptic, adaptation, and reset states, with compatible units and event order. Do not insert the static gain into GLIF and call the combination source-faithful without validating the coupling.

Use three assurance levels:

1. Reproduced simulation with pinned numerical settings.
2. Validated numerical trajectories or event decisions for a specified dynamical system.
3. A proved relation between that system and an abstract Boolean readout on a declared domain.

An abstract response margin can support the third level if a corresponding uniform model-reduction/readout error is proved smaller than the margin. The maximum error observed on a finite sample is not such a proof.

### 14.5 Delayed XOR as a separate memory task

Delayed XOR asks a stateful model to receive one bit, retain useful information through a delay, receive another bit, and respond at a cue. It is different from simultaneous static XOR and from source simulations of coactive synaptic trains.

Specify presentation durations, intervening inputs, output cue, and accessible information. Compare against LIF/GLIF and a conventional recurrent model with matched state and tuning budgets.

A memoryless model is a diagnostic negative control. A performance advantage over that control alone would not demonstrate a special dendritic benefit.

If flattening the whole time sequence into one static input, describe it as a different task formulation and give the same history to every static comparator.

Evaluate held-out delays and distinguish interpolation within the training range from extrapolation beyond it.

## 15. Biological heterogeneity and model reduction

### 15.1 Do not infer dendritic parameters from unrelated fits

Allen GLIF1 parameters describe a particular point-neuron model. They do not directly supply measured dendritic thresholds b or exponential scales d for the static XOR unit.

Before using empirical heterogeneity, define the parameter mapping and its units. If no such correspondence is supported, call the variation synthetic.

### 15.2 A controlled heterogeneity experiment

After a temporal model is established, compare:

1. A well-tuned homogeneous population.
2. Fixed heterogeneous parameters drawn jointly from an appropriate empirical population.
3. Independent marginal draws that remove empirical correlations.
4. A generic synthetic distribution matched on declared summary statistics.
5. Learned parameters, with all added trainable values counted.

Use comparable cell types, recording conditions, and protocols. Pooling human and mouse fits or incompatible conditions does not isolate a useful biological diversity effect.

Hold neuron count, synaptic wiring/budget, encoder, coupling, and training opportunity fixed across the relevant comparisons. Report operating points and firing activity so an underdriven homogeneous control cannot create an apparent heterogeneity advantage.

The literature gives a reason to test heterogeneous time constants on temporal tasks; it does not imply an advantage for arbitrary variation in a static classifier. [R22]

If empirical diversity beats a homogeneous model but not matched synthetic diversity, the conclusion concerns heterogeneity rather than a uniquely biological distribution.

### 15.3 Fit a compact surrogate to a detailed cell

A useful later experiment is to fit the static or reduced dynamic unit to a pinned compartmental simulator's input–output behavior.

Define the stimulus family, response window, target quantity, fitting split, and held-out regimes. Compare a simple threshold model, the interval/dendritic unit, and a generic equally budgeted surrogate.

Report approximation error, prediction quality, computational cost, and domain limits. If the target is somatic voltage or spike timing, do not equate it with the dimensionless gain without a mapping.

An empirical surrogate may be useful before a formal refinement theorem is feasible. Label these contributions separately.

## 16. Reproducibility, artifacts, and reporting

### 16.1 Proposed artifact package

These names describe a future package; they are not files claimed to have been implemented during this review.

| Artifact | Purpose |
|---|---|
| protocol.md | Questions, prior exposure, primary outcomes, stopping rules, amendments. |
| sources.json | URLs, commits, versions, hashes, licenses, source identities. |
| input_contracts/ | Dataset transforms and waveform/simulator semantics. |
| splits/ | Immutable row, image, specimen, and donor partitions. |
| seeds.json | Development and confirmation seeds with their intended roles. |
| configs/ | Model definitions, tuning budget, optimizers, and precision. |
| trials.jsonl | Every attempted fit, completion/failure, resources, selected checkpoint. |
| predictions/ | Frozen predictions, label IDs, model digest, evaluation version. |
| certificates/ | Property, domain, witnesses, decision, checker, resources. |
| proofs/ | Statements, sources, toolchains, axioms, fresh build/check receipts. |
| controls/ | Invalid mutations and corresponding valid cases. |
| resources.csv | Training, inference, verification, acquisition, and storage observations. |
| amendments.md | Dated changes and whether they require new confirmation data. |

Keep acquisition logs and immutable scientific-content identifiers separate. Record commands that actually ran and their exit status; proposed command templates should be labeled as such.

### 16.2 Typed claim records

A minimal illustrative record can look like:

~~~json
{
  "experiment_id": "N0-hard-band-confirmation",
  "execution_status": "not_run",
  "model_sha256": null,
  "input_contract_sha256": null,
  "claim_kind": "local_input_stability",
  "arithmetic": "exact_dyadic_parameters",
  "domain": null,
  "empirical_metrics": null,
  "certificate_status": "not_attempted",
  "unresolved_reason": null
}
~~~

Use explicit “not run,” “failed,” “excluded,” and “unresolved” states. A missing value is not a zero and not an implicit success.

For the Allen work, use separate records for SDK conformance, arithmetic decisions, trace-label adjudication, and model-versus-recording agreement. A certified numerical count can coexist with poor biological fit.

### 16.3 Independently check the reported metrics

Export predictions and labels with stable identifiers. Recompute accuracy from exact integer counts using a separate implementation. For rational outputs, some errors such as squared error can also be computed exactly; statistics requiring transcendental operations need an appropriate numerical contract if being certified.

Check denominators, exclusions, class weights, and grouping. Retain the entire predefined seed matrix. A small independent metric checker complements the network checker.

### 16.4 Improve the public report

Lead with the question and the exact object studied. Then show:

- Existing checked mathematics and its assumptions.
- What was constructed and what was learned.
- Empirical performance against the closest controls.
- Actual inference and verification cost.
- Which properties are certified and on which domains.
- Model-versus-recording correspondence, with silent and positive responses separated.
- Failures, unresolved cases, and changes to the protocol.

Use a compact performance-versus-cost chart, certificate coverage-versus-radius plot, and a regime diagram for the static/temporal XOR experiments. Include uncertainty and all relevant controls.

Avoid a single green badge spanning proof, numerical execution, biological fit, and learning. Give readers a short reproduction path and a deeper artifact manifest.

## 17. Roadmap and decision gates

### 17.1 Three deliverables that can stand independently

**Deliverable A — Formal neuron and small circuits.** Interval equivalence, canonical parameterization, composition, asymmetric robustness, and the one-unit/restored-XOR robustness comparison. Include checked statements and deliberately invalid controls.

**Deliverable B — Learned network comparison.** A complete small benchmark with closest prior-art controls, explicit training approximations, all seeds, measured costs, and certificates for selected frozen outputs or neighborhoods.

**Deliverable C — Correspondence with neuronal dynamics.** A reproducible Allen waveform bridge and one temporal-model replication, followed by a justified extension.

They support one program but need not become one oversized paper. A negative result in B does not erase a valid theorem in A; a limitation in C does not retroactively validate or invalidate an unrelated learning claim.

### 17.2 Suggested execution sequence

| Stage | Work | Exit evidence |
|---|---|---|
| S0 | Freeze the reviewed baseline and repair reproduction instructions. | Tested commands, source manifest, separated check types. |
| S1 | Implement exact hard forward and reference interval evaluation. | Boundary cases and equivalent-parameterization agreement. |
| S2 | Formalize F01/F02; construct XOR/parity circuits. | Fresh proof receipts or explicitly remaining proof obligations. |
| S3 | Pilot H-BAND, H-STEP, and ReLU on small tasks. | Trainability diagnostics, failures, measured cost. |
| S4 | Add ADA and the remaining controls; freeze the experiment. | Complete protocol, split/seed files, primary effect criterion. |
| S5 | Run the bounded confirmation matrix. | All attempts retained, independent metrics, uncertainty. |
| S6 | Certify finite behavior and local stability. | Coverage/cost results, mutations, unresolved reasons. |
| Parallel A0 | Complete two specimens × three sweeps through NWB/SDK/reference. | Interpretable input and numerical contracts. |
| Later | Select one of topology, precision, temporal state, or heterogeneity. | A specific hypothesis motivated by the first results. |

Treat these as effort-bounded milestones, not promised calendar durations. Use pilot timings to estimate the actual schedule and budget.

### 17.3 First working week

If working capacity permits, aim for:

1. A frozen baseline and written experiment contract.
2. The canonical hard unit, independent evaluator, and endpoint controls.
3. A handwired XOR/parity demonstration clearly labeled as constructed.
4. A small learning smoke test with the three initial controls.
5. One complete raw-data extraction and SDK comparison in the parallel track.

The week succeeds if the semantics and next experiment become concrete. It does not require a favorable accuracy result.

### 17.4 Decisions supported by different outcomes

| Observed outcome | Appropriate next step |
|---|---|
| Strong Boolean construction, weak learning | Study optimization or publish a limited representation/verification result. |
| Smooth model trains; hard model fails | Analyze surrogate and conversion gaps; do not transfer the hard theorem to smooth inference. |
| Gain disappears against ADA | Report that the broad nonmonotonic activation explains the result; investigate any remaining verification advantage. |
| Gain disappears against sparse controls | Attribute the benefit to connectivity and test it directly. |
| Accuracy is similar, inference is faster | Develop the implementation result with conformance evidence. |
| Accuracy is similar, certificates are cheaper | Study the useful accuracy–verification trade-off. |
| Stability is high because predictions are constant | Reject the apparent robustness advantage as unhelpful for the task. |
| Raw-data correspondence is unresolved | Repair that track while continuing independent static work. |
| All primary comparisons are inconclusive | Improve precision or report uncertainty; do not expand tuning until one seed wins. |
| No practical advantage under fair controls | Publish the limitation and reusable benchmark if the study is sound. |

### 17.5 What I would postpone

Do not begin with a large spiking network, full cortical simulation, a new accelerator, or all 1,218 Allen cells. Also postpone application claims that require clinical or real-world validation.

The next useful step is small enough to diagnose: a precise neuron, a network that really learns, strong comparisons, and a property that can be independently checked.

## 18. Funding and collaboration

(Removed from this copy: the funding section stays outside the repository.)

## 19. Copy-ready execution brief

The following is intended for the next implementation session.

~~~text
PROJECT
Continue Carlos Toledo's neuron–Allen research toward trainable networks
made from the specified dendritic unit. Use this document as the research
plan. Exclude Meta UBM and unrelated foundation-model work.

START
Inspect the current repository, applicable repository instructions, and
the live artifact state. Do not assume the snapshot in this plan is still
current. Preserve historical protocols, results, and certificates.

FIRST OBJECTIVE
Implement an exact hard forward neuron G(t) = 1 iff 0 < t <= 1.
Specify the map from the source-linked exponential neuron. Keep affine
biases and signed weights explicit as architecture extensions.
Provide an independent reference evaluator and endpoint controls.

FORMAL WORK
Treat new statements in this document as conjectured/formalization
targets until actually checked. Start with interval equivalence and
composition. Preserve strict/non-strict boundary semantics.
Distinguish a proof source, a successful build, and an independent check.

LEARNING
Separate constructed circuits from randomized-initialization learning.
Start small with hard interval, hard threshold, and ReLU controls.
Then add smooth interval, ADA, and the declared smooth conventional
baseline. Use a hard forward and an explicitly identified surrogate
backward for the main model.

EXPERIMENT CONTRACT
Freeze datasets/functions, preprocessing, splits, seeds, parameter and
tuning budgets, primary metric, practical effect, and failure treatment
before confirmation. Measure pilot cost before expanding the matrix.
Retain every attempt. Use no test-data-driven tuning.

VERIFICATION
Freeze model bytes and arithmetic semantics. Start with small truth
tables and first-layer local-stability bounds. Return unresolved when
the checker cannot prove the property. Include valid and invalid controls.
Verify actual inference separately from exact-real mathematics.

ALLEN PARALLEL TRACK
Repair the public reproduction commands and acquisition-log identity.
Start with two specimens and three diagnostic sweeps per specimen.
Pin NWB extraction, units, initial state, timebase, event/reset semantics,
and the SDK. Separate input conversion, rounded execution, trace-label
adjudication, and biological fit.

EXPANSION
Choose one next experiment from measured findings. Do not launch every
topology, temporal model, dataset, and precision simultaneously.
Keep useful negative findings and publishable limitations.

REPORT
State what changed, what actually ran, what passed/failed/remains
unresolved, and the next concrete decision. Include real commands and
resource observations, not invented results or assumed budgets.
Do not claim network training, biological fidelity, a new proof, or
performance gains before the corresponding evidence exists.
~~~

## 20. Sources and snapshot identifiers

### 20.1 Source index

Primary sources were used for the technical review. Repository branches and documentation can change; pin commits, package versions, and source hashes before executing a new experiment. Funding status is date-sensitive.

- **[R01]** — Carlos Toledo, current neuron–Allen report.
- **[R02]** — Retained neuron–Allen second certificate.
- **[R03]** — Retained A-decider results used for the descriptive count decomposition.
- **[R04]** — Static XOR Lean source.
- **[R05]** — Discrete GLIF Lean source.
- **[R06]** — Allen acquisition script.
- **[R07]** — Full replay driver.
- **[R08]** — Original preregistration. Related [instrument sources](https://github.com/carlostoledo1891/cert-machine/tree/main/instruments/neuron-allen), [HOL4 development](https://github.com/carlostoledo1891/cert-machine/tree/main/instruments/neuron-allen/hol4), and [corpus](https://github.com/carlostoledo1891/cert-machine/tree/main/corpus/neuron-allen).
- **[R09]** — AllenSDK GLIF documentation; includes fitting-versus-stimulus timestep guidance.
- **[R10]** — Teeter et al., 2018, “Generalized leaky integrate-and-fire models classify multiple neuron types.”
- **[R11]** — Gidon et al., 2020, “Dendritic action potentials and computation in human layer 2/3 cortical neurons.”
- **[R12]** — ModelDB 254217. Relevant mechanism [dCaAP.mod](https://github.com/ModelDBRepository/254217/blob/master/_mod/dCaAP.mod) and [XOR simulation](https://github.com/ModelDBRepository/254217/blob/master/Fig3andS9/xor.hoc).
- **[R13]** — Li, Sun and Zang, 2026, “Neuronal XOR computation requires temporally activated synaptic information,” with [author code](https://github.com/yhl5/Neuronal-XOR-computation-requires-temporally-activated-synaptic-information).
- **[R14]** — Georgescu et al., ADA/PyNADA author manuscript v5; [published article](https://doi.org/10.1007/s10489-023-04921-w).
- **[R15]** — Author ADA/PyNADA implementation. Porting or dependency modernization requires conformance checks.
- **[R16]** — Chavlis and Poirazi, published 2025 article on dendritic artificial neural networks. Use the final published comparisons, not stronger claims from earlier drafts.
- **[R17]** — Author implementation of the dendritic ANN topology.
- **[R18]** — “Two-argument activation functions learn soft XOR operations like cortical neurons,” inspected author manuscript v2; [published version](https://pmc.ncbi.nlm.nih.gov/articles/PMC9634945/).
- **[R19]** — Neftci, Mostafa and Zenke, 2019, surrogate-gradient learning tutorial.
- **[R20]** — Official Fashion-MNIST dataset and baseline repository.
- **[R21]** — Athalye, Carlini and Wagner, 2018, “Obfuscated Gradients Give a False Sense of Security.”
- **[R22]** — Perez-Nieves et al., 2021, “Neural heterogeneity promotes robust learning”; [author code](https://github.com/npvoid/neural_heterogeneity).
- **[R29]** — Wu et al., 2026, “Dendritic nonlinearities mitigate communication costs”; [author code](https://github.com/motifMachine/Dendrite_communication/).

[R01]: https://carlostoledo.co/reports/neuron-allen.html
[R02]: https://github.com/carlostoledo1891/cert-machine/blob/main/certs/neuron-allen-2.json
[R03]: https://github.com/carlostoledo1891/cert-machine/blob/main/corpus/neuron-allen/RESULTS-A.jsonl
[R04]: https://github.com/carlostoledo1891/cert-machine/blob/main/instruments/neuron-allen/lean/Neuron/Xor.lean
[R05]: https://github.com/carlostoledo1891/cert-machine/blob/main/instruments/neuron-allen/lean/Neuron/Discrete.lean
[R06]: https://github.com/carlostoledo1891/cert-machine/blob/main/instruments/neuron-allen/fetch_allen.py
[R07]: https://github.com/carlostoledo1891/cert-machine/blob/main/instruments/neuron-allen/replay_ab.py
[R08]: https://github.com/carlostoledo1891/cert-machine/blob/main/corpus/neuron-allen/PREREG.md
[R09]: https://allensdk.readthedocs.io/en/stable/glif_models.html
[R10]: https://www.nature.com/articles/s41467-017-02717-4
[R11]: https://www.science.org/doi/10.1126/science.aax6239
[R12]: https://modeldb.science/254217
[R13]: https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1014971
[R14]: https://arxiv.org/html/2003.03229v5
[R15]: https://github.com/raduionescu/pynada
[R16]: https://pmc.ncbi.nlm.nih.gov/articles/PMC11754790/
[R17]: https://github.com/Poirazi-Lab/dendritic_anns
[R18]: https://arxiv.org/html/2110.06871v2
[R19]: https://arxiv.org/abs/1901.09948
[R20]: https://github.com/zalandoresearch/fashion-mnist
[R21]: https://proceedings.mlr.press/v80/athalye18a.html
[R22]: https://www.nature.com/articles/s41467-021-26022-3
[R29]: https://pmc.ncbi.nlm.nih.gov/articles/PMC13280677/

### 20.2 Reviewed snapshot hashes

These identify the reviewed bytes, not the future state of a mutable URL.

| Artifact | SHA-256 |
|---|---|
| Report HTML | c90fc508a66049b38c9701d48ba38774b09e758b6dd2d14f98f8c77197571616 |
| Second certificate | 3f77bf0b707e7de87314de716689fa931fecf53843c4b8a2948649920ee4067a |
| Xor.lean | dcaa980363981ce2b38bf25efac478cee7875d595aea29e274c6a83dd87a057d |
| Discrete.lean | e559e6c43895353c3b211de81e6a479bbb100071e624f3ad2ad7ea925ae58f31 |
| Original preregistration | e39918038e4252304c26258c5232488f37df33d15ad8a22032941651c4d8358f |
| RESULTS-A.jsonl | d10e7b07bc952deb59a572c86f7904649d6ea4e7d9117bfed588cc0714ba7fea |
| Acquisition script | 1b8c5dd709309f8fb6818880a9d0f2d8829fed9097cff56198e844cc84ab29ce |
| Replay driver | 92dff5b865efc632f818e441326653ede1f07227c8e2d198023bc5d8d08001b3 |

### 20.3 Status of this deliverable

This document is a researched plan with initial mathematical derivations and exact-rational planning calculations. The review checked retained artifacts and source material as described in Section 2.

It does not claim that new neural networks have been trained, raw Allen sweeps have been replayed, temporal experiments have been completed, new Lean theorems have been kernel-checked, or funding applications have been submitted.

