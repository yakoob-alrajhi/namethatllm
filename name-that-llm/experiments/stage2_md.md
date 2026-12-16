### Stage 2 experiments in this notebook, with hypotheses
These three runs were chosen after a pre-study that repeated each candidate with 3 seeds on the same fixed validation split.
One seed can move validation balanced accuracy by up to 5 points here, so single runs were not trusted.

| Run | Change from baseline | Hypothesis | 3-seed mean val. balanced accuracy (pre-study) |
|---|---|---|---|
| `baseline` | — | — | 21.6% |
| `vocab_1000` | `max_vocab` 30,000 → 1,000 | Validation prompts are unseen topics. Rare words mostly name the topic, so dropping them should make the CNN focus on style (function words, punctuation, quote and dash types) and overfit less. It also cuts parameters about 5×. | 23.1% |
| `kernels_1to5` | `kernel_sizes` (3,4,5) → (1,2,3,4,5) | Single tokens and pairs, such as `—` or `’ s`, carry style, and 3–5-token windows can miss them. | 23.0% (single seed, batch 1) |
| `vocab_1000_kernels_1to5` | both changes, after testing each alone | The two changes address different issues, so they may add up. | **24.7%** |

Other candidates in the pre-study, none of which beat the combination: 64-dim embeddings 21.0%, dropout 0.5 22.1%,
label smoothing 0.1 22.9%, 256 filters 23.9%, lowercasing 23.9%, learning rate 2e-3/3e-3, batch size 32 and weight decay 1e-2, all within noise.
`fit_run` now reads the optional keys `max_vocab`, `embed_dim`, `num_filters`, `kernel_sizes` and `label_smoothing`.
A missing key keeps the baseline setting, so the baseline run is unchanged.
