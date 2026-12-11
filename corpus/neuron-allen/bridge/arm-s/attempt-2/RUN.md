# Arm S run record, attempt 2 (PREREG-4 "Arm S" and its Amendment 1, commit 4786006d; observed only)

Written by a Claude agent (model opus) as it ran; times are date -u read in the command that wrote each line.
Nothing here is a verdict; no output was compared with anything, no spike detected, no voltage summarised.
Attempt 1 is kept as is in ../RUN.md (pod 3c0aq4gesc3l91 never brought its container up; deleted; about US$0.04).
The second pod is inside the operator's US$2 ceiling (coordinator's word, 2026-12-10, after attempt 1).

## Before launch

- 2026-12-10T23:56Z list-pods: {"pods":[]} (none existed).
- Image (Amendment 1, item 1): RunPod's official CPU template "CPU · Ubuntu 24.04 · 3.0.0" (id brjqd779ab, official,
  category CPU) uses runpod/base:3.0.0-ubuntu2404. Its digest, read anonymously from Docker Hub at 2026-12-10T23:57:03Z
  (single OCI manifest, not an index): sha256:c9da08d7ab3da71e94f2cf4965b507403c47279014786fec986e48271fb8044e.
  The pod is created from the image directly (not from the template, so no PUBLIC_KEY or JUPYTER_PASSWORD is injected),
  as runpod/base@sha256:c9da08d7ab3da71e94f2cf4965b507403c47279014786fec986e48271fb8044e, with the image's own start
  command (no entrypoint or cmd override), no exposed port, no env, no volume, no registry auth, data center open.
- Price: cpu3g 4 vCPU at US$0.04 per vCPU-hour = US$0.16/hour (catalog read for attempt 1, 23:3xZ).
- Job script (the only thing sent from the Mac), hashed before upload:
  - job.py sha256 1479450930823b8b8ade195c66547910eb49f2dc2ed9c4050fa3800e3b3363dd
  - job.sh sha256 77701016abf5b8ada7520ddf6d1d085470f29de294ca555c7e5adae0d24f4e30
  - uploaded as gzip -9n | base64 through exec-pod (job.py in two argv chunks), decoded on the pod and re-hashed there.
- Changes from attempt 1's scripts: Amendment 1 only. job.sh lists env names with env -0 (not python), unsets
  RUNPOD_API_KEY and RUNPOD_SECRET_KEY by name besides every name matching KEY|TOKEN|SECRET|PASSWORD
  (case-insensitive), installs python3.12 / python3.12-venv / git only if missing; job.py adds, per stimulus and
  voltage array, the sha256 over the Amendment 1 byte layout (stimulus <f4, voltage <f8, C order; converting only
  if the array is not already in it, and saying so) and bundles the small outputs into small.tar.gz.
- Outputs off the pod (Amendment 1, item 2): no server. small.tar.gz through exec-pod as base64, checked against the
  pod's sha256 and against MANIFEST.sha256; the stimulus and voltage .npy stay on the pod; only their sha256, dtype,
  shape and layout hash come off (inside the per-sweep meta.json files and the manifest).
- Stop rule: if the container is not up for exec within 15 minutes of create, delete the pod and report; no third pod.

## Commands (exec-pod, one argv per call) and exit codes

