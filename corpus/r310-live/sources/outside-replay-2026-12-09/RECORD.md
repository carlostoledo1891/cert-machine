# External review: a replay of the 32/108 release, 9 Dec 2026

Cited as "external review" for now, on the operator's word of 9 Dec; the reviewer is not named until they agree.

- Bundle: Toledo_independent_replay_report_20261209.zip, sha256 f20f7d8177c958ea2baea5b37497fbceb1759e201852f91735770451a04aaa34.
  Its contents are in unpacked/. The covering e-mail is kept privately.
- **G24 (b_check.c) and G27 (c_cover2.c, args 9 7) on the full catalogue.** Their outputs are byte-equal to the
  release's aud2/b_check_full.out and aud2/c_cover2_full.out. I checked this here on 9 Dec against a fresh download
  of the release asset (sha256 2604b88f…0cb5f8).
- **The original programs** (all_low_flags, flags32, cover_a, cover_b) were rerun by the replayer: logs report MATCH=YES.
  I did not check these runs here.
- **Not replayed:**
  - verify_layer.c: the build failed, with no nauty/Traces available.
  - shore_first, high_first: omitted by REPLAY.md.
  - The catalogue census: it rests on the Goedgebeur–Radziszowski count.
- **Premises left standing:** f7=108, f8=97, f9=87, and R(3,8)=28.
