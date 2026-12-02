SHELL := /bin/bash
PY    ?= python3
NODE  ?= node

.PHONY: help engine control test drift lift clean reports site page papers playground materialize erdos1-venv zetahankel-venv blind-spot-venv hseva-venv hseva-scipy ww3-points ww3-grid atlas warrant-mpl-venv

help:
	@echo "cert-machine — the conjecture engine"
	@echo ""
	@echo "  make engine   generate, screen, certify; writes ledger.json"
	@echo "  make control  rebuild index.html from the ledger (runs the batteries)"
	@echo "  make test     every battery: instruments, engine, funnel"
	@echo "  make site     assemble the public site bundle (site/)"
	@echo "  make page R=x rebuild one page (tools/build-report-x.js), sync, run the page gates — no batteries"
	@echo "  make drift    re-hash the lift against the source lab"
	@echo ""
	@echo "  LIMIT=800000 CERT_CAP=600 make engine   to run wider"

engine:
	@# CERT_CAP defaults to 1600: below that, a default run silently regresses
	@# the chowla R6 exhaustion (all 1,579 screen survivors certified — terminal)
	@CERT_CAP=$${CERT_CAP:-1600} $(NODE) tools/run-engine.js $${LIMIT:-400000}
	@$(NODE) tools/export-keller-certificate.js
	@$(NODE) tools/export-strassen-certificate.js
	@$(NODE) tools/export-erdos852-certificate.js

control:
	@$(NODE) tools/build-control.js

site: playground control
	@$(NODE) tools/build-site.js
	@$(NODE) apps/skyaudit/build.js
	@# Contraprova, Decidível and Abatimento are NOT rebuilt here: submitted to Petrobras, they stay exactly as submitted
	@# (operator, 2026-10-28); a rebuild would re-bake the shared nav and template into them (the Grammar link, 2026-10-29).
	@# Their built bytes in site/ are kept as they are; run their build.js by hand only on the operator's word.
	@$(NODE) apps/janela/build.js
	@$(NODE) apps/swell/build.js
	@$(NODE) apps/eleicoes2026/build.js
	@$(NODE) apps/eth/build.js
	@$(NODE) apps/extremos/build.js
	@$(NODE) apps/cv/build.js
	@$(NODE) apps/z-in-q/build.js
	@$(NODE) apps/atalaia/build.js

playground:
	@$(NODE) playground/build.js

# the edit loop (2026-10-17): the named builders, the sync, then the page gates on the synced bytes; no battery runs.
# R="curveseeds pu" · R=playground · R=apps/janela · empty R syncs only · MEASURE=0 skips the ruler. tools/make-page.js says why.
page:
	@R="$(R)" MEASURE="$(MEASURE)" $(NODE) tools/make-page.js

# instruments/erdos1 needs python-flint (FLINT: exact determinants, rational solves, integer nullspace),
# which lives in its own venv; the battery builds it on first run, and this target does it explicitly.
# the Inspect binding of blind-spot (environments/blind_spot/inspect) needs inspect_ai and the Anthropic SDK;
# the grader itself stays stdlib. The battery builds this on first run; this target does it explicitly.
blind-spot-venv:
	@/opt/homebrew/bin/python3.12 -m venv environments/blind_spot/.venv && environments/blind_spot/.venv/bin/pip install -q inspect_ai anthropic pytest && echo "environments/blind_spot/.venv ready"

erdos1-venv:
	@/opt/homebrew/bin/python3.12 -m venv instruments/erdos1/.venv && instruments/erdos1/.venv/bin/pip install -q python-flint==0.9.0 && echo "instruments/erdos1/.venv ready"

# instruments/zetahankel needs python-flint (exact Q[X] determinants, arb balls) and mpmath (test2's quadrature)
zetahankel-venv:
	@/opt/homebrew/bin/python3.12 -m venv instruments/zetahankel/.venv && instruments/zetahankel/.venv/bin/pip install -q python-flint==0.9.0 mpmath==1.4.1 && echo "instruments/zetahankel/.venv ready"

# instruments/hseva/.venv (pinned in instruments/hseva/requirements.txt) runs two tools, neither on a certification
# path: the hindcast extraction (h5py reads the HDF5 chunk index over HTTP ranges) and the scipy recorder (the
# claimant whose printed numbers the ledger decides). The certificates themselves are Node, stdlib only.
hseva-venv:
	@/opt/homebrew/bin/python3.12 -m venv instruments/hseva/.venv && instruments/hseva/.venv/bin/pip install -q -r instruments/hseva/requirements.txt && echo "instruments/hseva/.venv ready"

