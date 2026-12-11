// SPDX-License-Identifier: MIT
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';

const pins = [
  ['inputs', 'PREREG-4.md', '86797b9d6643a44a7f15019a2f5a85f4e7ab94915ac65e02c53903d1373209a7'],
  ['inputs', 'sdk/glif_neuron.py', '12361de0560ca350a8b6f4e32a18bff8c7372ff7c8e008f361a93859574fdcd8'],
  ['inputs', 'sdk/glif_neuron_methods.py', 'f6df3a9c900c8a60fcb663a86aea1f5270c0ca5caecabbb3c27fdc97972e5106'],
  ['inputs', 'sdk/nwb_data_set.py', '5b1eb5ecb3d99c7778c097a2677ef02c80fc2146ef62209770d628db4b1ee31c'],
  ['inputs', 'sdk/simulate_neuron.py', '7749eb812fca1c1428acc23e1c670cbf3e6ad2061f5a72efa7bce81ad7172bd6'],
  ['inputs', 'configs/neuron_config-500862514.json', 'f0cb43bb308c01542f01f4ee8f631a3e6b28db9381bf38b04bea75641c6da108'],
  ['inputs', 'configs/neuron_config-480068523.json', '736b2062ebe1b5737b386f17040f1c58fb058bb86513a09c11499818d51ef4d1'],
  ['inputs', 'sweeps/sweeps-488386504.json', 'a9a19b93043cea4464e82a50223e3ee1d9fa3584456dd2b78f453d1b2b53a644'],
  ['inputs', 'sweeps/sweeps-479492800.json', 'c82e06d75c720846e01fe619ac93469fca54fe08bfd5dd4e6f3434e336185fd8'],
  ['inputs', 'sweeps/SWEEPS-SCHEMA.md', 'c9533505179949b7c4c1e0b03afcdf8ed8dfbe18738ea1edfccff25abdee124e'],
  ['data', 'nwb-618225494.nwb', 'f68947f5ca1899ec69075c7ce3c6ee7629366d2d7947386d5bcf734cc098fef5', 30115253],
  ['data', 'nwb-496573484.nwb', '6e5ce4d42e821e460eecaa4b4f7b544bbe4c40b529ad262a7cc56edd52db6f4c', 110916346],
];

// Amendment 2 consumes the recorded window bounds and file readings from
// revision 1. Its control does not open the NWB files or replay an item.
export const amendment2Pins = [
  pins[0],
  ['inputs', 'PREREG-4-amended.md', 'f5714db20d719405d1389bbbed0f1a58c59ef7763ad8d316fdbe8e61cd5b90aa'],
  ['out_b', 'results.json', '1bf3f8ffa6e0d2cec6882d953d743882092dbfa4e7d99e5e6345a2a9ab7fe573'],
  ['out_b', 'inputs.json', 'f9c6e5dfd3a3f137cf46d6ed4c4feb1239a742f190fd32804d68b1450d58b13d'],
];

export class InputError extends Error {
  constructor(file, details) {
    super('REFUSED for data: ' + file + ' ' + JSON.stringify(details));
    this.file = file;
    this.details = details;
  }
}

// A control can supply a transformed read stream. The comparison and stop path
// are identical to production, and no new NWB file is ever written.
export async function verifyInputs(dirs, transform, filePins = pins) {
  const manifest = {};
  for (const [root, relative, expected, length] of filePins) {
    const key = join(root, relative);
    const hash = createHash('sha256');
    let bytes = 0;
    try {
      for await (const chunk of createReadStream(join(dirs[root], relative))) {
        hash.update(transform ? transform(key, bytes, chunk) : chunk);
        bytes += chunk.length;
      }
    } catch (err) {
      throw new InputError(key, {error: err.code || err.name});
    }
    const sha256 = hash.digest('hex');
    if (sha256 !== expected || (length !== undefined && bytes !== length)) {
      throw new InputError(key, {expected, sha256, bytes});
    }
    manifest[key] = {sha256, bytes};
  }
  return manifest;
}
