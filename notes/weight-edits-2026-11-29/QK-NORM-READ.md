# Q4 closed: the fused QK-norm-RoPE kernel's weight convention (read 2026-12-01 ~17:25 UTC by the desk)

vLLM tag v0.33.0 = commit 3a4d82f569a9f57054ba81633e9b6c73b34b51fe (GitHub API, refs/tags/v0.33.0).

- `vllm/model_executor/models/qwen3_5.py` line 82 imports `Qwen3NextAttention`; line 158 builds every full-attention
  layer from it.
- `vllm/model_executor/models/qwen3_next.py` lines 370–371: `q_norm`, `k_norm` are `GemmaRMSNorm` (x·(1 + w)).
  Lines 388–393: the fused path is taken when the output gate is on, RoPE is NeoX-style, CUDA, bf16/fp16. Lines
  415–427: `fused_qk_rmsnorm_rope_gate(q_gate, k, self.q_norm.weight, self.k_norm.weight, …, norm_beta=1.0, …)`.
- `vllm/model_executor/layers/fused_qk_norm_rope.py` lines 70, 92, 95–96: every weight entry is loaded as
  `tl.load(w_ptr + …).to(tl.float32) + norm_beta`, then multiplies `x · inv_rms`. Line 168: "norm_beta: scalar added to
  the RMSNorm weight".

So the fused kernel computes x·inv_rms·(w + 1.0), the same Gemma-style convention as the eager path. family.py's
`gain_scale` rule for q_norm / k_norm, y = rne(s(1 + x) − 1), scales the effective gain by s on both paths.
q_norm and k_norm candidates are admissible; the PREREG gap line about the unread kernel becomes this reading.

## The other norm targets (read 2026-12-01 ~18:20 UTC, same tag 3a4d82f5…)

- **input_layernorm, post_attention_layernorm, the final norm** — `qwen3_5.py` line 49 imports `GemmaRMSNorm as
  Qwen3_5RMSNorm`; lines 188, 191, 276 build them. `layers/layernorm.py` lines 143–181: `GemmaRMSNorm.forward_native`
  sets `weight = self.weight.float() + 1.0` (line 171) and passes it to `rms_norm` / `fused_add_rms_norm`;
  `forward_cuda` (176–181) returns `forward_native`. So x·(1 + w) on CUDA too; the +1 is applied before any fused op
  sees the weight. family.py's Gemma rule holds.
- **linear_attn.norm** — `layers/mamba/gdn/qwen_gdn_linear_attn.py` lines 666–673 build `RMSNormGated(head_v_dim,
  norm_before_gate=True)`; `layers/layernorm.py` initialises its weight to ones (line ~346) and `forward_cuda` calls
  `fla_rms_norm_gated(…, self.weight, …)` → `third_party/flash_linear_attention/ops/layernorm_guard.py` line 154
  loads w raw and line 165 computes `y = x_hat * w`. Plain x·w. family.py's plain rule y = rne(s·x) holds.
  The fused path `qwen_gdn_attention_core_fused_norm_packed` (gdn lines 1151–1165) runs only with a speculative
  config (lines 725–727); S32/S82 serve no speculative decoding, so it is never taken.

Every F0 target now has a file-and-line reading: dt_bias and A_log (Phase A), the Gemma norms and q/k norms, and
the gated norm. All F0 targets are admissible.