# kits/warrant-mpl (WARRANT's print register for matplotlib, approved 2026-10-29: design/WARRANT.md v2.3) needs matplotlib and
# numpy, pinned in its requirements.txt; its test is kits/warrant-mpl/.venv/bin/python kits/warrant-mpl/tests/test_kit.py
warrant-mpl-venv:
	@/opt/homebrew/bin/python3.12 -m venv kits/warrant-mpl/.venv && kits/warrant-mpl/.venv/bin/pip install -q -r kits/warrant-mpl/requirements.txt && echo "kits/warrant-mpl/.venv ready"

hseva-scipy:
	@instruments/hseva/.venv/bin/python tools/run-hseva-scipy.py

# ~18 GB read by byte range (about an hour and a half); resumable; then --finalize writes the pins
ww3-points:
	@instruments/hseva/.venv/bin/python tools/fetch-ww3-points.py && instruments/hseva/.venv/bin/python tools/fetch-ww3-points.py --finalize

# the return-level atlas: the hindcast's daily maxima on a lattice (~18 GB read by byte range, ~80 min; the cache is not committed),
# the cells cut from it into corpus/ww3-grid, then every cell certified into certs/hseva-atlas.json (run under caffeinate -i)
ww3-grid:
	@instruments/hseva/.venv/bin/python tools/fetch-ww3-grid.py && instruments/hseva/.venv/bin/python tools/build-ww3-atlas-corpus.py

atlas:
	@$(NODE) tools/run-hseva-atlas.js

# ~/Documents is iCloud Drive and "Optimize Mac Storage" evicts files: the entry
# stays, stat reports the size, git sees nothing, and a READ RETURNS EMPTY.
# Reading through every tracked file pulls it back. check-wiring refuses a
# tree where any file reads short, and names this target.
materialize:
	@git ls-files -z | xargs -0 -n 40 cat > /dev/null 2>/dev/null
	@git ls-files -o --ignored --exclude-standard -z | grep -z -v node_modules | xargs -0 -n 40 cat > /dev/null 2>/dev/null; echo "materialized: every tracked AND ignored file read through (the skyaudit day corpora are ignored, 2 GB, and a battery reads them)"

