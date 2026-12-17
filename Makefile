SHELL := /bin/bash
PY    ?= python3
NODE  ?= node

.PHONY: help engine control test drift lift clean reports site page papers playground materialize erdos1-venv zetahankel-venv blind-spot-venv hseva-venv hseva-scipy ww3-points ww3-grid atlas warrant-mpl-venv

help:
	@echo "cert-machine — the conjecture engine"
	@echo ""
	@echo "  make engine   generate, screen, certify; writes ledger.json"
	@echo "  make control  rebuild index.html from the ledger (no batteries; BATTERIES=1 runs them)"
	@echo "  make test     every battery, side by side (tools/batteries.js); ONLY=word runs a subset"
	@echo "  make site     assemble the public site bundle (site/)"
	@echo "  make page R=x run the selected report builder only"
	@echo "  make page SYNC=1  sync the site and check links (CHECK=1 adds the page gates)"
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
	@$(NODE) tools/build-control.js $(if $(BATTERIES),--batteries)

site: playground
	@$(NODE) tools/build-site.js
	@$(NODE) apps/skyaudit/build.js
	@# Contraprova, Decidível and Abatimento are NOT rebuilt here: submitted to Petrobras, they stay exactly as submitted
	@# (operator, 2026-10-28); a rebuild would re-bake the shared nav and template into them (the Grammar link, 2026-10-29).
	@# Their built bytes in site/ are kept as they are; run their build.js by hand only on the operator's word.
	@$(NODE) apps/janela/build.js
	@$(NODE) apps/swell/build.js
	@$(NODE) apps/eth/build.js
	@$(NODE) apps/extremos/build.js
	@$(NODE) apps/cv/build.js
	@$(NODE) apps/z-in-q/build.js
	@$(NODE) apps/atalaia/build.js

playground:
	@$(NODE) playground/build.js

# A named builder runs locally. SYNC=1 builds the site and checks links; CHECK=1 adds the page gates.
page:
	@R="$(R)" SYNC="$(SYNC)" CHECK="$(CHECK)" ALL="$(ALL)" MEASURE="$(MEASURE)" $(NODE) tools/make-page.js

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

# every battery, side by side, from THE list (tools/batteries.js — the control build reads the same one).
# ONLY=word runs the rows whose name or script holds the word; SERIAL=1 runs them one at a time.
# A row prints PASS, FAIL, NOTE (a page-quality measure moved: a report, not a failure) or SKIP (an outside input is
# not on this machine); only FAIL makes the target exit 1.
test:
	@$(NODE) tools/run-batteries.js --test $(if $(ONLY),--only "$(ONLY)") $(if $(SERIAL),--serial)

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
	@$(NODE) tools/build-report-tesouro-conferido.js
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
	@$(NODE) tools/build-report-qldpc-c447.js
	@$(NODE) tools/build-report-qldpc-ibm-exact.js
	@$(NODE) tools/build-report-planted-intake.js
	@$(NODE) tools/build-report-multiplier-conjecture.js
	@$(NODE) tools/build-report-smooth-poincare.js
	@$(NODE) tools/build-report-promislow-unit.js
	@$(NODE) tools/build-report-petersen-ramsey.js
	@$(NODE) tools/build-report-nielsen-semita-pnp.js
	@$(NODE) tools/build-report-packings.js
	@$(NODE) tools/build-report-a39.js
	@$(NODE) tools/build-report-square.js
	@$(NODE) tools/build-report-overlap.js
	@$(NODE) tools/build-report-self-rewriting.js
	@$(NODE) tools/build-report-neuron-allen.js
	@$(NODE) tools/build-report-repair-record.js
	@$(NODE) tools/build-report-percolation-critical.js
	@$(NODE) tools/build-report-prime-gap-premises.js
	@$(NODE) tools/build-report-physics-key.js
	@$(NODE) tools/build-report-intmul.js
	@$(NODE) tools/build-report-mfg-two-models.js
	@$(NODE) tools/build-report-twelve-blocks.js
	@$(NODE) tools/build-report-twelve-blocks-exact.js
	@$(NODE) tools/build-report-blinking-light.js
	@$(NODE) tools/build-report-interval-recovery.js
	@$(NODE) tools/build-report-recovered-supervision.js
	@$(NODE) tools/build-report-root-choice.js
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
