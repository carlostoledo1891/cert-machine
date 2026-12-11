# Licence of corpus/neuron-allen/window/g10

The two implementations of item G10 of `corpus/neuron-allen/PREREG-3.md`, copied unchanged from the folders their
writers left (`impl1/`: `g10.py`, `out.json`, `README.md`; `impl2/`: `g10.mjs`, `out.json`, `run.log`, `README.md`) so
that the record `certs/neuron-allen-5.json` can pin them.

- The code (`g10.py`, `g10.mjs`) is MIT, like the rest of this repository.
- `out.json` and `run.log` hold numbers computed from the Allen Cell Types Database (Allen Institute for Brain
  Science, https://celltypes.brain-map.org/): the GLIF1 model configurations and the long-square sweep tables. They are
  offered under the same terms as the rest of the folder's derived data, the Allen Institute Terms of Use
  (https://alleninstitute.org/terms-of-use/): non-commercial use, with the Allen Institute's citation policy; they are
  not covered by the MIT licence. See `../../LICENSE-DATA.md` for the citation.
- No Allen source file is republished here: each one is pinned by its sha256 in `corpus/neuron-allen/DATA-PINS.json`.