test:
	@rm -f .test-failed
	@printf "%-30s " "engine + families"; $(NODE) tools/test-engine.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "funnel machine"; $(NODE) machine/funnel/selftest/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "detach"; $(NODE) machine/detach/selftest.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@for t in test-eqcert test-interval test-transcendental test-transcendental-enclosure test-quadrature; do \
	  printf "%-30s " "interval/$$t"; $(NODE) instruments/interval/tests/$$t.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; done
	@printf "%-30s " "trigmin certifier"; $(NODE) instruments/trigmin/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "forecast instrument"; $(NODE) instruments/forecast/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "kissing ledger"; $(NODE) instruments/kissing/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "delta3 (the 12-block theorem)"; $(NODE) instruments/delta3/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "delta3 (P strictly definite)"; $(NODE) instruments/delta3/strict.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "delta4 (the k = 4 scout)"; $(NODE) instruments/delta4/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "easota (the SOTA table)"; $(NODE) instruments/easota/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ecbench (contour benchmark)"; $(NODE) instruments/ecbench/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "stereo (rig error budget)"; $(NODE) instruments/stereo/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "breaking (Black Sea waves)"; $(NODE) instruments/breaking/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "hseva (certified return levels)"; $(NODE) instruments/hseva/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "printed fits (one decision)"; $(NODE) playground/return-level-check/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "design-height handle"; $(NODE) playground/return-level-check/drive.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "grammar ε handle"; $(NODE) tools/drive-grammar-eps.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "sumdiff (registry asterisks)"; $(NODE) instruments/sumdiff/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "lemniscate (erdős 1038 inf)"; $(NODE) instruments/lemniscate/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "covering (the shared module)"; $(NODE) instruments/covering/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ember band (P3a audit)"; $(NODE) instruments/emberband/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "fueleu penalty"; $(NODE) instruments/fueleu/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "oracle claim library"; python3 oracle/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "wiring (graph as submission)"; cd instruments/wiring && python3 -m pytest tests/test_wiring.py -q >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "lattice-claims forgeries"; cd instruments/wiring && python3 -m pytest tests/test_forgeries.py -q >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "lattice-claims (pins+gate+regrade)"; $(PY) instruments/wiring/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "blind-spot (chip mutants)"; $(PY) environments/blind_spot/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "blind-spot inspect (one scorer)"; $(PY) environments/blind_spot/inspect/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "gsm8k (the answer key)"; $(PY) instruments/gsm8k/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mathbench (v0 families)"; $(PY) instruments/mathbench/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "kissing wave (Q(sqrt2,sqrt3))"; $(PY) instruments/kissing/wave/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "kissing gram form"; $(PY) instruments/kissing/wave/gram_battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "interval kernel vs Arb"; $(NODE) tools/audit-kernel-arb.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "site links and redirects"; $(NODE) tools/check-links.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "interval kernel vs ITF1788"; $(NODE) tools/audit-kernel-itf1788.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cert-machine vs dReal"; $(NODE) tools/dreal-compare.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "method evaluated (planted)"; $(NODE) tools/run-method-eval.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "selfaudit: the inventory"; $(NODE) tools/run-selfaudit-inventory.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "selfaudit: the run"; $(NODE) tools/run-selfaudit.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "selfaudit: the mutations"; $(NODE) tools/run-selfaudit-mutations.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "selfaudit: concordance"; $(NODE) tools/run-selfaudit-concord.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "selfaudit: outside mutants"; $(NODE) tools/run-selfaudit-outside.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry step functions"; $(NODE) tools/replay-stepfun.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_1c and C_1d"; $(NODE) tools/replay-autocorr.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_1c, C_1d (newer)"; $(NODE) tools/replay-autocorr-next.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_86 (trace constant)"; $(NODE) tools/replay-c86.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_89b/C_89c (graphons)"; $(NODE) tools/replay-graphon.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_16 (#246)"; $(NODE) tools/replay-c16.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_89 (K4 graphon)"; $(NODE) tools/replay-graphon-k4.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_82 (Zhang–Zagier)"; $(NODE) tools/replay-c82.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "registry C_31 (Lueker M_h)"; $(PY) tools/run-lueker.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cryptids: arm H, second impl"; $(NODE) tools/run-cryptids.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cryptids: the benchmark"; $(NODE) tools/build-cryptids-benchmark.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "foreign zones (pinned bytes)"; $(NODE) tools/publish-zone.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ramsey graphs (AlphaEvolve)"; $(PY) tools/run-ramsey-ledger.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ramsey orbital kernel"; $(PY) instruments/ramsey/battery-orbital.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "EinsteinArena 542, two readings"; $(PY) tools/run-ea542-readings.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "AlphaProof Nexus statements"; $(PY) tools/apn-statements.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "claimbox: declared claims"; $(PY) instruments/claimbox/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ledger: sampled replay"; $(PY) instruments/ledger/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "AlphaProof Nexus OEIS"; $(PY) tools/apn-oeis.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "paper references (check-bib)"; $(NODE) tools/check-bib.js paper/tex/cert-machine-method.bib paper/tex/qiushi-kissing-refs.bib paper/tex/optconst-replays-refs.bib paper/tex/openai-math-release-refs.bib paper/tex/riemann-finite-layer-refs.bib >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "x^x = y (brackets re-decided)"; $(PY) tools/run-xx-ledger.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "WSP weights (two deciders)"; $(NODE) tools/wsp-weights.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "WSP answers re-graded"; $(PY) tools/wsp-regrade.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "WSP baseline (Stage 3)"; $(PY) tools/wsp-baseline.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "WSP side claims (M2-M5)"; $(PY) tools/wsp-side-claims.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "WSP second grader (JS)"; $(NODE) tools/wsp-grade-second.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Verify Seal (forgeries)"; $(PY) instruments/seal/battery.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Verify Seal unit tests"; $(PY) instruments/seal/test_seal.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "seal registry"; $(PY) tools/seal-registry.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "MacMahon witnesses"; $(PY) instruments/macmahon/check.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "MacMahon kernel (two kernels)"; $(NODE) tools/record-macmahon-kernel.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "MacMahon necessity (two searches)"; $(PY) tools/record-macmahon-necessity.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "claimbox lift (Riemann records)"; $(NODE) tools/check-claimbox-lift.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "copy census (hub vocabulary)"; $(NODE) tools/check-copy.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "bandeira (Farkas certificate)"; $(PY) instruments/bandeira/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "aerp (AlphaEvolve community)"; $(PY) instruments/aerp/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "wowii (Graffiti.pc witnesses)"; $(PY) instruments/wowii/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "optq (constants PR queue)"; $(PY) instruments/optq/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "pu (Tesouro Direto prices)"; $(NODE) instruments/pu/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "curveseeds (NIST seeds)"; $(NODE) instruments/curveseeds/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "certified-mathbench (env)"; $(PY) environments/certified_mathbench/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "verify-gym (env + scorecard)"; $(PY) environments/verify_gym/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "machine-claims-100 (pins)"; $(NODE) tools/run-machine-claims.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mc100 (the deciding runs)"; $(NODE) instruments/mc100/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mc100 (the Python runs)"; $(PY) instruments/mc100/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "countex (AI counterexamples)"; $(PY) instruments/countex/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "turan (the registry's C42)"; $(PY) instruments/turan/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "sumproduct (the registry's C84b)"; $(PY) instruments/sumproduct/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "eleicoes2026 (BUs, signatures)"; $(PY) instruments/eleicoes2026/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "fei (the registry's C71)"; $(PY) instruments/fei/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "fei second (C71, planted)"; $(NODE) tools/verify_fei.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "entropy deciders vs Arb"; $(NODE) tools/audit-entropy-arb.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "readings recall (planted)"; $(PY) tools/score-reading-recall.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "openai/math N(6) saved run"; $(PY) tools/check-openai-math-mub6.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ETH TSavo statement checks"; $(NODE) tools/eth-tsavo-gates.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ETH TSavo record"; $(NODE) tools/record-eth-tsavo.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ETH Hawkley statement checks"; $(NODE) tools/eth-hawkley-gates.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ETH Hawkley record"; $(NODE) tools/record-eth-hawkley.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ETH Hawkley heavy link"; $(NODE) tools/record-eth-hawkley-heavy.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ZQ lane 1 recount"; if tools/lib/absent.js tools/zq-recount.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-recount.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ lane 2 towers"; if tools/lib/absent.js tools/zq-tower.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-tower.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ lane 3 finite suites"; if tools/lib/absent.js tools/zq-finite.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-finite.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ lane 3 v2 (Issue 3 note)"; if tools/lib/absent.js tools/zq-finite-v2.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-finite-v2.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "C51 replay (PR #184)"; $(NODE) tools/c51-replay.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "claims intake #3-#6"; $(NODE) tools/record-claims-intake.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "claims intake #7"; $(NODE) tools/record-claims-intake-7.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ZQ H2 attempt"; if tools/lib/absent.js tools/zq-h2.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-h2.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ lane 4 Lean replay"; if tools/lib/absent.js tools/record-zq-lean-replay.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/record-zq-lean-replay.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ Track B decision"; if tools/lib/absent.js tools/record-zq-trackb.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/record-zq-trackb.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ Version 4 quartic"; if tools/lib/absent.js tools/zq-v4.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-v4.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ Freer stack (finite)"; if tools/lib/absent.js tools/zq-freer.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-freer.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "ZQ Freer rows (sum of squares)"; if tools/lib/absent.js tools/zq-freer-rows.js >/dev/null; then echo "SKIP (clone absent)"; else $(NODE) tools/zq-freer-rows.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; fi
	@printf "%-30s " "Erdős #488 certification"; $(NODE) tools/record-erdos488.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: the spec format"; $(NODE) tools/check-intake-specs.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: Erdős #488"; $(NODE) tools/lean-intake.js record erdos-488 --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: Erdős #786(i)"; $(NODE) tools/lean-intake.js record erdos-786i --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: #488 (claimbox)"; $(NODE) tools/lean-intake.js record erdos-488-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: erdos-902"; $(NODE) tools/lean-intake.js record erdos-902-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: erdos-123"; $(NODE) tools/lean-intake.js record erdos-123-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: erdos-652"; $(NODE) tools/lean-intake.js record erdos-652-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: erdos-669"; $(NODE) tools/lean-intake.js record erdos-669-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: mo-75792"; $(NODE) tools/lean-intake.js record mo-75792-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: giuga-weak"; $(NODE) tools/lean-intake.js record giuga-weak-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: giuga-strong"; $(NODE) tools/lean-intake.js record giuga-strong-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: sqtuples"; $(NODE) tools/lean-intake.js record sqtuples-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: APN #12 (ii)"; $(NODE) tools/lean-intake.js record apn-erdos-12-ii --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: #488, rule set 2"; $(NODE) tools/lean-intake.js record erdos-488-r2-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: pg186-dhl"; $(NODE) tools/lean-intake.js record pg186-dhl-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: pg186-tuple"; $(NODE) tools/lean-intake.js record pg186-tuple-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: pg186-liminf"; $(NODE) tools/lean-intake.js record pg186-liminf-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: pg186-ax1"; $(NODE) tools/lean-intake.js record pg186-ax1-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: pg186-ax2"; $(NODE) tools/lean-intake.js record pg186-ax2-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: pg186-tuple-x"; $(NODE) tools/lean-intake.js record pg186-tuple-x-claimbox --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "heptagon + A.3 in Lean"; $(NODE) tools/record-heptagon.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "prime gaps 186, checked"; $(NODE) tools/record-prime-gaps-186.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "critical percolation, bridged"; $(NODE) tools/record-percolation-critical.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "prime-gap premises, the ledger"; $(NODE) tools/record-prime-gap-premises.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "physics key (two engines)"; $(NODE) tools/record-physics-key.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "the 212 certificate witness"; $(NODE) tools/record-bgp212-witness.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: intmul (Google/CMU)"; $(NODE) tools/lean-intake.js record intmul-gcmu --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "Lean intake: intmul (community)"; $(NODE) tools/lean-intake.js record intmul-community --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "integer multiplication, audited"; $(NODE) tools/record-intmul.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "a mean-field game, two AI models"; $(NODE) tools/record-mfg-two-models.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "twelve blocks (finite facts)"; $(PY) instruments/twelve-blocks/judge.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "twelve blocks (the figure)"; $(PY) instruments/twelve-blocks/series.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "twelve blocks (exact values)"; $(PY) instruments/twelve-blocks/exact/judge.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "the blinking light"; $(PY) instruments/blinking-light/judge.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "the Alpöge RH/GRH record"; $(PY) tools/check-alpoge-grh.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "black hole (the shadow edge)"; $(NODE) tools/run-bh-shadow.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "black hole (the lensing maps)"; $(NODE) tools/run-bh-maps.js --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "textbook machine (the counts)"; $(NODE) playground/textbook-machine/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "claim checker in the browser"; $(NODE) playground/textbook-machine/checker-web.battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "claims page (one verdict)"; $(NODE) playground/textbook-machine/claims.battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "warrant-mpl (print kit)"; { [ -x kits/warrant-mpl/.venv/bin/python ] || $(MAKE) -s warrant-mpl-venv >/dev/null 2>&1; } && kits/warrant-mpl/.venv/bin/python kits/warrant-mpl/tests/test_kit.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "polymaps (Keller, Markus-Yamabe)"; $(PY) instruments/polymaps/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "gnnw (the G_AI iteration)"; $(PY) instruments/gnnw/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "horizonmath (credited discoveries)"; $(PY) instruments/horizonmath/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "horizon (certified fits)"; $(PY) instruments/horizon/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "navier-stokes probes"; $(PY) instruments/navierstokes/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "erdos1 (the explicit sets)"; $(PY) instruments/erdos1/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "erdos1 (the buffer structure)"; $(PY) instruments/erdos1/structure_battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "erdos1 (the effective rate)"; $(PY) instruments/erdos1/effective_battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "zeta-hankel (the zeta(7) wall)"; $(PY) instruments/zetahankel/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "zeta7-anand (a zeta(7) proof)"; $(PY) instruments/zeta7audit/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "pqc geometry (SVP audit)"; $(NODE) instruments/pqc/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "occultation (convex bracket)"; $(NODE) instruments/occultation/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "transit (one-sided enclosure)"; $(NODE) instruments/transit/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "wiring concord (JS vs Python)"; $(NODE) instruments/wiring/concord.mjs >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "newman box sweep"; $(NODE) instruments/trigmin/sweep-battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "lambda4 campaign"; $(NODE) instruments/lambda4/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "lambda56 campaign"; $(NODE) instruments/lambda56/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "envs (grader QA + gyms)"; $(NODE) instruments/envs/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "sublevel (tao 179)"; $(NODE) instruments/sublevel/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "lambda sweep"; $(NODE) instruments/trigmin/lambda-battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mercer mu5 ladder"; $(NODE) instruments/trigmin/mercer6-battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "henon census"; $(NODE) instruments/census/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "keller audit"; $(NODE) instruments/keller/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cf audit"; $(NODE) instruments/cf/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "entropy covering"; $(NODE) instruments/entropy/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "strassen audit"; $(NODE) instruments/strassen/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "bilinear certifier"; $(NODE) instruments/bilinear/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "slp additive circuits"; $(NODE) instruments/slp/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "bigfloat layer"; $(NODE) instruments/bigfloat/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "ivspecial (Γ + Bessel)"; $(NODE) instruments/ivspecial/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "hotspots (ember chain)"; $(NODE) instruments/hotspots/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "erdos852 constants"; $(NODE) instruments/erdos852/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "evtol energy"; $(NODE) instruments/evtol/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "afg (first-order MFG, current)"; $(NODE) instruments/afg/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "monoflow (not a gradient)"; $(NODE) instruments/monoflow/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "aag (the empty region)"; $(NODE) instruments/aag/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "maxval (the maximal value fn)"; $(NODE) instruments/maxval/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "frontier (the measurement)"; $(NODE) instruments/frontier/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "price (the clearing band)"; $(NODE) instruments/price/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "agtable (their tables)"; $(NODE) instruments/agtable/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "regatlas (the regularization)"; $(NODE) instruments/regatlas/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "hbar (the effective band)"; $(NODE) instruments/hbar/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mfg lab (box certifier)"; $(NODE) labs/mfg/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mfg-cap census (EXACTLY-n)"; $(NODE) labs/mfg/census-battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mfg2p lab (two populations)"; $(NODE) labs/mfg2p/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "design system + charts"; $(NODE) design/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "stale claims (record→page)"; $(NODE) tools/check-stale-claims.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "wiring"; $(NODE) tools/check-wiring.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "measure (layout ruler)"; $(NODE) tools/check-measure.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "grammar (the dash census)"; $(NODE) tools/check-grammar.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "marks (pointed numbers)"; $(NODE) tools/check-marks.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "home (plain marketing)"; $(NODE) tools/check-home.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "textbook machine (no shift)"; $(NODE) tools/check-textbook-machine.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "claims page (words, no shift)"; $(NODE) tools/check-textbook-claims.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "stylesheet re-bake at sync"; $(NODE) design/sheet.js --selftest >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "style (the stylesheet gate)"; $(NODE) tools/check-style.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cert-unit port + wiring"; $(NODE) instruments/cert-unit/test.mjs >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cert-unit reds (6 declared)"; $(NODE) instruments/cert-unit/reds.mjs >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cert-unit editor = engine"; $(NODE) instruments/cert-unit/editor.test.mjs >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "cert-unit replay (TERRA 39)"; $(NODE) instruments/cert-unit/replay.mjs 2>/dev/null | grep -q "39 cells identically, 0 disagreed" && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "render (what a page shows)"; $(NODE) tools/check-render.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "skyaudit app"; $(NODE) apps/skyaudit/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "contraprova gate"; $(NODE) apps/contraprova/gate/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "window instrument"; $(NODE) instruments/window/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela (offshore windows)"; $(NODE) apps/janela/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela alpha (DNV 4-1)"; python3 apps/janela/audit/alpha.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela second verifier"; python3 instruments/window/verify/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela noaa (WAVEWATCH III)"; python3 apps/janela/audit/noaa.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela currents (Copernicus)"; python3 apps/janela/audit/currents.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela currents observed"; python3 apps/janela/audit/currents_observe.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela providers (held-out)"; python3 apps/janela/audit/providers.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela providers (Sergipe)"; python3 apps/janela/audit/providers.py --check --region sergipe >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela providers (AIFS)"; python3 apps/janela/audit/providers_aifs.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela post-processing"; python3 apps/janela/audit/postproc.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "janela pnboia (buoys)"; python3 apps/janela/audit/pnboia.py --check >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "swell (beach by beach)"; $(NODE) apps/swell/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "swell feed (open edge)"; python3 apps/swell/audit/test_feed.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "decidivel engine"; $(NODE) apps/decidivel/engine/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "abatimento kernel"; $(NODE) apps/abatimento/engine/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "glide band"; $(NODE) apps/glide-band/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "skyaudit stdlib verifier"; $(PY) apps/skyaudit/audit/verify_skyaudit.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "erdos290 lean fork"; $(NODE) tools/erdos290-lean-battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@for f in sos_verify lyapunov_cert reverify_ai_lyapunov; do \
	  printf "%-30s " "sos/$$f"; $(PY) instruments/sos/$$f.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }; done
	@printf "%-30s " "keller stdlib verifier"; $(PY) tools/verify_keller.py certs/keller-certificate.json --sources corpus/sources >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "strassen stdlib verifier"; $(PY) tools/verify_strassen.py certs/strassen-certificate.json --sources corpus/sources >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "erdos852 stdlib verifier"; $(PY) tools/verify_erdos852.py certs/erdos852-certificate.json --sources corpus/sources >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "tensorlb (lower-bound audit)"; $(PY) instruments/tensorlb/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "mfgcap (terra re-cert)"; $(PY) instruments/mfgcap/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "critcount (peak counts)"; $(NODE) instruments/critcount/battery.js >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "facelaw (face dimension)"; $(PY) instruments/facelaw/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "attnflow (attention exact-Q)"; $(PY) instruments/attnflow/battery.py >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@printf "%-30s " "llm harness (dry)"; $(PY) tools/llm-harness.py --dry-run --n 20 --ledger /dev/null >/dev/null 2>&1 && echo PASS || { echo FAIL; touch .test-failed; }
	@test ! -e .test-failed || { rm -f .test-failed; echo "make test: at least one battery FAILED (see above); exit 1"; exit 1; }

