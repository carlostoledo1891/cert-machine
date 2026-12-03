# Licence of the data in this folder

The CSV files under `pulls/` are copies of tables of the ESA Gaia Archive (Gaia Data Release 4), fetched from its
public TAP service by `instruments/gaia-bh/fetch.py`. `pulls/INDEX.json` gives each query, its fetch time, its row
count and the sha256 of the bytes.

Gaia data are distributed under the **CC BY-NC 3.0 IGO** licence (https://www.cosmos.esa.int/web/gaia-users/license).
They are not covered by this repository's MIT licence, and this copy is for non-commercial use.

Credit: this work has made use of data from the European Space Agency (ESA) mission Gaia
(https://www.cosmos.esa.int/gaia), processed by the Gaia Data Processing and Analysis Consortium (DPAC,
https://www.cosmos.esa.int/web/gaia/dpac/consortium).

The paper whose statements are decided here is Gaia Collaboration, Mazeh, Panuzzo et al., "Gaia Data Release 4:
Dormant black holes discovered in binaries", arXiv:2612.04279v1 (CC BY 4.0). It is not copied here; `PINS.json` gives
the sha256 of the bytes that were read.