- 2026-12-10T23:58:25Z create-pod returned (clock 23:58:12Z just before): id **6lidhgyc7oumh0**, name arm-s-prereg4-a2, SECURE, cpu3g 4 vCPU 16 GB, scheduler placed it in EU-RO-1 (data center left open), cost 0.16 US$/h, disk 20 GB, env {}, mounts {}, registry null, ports [], args '' (image's own start command), image runpod/base@sha256:c9da08d7ab3da71e94f2cf4965b507403c47279014786fec986e48271fb8044e; platform createdAt 2026-12-10T23:58:20.718Z. Stop deadline for container-up: 00:13:20Z.
- 23:58:58Z (pod clock) probe [sh -c 'date; uname; nproc; os-release; command -v …; python3 --version; env names'] exit 0: container up 38 s after create; Linux 6.8.0-138-generic x86_64, 4 CPUs, Ubuntu 24.04.5 LTS, /usr/bin/python3.12, Python 3.12.3. Env NAMES (values not read): DEBIAN_FRONTEND HF_HOME HF_HUB_ENABLE_HF_TRANSFER HF_XET_HIGH_PERFORMANCE HOME HOSTNAME PATH PIP_BREAK_SYSTEM_PACKAGES PIP_CACHE_DIR PIP_ROOT_USER_ACTION PWD PYTHONUNBUFFERED RP_WORKSPACE **RUNPOD_API_KEY** RUNPOD_CPU_COUNT RUNPOD_CPU_POD_PODVERSION RUNPOD_DC_ID RUNPOD_GPU_COUNT RUNPOD_MEM_GB RUNPOD_POD_HOSTNAME RUNPOD_POD_ID RUNPOD_PROXY_BASE SHELL TINI_SUBREAPER TZ UV_CACHE_DIR VIRTUALENV_OVERRIDE_APP_DATA. RUNPOD_API_KEY WAS present in the exec environment (RUNPOD_SECRET_KEY was not); the job unsets it in its own process tree; it remains in the container's other processes (PID 1) for the pod's life.
- 23:59Z upload: [sh -c 'mkdir; echo <b64> | base64 -d | gunzip > /root/arms/job.sh; sha256sum'] exit 0, pod sha256 77701016… = Mac's. job.py in two chunks [printf %s <chunk1> > job.py.b64] exit 0 (2300 bytes), [printf %s <chunk2> >> …; base64 -d | gunzip > job.py; sha256sum] exit 0, pod sha256 1479450930823b8b8ade195c66547910eb49f2dc2ed9c4050fa3800e3b3363dd = Mac's.
- 2026-12-11T00:00:19Z (pod clock) start: [sh -c 'cd /root/arms && nohup sh /root/arms/job.sh > job.log 2>&1 &'] exit 0. status.txt: step1 exit=0; step2a exit=0 (needed: none; python3.12 and git already in the image).
- Polls [sh -c 'tail status.txt; tail job.log'] exit 0 at 00:01:29Z and 00:02:36Z. Pod status.txt, verbatim:
```
2026-12-11T00:00:19Z job start
2026-12-11T00:00:19Z step1 start
2026-12-11T00:00:19Z step1 exit=0
2026-12-11T00:00:19Z step2a start (python3.12, venv, git)
2026-12-11T00:00:19Z step2a exit=0 (needed: none)
2026-12-11T00:00:19Z step2b start (venv + pip install)
2026-12-11T00:01:17Z step2b exit=0
2026-12-11T00:01:17Z step2c exit=0 (pip freeze)
2026-12-11T00:01:17Z step2d exit=0 (SDK file pins)
2026-12-11T00:01:17Z step3 start
2026-12-11T00:01:40Z step3 exit=0
2026-12-11T00:01:40Z step4 start
2026-12-11T00:02:02Z step4 exit=0
2026-12-11T00:02:02Z step5 exit=0
2026-12-11T00:02:02Z job end
```
- 00:02:3xZ [sh -c 'cat status.txt; cat small.tar.gz.sha256; wc -c small.tar.gz; grep error/traceback/warn job.log'] exit 0: small.tar.gz 9,129 bytes, sha256 3270dc1dae0736883bf12594cc10a9ce908c0e352b0dba4f7e5a7cc47adf7ae2; the job.log grep found only the four '"error": null' lines of the pin JSON.
- [sh -c 'base64 -w0 small.tar.gz'] exit 0; decoded on the Mac to out/small.tar.gz: sha256 3270dc1d… = the pod's. Extracted to out/small/ (35 files); each file's sha256 and size checked against the pod's MANIFEST.sha256: 34 of 34 equal, 0 mismatches. The other 12 manifest rows (6 stimulus .npy, 6 voltage .npy) stay on the pod (Amendment 1).
- [sh -c 'tar -czf logs.tar.gz job.log status.txt small.tar.gz.sha256; sha256sum; wc -c'] exit 0 (6,794 bytes, sha256 5964a604105e7fd809f84c705fa758a3d1d8299b05b9f70351a541bb30a9850b); [base64 -w0 logs.tar.gz] exit 0; decoded on the Mac to out/logs.tar.gz, sha256 equal; extracted to out/logs/.
- 2026-12-11T00:06:07Z (clock read just before) delete-pod 6lidhgyc7oumh0 answered 204; list-pods then {"pods":[]} (clock 00:06:15Z). The pod held the large arrays and the NWB files; they went with it.

## Job exit status per step (pod status.txt)

step1 exit=0 · step2a exit=0 (needed: none) · step2b exit=0 (install, 58 s) · step2c exit=0 (pip freeze) · step2d exit=0 (SDK pins) · step3 exit=0 (fetch, 23 s) · step4 exit=0 (six sweeps, 22 s, no exception) · step5 exit=0 (manifest). Job exit 0.

## Pins checked on the pod

- Credential step: RUNPOD_API_KEY present in the environment before (listed in out/small/env-names-before.txt); unset; absent after (env-names-after.txt); no name matching KEY|TOKEN|SECRET|PASSWORD remained. RUNPOD_SECRET_KEY was not present. env-names-unset.txt lists RUNPOD_API_KEY twice (once by name, once by the pattern): cosmetic. The key stays in the container's PID 1 environment for the pod's life; the job's process tree did not have it.
- Python 3.12.3 (the image's own; nothing installed by apt), git 2.43.0.
- pip freeze: out/small/pip-freeze.txt, sha256 6f70156344dbe588bf8eecbbbaa5c33eefbef97543edead83aa5bb9f75623e8f. Lines: allensdk @ git+…@a56bd8ea7613a812334602b64746cdd30c325a96, h5py==3.16.0, numpy==2.4.6, scipy==1.18.1, pandas==2.3.3, pynwb==2.8.3, hdmf==4.3.1.
- SDK files (out/small/sdk-hashes.json): nwb_data_set.py 5b1eb5ec…, glif_neuron.py 12361de0…, glif_neuron_methods.py f6df3a9c…, simulate_neuron.py 7749eb81…: 4 of 4 equal to the pins.
- Data (out/small/fetch-hashes.json): nwb-618225494.nwb 30,115,253 bytes f68947f5…, config-501139400.json 1,151 bytes f0cb43bb…, nwb-496573484.nwb 110,916,346 bytes 6e5ce4d4…, config-497541571.json 1,202 bytes 736b2062…: 4 of 4 equal to the pins.

## Large arrays (stay on the pod's disk until deletion; only these facts came off)

Read from the per-sweep meta.json files and MANIFEST.sha256 (out/large-arrays.txt). No array needed conversion: every
stimulus came out of get_sweep as <f4 and every voltage as <f8, all C-contiguous, so the layout sha256 is the sha256
of the array's own bytes (the .npy file sha256 also covers its 128-byte header).

```
human-488386504-sweep35 pipeline_version [0, 0] sampling_rate np.float64(50000.0) neuron.dt np.float64(2e-05) 0x1.4f8b588e368f1p-16 error None
  stimulus npy sha256 ea6c9c1cbdb091353af325b03c6a6a290dd58e060740d144279e815c46421cbf bytes 1604128 | dtype <f4 shape [401000] C-contig True | layout <f4, C order converted False | layout bytes 1604000 sha256 d15266e4bf59dcfe39c40361edb51e883266057c652d2d1b4cb790cf1d9fa397
  voltage npy sha256 30ff8904a06f952fa950c1561b6ff229d2d82cf224e81977bdc9793cfcee753c bytes 3208128 | dtype <f8 shape [401000] C-contig True | layout <f8, C order converted False | layout bytes 3208000 sha256 071a4dfef7e89d0ce31747a5a408f1c1e68d3cfa8158aecf2bb71c4ab8e683b8
human-488386504-sweep42 pipeline_version [0, 0] sampling_rate np.float64(50000.0) neuron.dt np.float64(2e-05) 0x1.4f8b588e368f1p-16 error None
  stimulus npy sha256 0f30f5cd711941fad9b80133271e9be4f6d3edda4d5839f8dec141e5d96fd720 bytes 1604128 | dtype <f4 shape [401000] C-contig True | layout <f4, C order converted False | layout bytes 1604000 sha256 a79b1ab5327cabcc121869104d8866f24f1fa82b3452fdbe3bb10898af431d21
  voltage npy sha256 f8eb7fc1c32050ccb42574dd81e54cc978c633fef0f203a220d89f845179fc21 bytes 3208128 | dtype <f8 shape [401000] C-contig True | layout <f8, C order converted False | layout bytes 3208000 sha256 8312a60fafc5850c4b16da6b8e1bfa2d2ef9c19c7aa5768acfe274d722f8f727
human-488386504-sweep43 pipeline_version [0, 0] sampling_rate np.float64(50000.0) neuron.dt np.float64(2e-05) 0x1.4f8b588e368f1p-16 error None
  stimulus npy sha256 fe907ffcef6ef17b65a87a0c4c6c13ef7f6e7e6dbe795556a5b67bcfd4f4a4fe bytes 1204128 | dtype <f4 shape [301000] C-contig True | layout <f4, C order converted False | layout bytes 1204000 sha256 3566b8fbf1803c4ce6bea3ec9ba0dad6c81c53fa3b484e1182768418444f0a3a
  voltage npy sha256 d4ec5f4e5cc381206a0c9b1b3cb653b4ee1cc4cb0716b495c4ffdd8ec97f45f1 bytes 2408128 | dtype <f8 shape [301000] C-contig True | layout <f8, C order converted False | layout bytes 2408000 sha256 089f88a4b9b14f95647490b086995ecda9da81b9bd9258e4d4e16a358407e52e
mouse-479492800-sweep31 pipeline_version [0, 0] sampling_rate np.float64(200000.0) neuron.dt np.float64(5e-06) 0x1.4f8b588e368f1p-18 error None
  stimulus npy sha256 aa9042b07e8589a67a4b1df741a0ab5ddcca113e553120f0ca4e1c2a9b3e8c45 bytes 6416132 | dtype <f4 shape [1604001] C-contig True | layout <f4, C order converted False | layout bytes 6416004 sha256 dfed7d7860079dcc2eaade405c0bd9a55e62f2d7817a73b29ba73ad2c6863884
  voltage npy sha256 7a15430ee63598c241de3efcad237712f8d9d2ce7c57bf5dac2bf2b2c1796596 bytes 12832136 | dtype <f8 shape [1604001] C-contig True | layout <f8, C order converted False | layout bytes 12832008 sha256 65147ce987bed43d73517e43a49655c2920101c09d93f52f9d4f4c4097586706
mouse-479492800-sweep38 pipeline_version [0, 0] sampling_rate np.float64(200000.0) neuron.dt np.float64(5e-06) 0x1.4f8b588e368f1p-18 error None
  stimulus npy sha256 4776ee956d5e11f5e23dc04f0c5cb47e171b0ba149f8f4654a2ce74aaeefa736 bytes 6416132 | dtype <f4 shape [1604001] C-contig True | layout <f4, C order converted False | layout bytes 6416004 sha256 cba6eef033d72335c6d1420a2f1913e36d503386307c3e4250d5bccff65ee998
  voltage npy sha256 8882075bf48af5e2248fb2a5b84888a1753db1bcd616cde8c5051af05080112a bytes 12832136 | dtype <f8 shape [1604001] C-contig True | layout <f8, C order converted False | layout bytes 12832008 sha256 1500b3819efd5c77541d0d873a28bebdf118b71da0657fc0e0f42648d809d3b7
mouse-479492800-sweep40 pipeline_version [0, 0] sampling_rate np.float64(200000.0) neuron.dt np.float64(5e-06) 0x1.4f8b588e368f1p-18 error None
  stimulus npy sha256 e1e19ee0cc704ac59849e1988177c304eedfdf819383e4b34fbeb8fa0afaa439 bytes 4816132 | dtype <f4 shape [1204001] C-contig True | layout <f4, C order converted False | layout bytes 4816004 sha256 6b2ecd51eacc31ac44a243311e8409fa2f0495b09f71d5d551d8855a8f75399b
  voltage npy sha256 b199899a57423beb38b3f541837574014b8938dac193e68f41d98d464a4256f6 bytes 9632136 | dtype <f8 shape [1204001] C-contig True | layout <f8, C order converted False | layout bytes 9632008 sha256 70f630dfd5dddcc7882c54ddb766b6fff7bf9d44d8495907373948ed6c06e130
```

## Manifest (pod, out/small/MANIFEST.sha256: sha256, file, bytes)

```
f4dcfec53452737ccc6afc965713aeeff3aea2d987ec22d0b717b5d1c789e994  apt-needed.txt  26
adc4c43221715385613fea5ce4775529c4a7272ea21d165982e0a2b176eefa67  env-names-after.txt  400
6bb1acf4235150355275801560dec39b1d04397555d594d106b5b5da001b75e2  env-names-before.txt  415
fa2eb35731bb72e6a5367d0af36706df6156c148d6611157870822c69b008e08  env-names-unset.txt  30
3cc5fd33642321a5de2e06883692aa1bc1249fb785a80b7a01fb3b4bd37c740b  fetch-hashes.json  1319
25f3602b5caaf92437be1e76b53698e8d73f14a6c71c2e91c8d5875f923ab29f  git-version.txt  19
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  human-488386504-sweep35-grid_spike_times.npy  128
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  human-488386504-sweep35-interpolated_spike_times.npy  128
87e17873e371c60cf2d42f06c0e649a2a4ecbd234f4ca2bc1222be909d7167aa  human-488386504-sweep35-meta.json  1310
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  human-488386504-sweep35-spike_time_steps.npy  128
ea6c9c1cbdb091353af325b03c6a6a290dd58e060740d144279e815c46421cbf  human-488386504-sweep35-stimulus.npy  1604128
30ff8904a06f952fa950c1561b6ff229d2d82cf224e81977bdc9793cfcee753c  human-488386504-sweep35-voltage.npy  3208128
702ec5068ce2c37b63d610b2784a9da7b791f99ccb721442731c907811a26e40  human-488386504-sweep42-grid_spike_times.npy  632
a0df0c7020349ce0c2e7ecfd88f7a01af698b602a27a4f5bf9b9fcf90b00cb0d  human-488386504-sweep42-interpolated_spike_times.npy  632
55ae571826909a78d9ba82d284ace55b7f4f2bddfe399cbb1997c05793a8cdb3  human-488386504-sweep42-meta.json  1311
b13fd57d80409315d24807401115cf026adc0a6f507eb465d36785567ed4d416  human-488386504-sweep42-spike_time_steps.npy  632
0f30f5cd711941fad9b80133271e9be4f6d3edda4d5839f8dec141e5d96fd720  human-488386504-sweep42-stimulus.npy  1604128
f8eb7fc1c32050ccb42574dd81e54cc978c633fef0f203a220d89f845179fc21  human-488386504-sweep42-voltage.npy  3208128
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  human-488386504-sweep43-grid_spike_times.npy  128
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  human-488386504-sweep43-interpolated_spike_times.npy  128
13fef3c9a3341622bb2ff73fc7c0f253dc562b5c76a315c5b64272a37444a8a4  human-488386504-sweep43-meta.json  1310
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  human-488386504-sweep43-spike_time_steps.npy  128
fe907ffcef6ef17b65a87a0c4c6c13ef7f6e7e6dbe795556a5b67bcfd4f4a4fe  human-488386504-sweep43-stimulus.npy  1204128
d4ec5f4e5cc381206a0c9b1b3cb653b4ee1cc4cb0716b495c4ffdd8ec97f45f1  human-488386504-sweep43-voltage.npy  2408128
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  mouse-479492800-sweep31-grid_spike_times.npy  128
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  mouse-479492800-sweep31-interpolated_spike_times.npy  128
0aa3f13f579e16094bbc38fdc8cb0d502374e7dc27f26522528fdbccd085f814  mouse-479492800-sweep31-meta.json  1316
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  mouse-479492800-sweep31-spike_time_steps.npy  128
aa9042b07e8589a67a4b1df741a0ab5ddcca113e553120f0ca4e1c2a9b3e8c45  mouse-479492800-sweep31-stimulus.npy  6416132
7a15430ee63598c241de3efcad237712f8d9d2ce7c57bf5dac2bf2b2c1796596  mouse-479492800-sweep31-voltage.npy  12832136
841fa305d7622480ecdf73807bc7978014afb959c625ac3d9defec05b09a2e58  mouse-479492800-sweep38-grid_spike_times.npy  496
66c2e4638a9f5f59797e28c048f12ada5828bfb544ec249d7e2caef92773b624  mouse-479492800-sweep38-interpolated_spike_times.npy  496
289508ad91f56ed3fcd61479de32ae65f50f16debe66dda5cc97c807bf31020e  mouse-479492800-sweep38-meta.json  1317
2aa17e40a6dbb62afbbc6a41d11e80f3ce60f11e410ad693aa7ae309325a52e3  mouse-479492800-sweep38-spike_time_steps.npy  496
4776ee956d5e11f5e23dc04f0c5cb47e171b0ba149f8f4654a2ce74aaeefa736  mouse-479492800-sweep38-stimulus.npy  6416132
8882075bf48af5e2248fb2a5b84888a1753db1bcd616cde8c5051af05080112a  mouse-479492800-sweep38-voltage.npy  12832136
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  mouse-479492800-sweep40-grid_spike_times.npy  128
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  mouse-479492800-sweep40-interpolated_spike_times.npy  128
ce60f876b76aede143bddbce12ed08f712c368e4a17a2d2552e11787df8b9da2  mouse-479492800-sweep40-meta.json  1315
fdee2f2368bf2af9c942f32cce9d982e48dfc46889bf923e99bc9ac834a4ba46  mouse-479492800-sweep40-spike_time_steps.npy  128
e1e19ee0cc704ac59849e1988177c304eedfdf819383e4b34fbeb8fa0afaa439  mouse-479492800-sweep40-stimulus.npy  4816132
b199899a57423beb38b3f541837574014b8938dac193e68f41d98d464a4256f6  mouse-479492800-sweep40-voltage.npy  9632136
29b8cefd8d0bcf93cdccff68adb30ae81a329f77bec98fb3d3eea852ba96c1f4  pip-freeze.sha256  96
6f70156344dbe588bf8eecbbbaa5c33eefbef97543edead83aa5bb9f75623e8f  pip-freeze.txt  1720
5b3e43dc38ca01e3f5a7854ba50d4330864b0c1e0f646650b2c78cf072acc366  python-version.txt  14
dd236c02b2a3b262b8c4638d27c3cff7068c83b288fc8b58014cf72bbb3a8e52  sdk-hashes.json  1409
```

## Spend

Attempt 2, pod 6lidhgyc7oumh0, cpu3g 4 vCPU at US$0.16/hour, createdAt 2026-12-10T23:58:20.718Z, deleted by 00:06:15Z: 0.1317 h x US$0.16 = US$ 0.0211.
With attempt 1 (about US$0.040): about US$0.061 in total, ceiling US$2.

## Not done, on purpose

No output was compared with any decider or arm, no spike detected, no voltage summarised, no verdict computed.
out/ is git-ignored (.gitignore beside this file); it holds outputs derived from Allen Institute files.