drift:
	@$(NODE) tools/lift.js --check
	@$(NODE) tools/lift.js --check --manifest LIFT-claimbox.json
	@$(NODE) tools/lift.js --check --manifest LIFT-cryptids.json
	@$(NODE) tools/lift.js --check --manifest LIFT-claimbox-intake.json
	@$(NODE) playground/pins.js

lift:
	@$(NODE) tools/lift.js

lift-claimbox:
	@$(NODE) tools/lift.js --manifest LIFT-claimbox.json

lift-cryptids:
	@$(NODE) tools/lift.js --manifest LIFT-cryptids.json

lift-claimbox-intake:
	@$(NODE) tools/lift.js --manifest LIFT-claimbox-intake.json

clean:
	@rm -f index.html ledger.json

reports:
	@$(NODE) tools/build-report-lambda4.js
	@$(NODE) tools/build-report-lambda5.js
	@$(NODE) tools/build-report-refusals.js
	@$(NODE) tools/run-envs.js
	@$(NODE) tools/build-report-envs.js
	@$(NODE) tools/run-sumdiff-ledger.js
	@$(PY) tools/run-fei-ledger.py
	@$(PY) tools/run-sumproduct-ledger.py
	@$(PY) tools/run-turan-ledger.py
	@$(NODE) tools/build-report-optconst.js
	@$(PY) tools/run-countex-ledger.py
	@$(NODE) tools/build-report-countex.js
	@$(PY) -I tools/run-bandeira-ledger.py
	@$(NODE) tools/build-report-bandeira.js
	@$(PY) -I tools/run-aerp-ledger.py
	@$(NODE) tools/build-report-aerp.js
	@$(PY) -I tools/run-wowii-ledger.py
	@$(NODE) tools/build-report-wowii.js
	@$(NODE) tools/build-report-ai-math-claims.js
	@$(NODE) tools/build-report-flashprove.js
	@$(NODE) tools/build-report-eth-chain.js
	@$(NODE) tools/build-report-verify-seal.js
	@$(PY) -I tools/run-optq-ledger.py
	@$(NODE) tools/build-report-optq.js
	@$(NODE) tools/run-pu-ledger.js
	@$(NODE) tools/build-report-pu.js
	@$(NODE) tools/run-curveseeds-ledger.js
	@$(NODE) tools/build-report-curveseeds.js
	@$(NODE) tools/build-report-apn.js
	@$(NODE) tools/build-report-openai-math.js
	@$(PY) tools/run-horizonmath-ledger.py
	@$(NODE) tools/build-report-horizonmath.js
	@$(PY) tools/run-gnnw-ledger.py
	@$(NODE) tools/build-report-ramsey.js
	@$(PY) tools/run-polymaps-ledger.py
	@$(NODE) tools/build-report-polymaps.js
	@$(NODE) tools/build-report-mathbench.js
	@$(NODE) tools/run-mc100-tensors.js all
	@$(NODE) tools/run-mc100-einstein.js
	@$(PY) tools/run-mc100-station.py
	@$(NODE) tools/run-claims-ledger.js
	@$(NODE) tools/build-report-claims.js
	@$(NODE) tools/build-report-rerun.js
	@$(NODE) tools/build-report-selfaudit.js
	@$(NODE) tools/build-report-lueker.js
	@$(NODE) tools/build-report-cryptids.js
	@$(NODE) tools/build-report-ramsey-graphs.js
	@$(NODE) tools/build-report-macmahon.js
	@$(PY) -I tools/run-xx-ledger.py
	@$(NODE) tools/build-report-xx.js
	@$(NODE) tools/build-report-wsp.js
	@$(NODE) tools/build-report-monthly.js
	@$(NODE) tools/build-paper-grading.js
	@$(NODE) tools/run-gym-record.js
	@$(NODE) tools/build-report-gym.js
	@$(NODE) tools/build-report-erdos1038-sup.js
	@$(NODE) tools/build-report-tensorlb.js
	@$(NODE) tools/build-report-bilinear.js
	@$(NODE) tools/build-report-add55.js
	@$(NODE) tools/build-report-impostors.js
	@$(NODE) tools/build-report-zeta3.js
	@$(NODE) tools/build-report-zeta-hankel.js
	@$(NODE) tools/build-report-zeta7-anand.js
	@$(NODE) tools/build-report-entropy.js
	@$(NODE) tools/build-report-erdos852.js
	@$(NODE) tools/build-report-erdos-488.js
	@$(NODE) tools/build-report-heptagon.js
	@$(NODE) tools/build-report-prime-gaps-186.js
	@$(NODE) tools/build-report-percolation-critical.js
	@$(NODE) tools/build-report-prime-gap-premises.js
	@$(NODE) tools/build-report-physics-key.js
	@$(NODE) tools/build-report-intmul.js
	@$(NODE) tools/build-report-mfg-two-models.js
	@$(NODE) tools/build-report-twelve-blocks.js
	@$(NODE) tools/build-report-twelve-blocks-exact.js
	@$(NODE) tools/build-report-blinking-light.js
	@$(NODE) tools/build-report-alpoge-grh.js
	@$(NODE) tools/build-report-lean-intake.js
	@$(NODE) tools/build-report-rm-audit.js
	@$(NODE) tools/build-report-erdos290.js
	@$(NODE) tools/build-report-lemniscate.js
	@$(NODE) tools/build-report-mfg-congest.js
	@$(NODE) tools/build-report-terra.js
	@$(NODE) tools/run-ember-band.js
	@$(NODE) tools/build-report-ember.js
	@$(NODE) tools/build-report-wardrop.js
	@$(NODE) tools/build-report-alien-science.js
	@$(NODE) tools/build-report-eval.js
	@$(NODE) tools/build-report-mercer.js
	@$(NODE) tools/build-report-methods.js
	@$(NODE) tools/build-report-alphaevolve.js
	@$(NODE) tools/build-report-kissing.js
	@$(NODE) tools/build-report-easota.js
	@$(NODE) tools/build-report-ecbench.js
	@$(NODE) tools/build-report-breaking.js
	@$(NODE) tools/build-report-hseva.js
	@$(NODE) tools/build-report-gsm8k.js
	@$(NODE) tools/build-report-horizon.js
	@$(NODE) tools/build-report-navierstokes.js
	@$(NODE) tools/build-report-lemniscate-inf.js
	@$(NODE) tools/build-report-answer-key.js
	@$(NODE) tools/build-report-loop.js
	@$(NODE) tools/build-report-forecast-gym.js
	@$(NODE) tools/build-report-harbor-proof.js
	@$(NODE) tools/build-report-water-value.js
	@$(NODE) tools/build-report-mfg-cap.js
	@$(NODE) tools/build-report-afg.js
	@$(NODE) tools/build-report-monoflow.js
	@$(NODE) tools/build-report-aag.js
	@$(NODE) tools/build-report-maxval.js
	@$(NODE) tools/build-report-frontier.js
	@$(NODE) tools/build-report-price.js
	@$(NODE) tools/build-report-agtable.js
	@$(NODE) tools/build-report-regatlas.js
	@$(NODE) tools/build-report-hbar.js
	@$(NODE) tools/build-report-mfg-lab.js
	@$(NODE) tools/build-report-mfg-observatory.js
	@$(NODE) tools/build-report-mfg2p.js
	@$(NODE) tools/build-report-evtol-energy.js
	@$(NODE) tools/build-report-skyaudit.js
	@$(NODE) tools/build-report-glide-band.js
	@$(NODE) tools/build-report-keller.js
	@$(NODE) tools/build-report-ai-claims.js
	@$(NODE) tools/build-report-claim.js
	@$(NODE) tools/build-report-erdos852h.js
	@$(NODE) tools/build-report-erdos1.js
	@$(NODE) tools/build-report-delta3.js

papers:
	@$(NODE) tools/build-kissing-paper.js
	@$(NODE) tools/build-paper-numbers.js
	@for f in tools/paper-numbers/*.js; do $(NODE) $$f || exit 1; done
	@$(NODE) tools/build-paper-tex.js --all
	@$(NODE) tools/build-papers-index.js

# the Elsevier manuscripts' figures, drawn from the records (needs matplotlib in the hseva venv)
paper-figs:
	@instruments/hseva/.venv/bin/python tools/build-paper-figs.py
