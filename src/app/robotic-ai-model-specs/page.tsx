"use client";

import React from "react";

/* ── types ────────────────────────────────────────────────────────── */
type ModelKey = "pi0" | "pi05" | "pi06" | "piStar06" | "pi07" | "pi1";

interface Model {
  key: ModelKey;
  name: string;
  display: React.ReactNode;
  year: string;
  tagline: string;
  tooltip?: string;
  size: React.ReactNode;
  keyIdeas: React.ReactNode;
  contributions: React.ReactNode;
  results: React.ReactNode;
  diff: React.ReactNode;
  appendix: React.ReactNode;
}

/* ── model data ───────────────────────────────────────────────────── */
const MODELS: Model[] = [
  {
    key: "pi0",
    name: "pi0",
    display: <>π<sub>0</sub></>,
    year: "2024",
    tagline: "Foundation paper",
    size: (
      <>
        <strong>3.3B</strong>: PaliGemma 3B (SigLIP 400M + Gemma 2B) + 300M action expert
      </>
    ),
    keyIdeas: (
      <>
        VLM + separate action expert MoE branch; <strong>conditional flow matching</strong> for continuous action chunks (H=50, 10 integration steps, 50&nbsp;Hz); cross-embodiment pre-training
      </>
    ),
    contributions: (
      <>
        First flow-matching VLA with high-frequency chunks; pre-training/post-training recipe analogous to LLMs; ~10,000 hours, the largest robot experiment at the time
      </>
    ),
    results: (
      <>
        Beat OpenVLA/Octo by large margins on shirt folding, bussing, bagging. Fine-tuning needed for laundry/boxes.
        <br />
        <em>Shortcomings:</em> not all tasks work reliably, data composition unclear, positive transfer to navigation/locomotion unexplored, language following relies on sub-task decomposition.
      </>
    ),
    diff: <>Foundation paper.</>,
    appendix: (
      <>
        Blockwise causal mask with 3 blocks ([images+text], [state], [noisy actions]). Action expert: width=1024, mlp_dim=4096. Beta(1.5,1) timestep with s=0.999 (up to 1,000 integration steps). <strong>Temporal ensembling was tried and hurt performance</strong>; chunks executed open-loop. 73&nbsp;ms onboard / 86&nbsp;ms off-board on RTX&nbsp;4090. <em>openpi config:</em> action space padded to 32 dims, max_token_len=48, continuous state input, z-score action norm.
      </>
    ),
  },
  {
    key: "pi05",
    name: "pi0.5",
    display: <>π<sub>0.5</sub></>,
    year: "2025",
    tagline: "Generalize to new homes",
    size: (
      <>
        SigLIP 400M + Gemma 2.6B + 300M action expert. Two-stage: pre-train 280k steps (discrete only) → post-train 80k steps (adds flow matching).
      </>
    ),
    keyIdeas: (
      <>
        <strong>Heterogeneous co-training</strong>: mobile (~400&nbsp;h, ~2.4% of pre-training mixture), non-mobile diverse env (ME), lab cross-embod (CE), high-level subtask (HL), verbal instructions (VI), web data (WD). <strong>Hierarchical inference in one unified model</strong>. <strong>Hybrid training</strong>: FAST discrete tokens in pre-training, flow matching in post-training.
      </>
    ),
    contributions: (
      <>
        First end-to-end system doing 10–15&nbsp;min dexterous tasks <strong>in entirely new homes</strong>. Co-training recipe: each ablation hurts. 104-location model matches one trained directly on test homes.
      </>
    ),
    results: (
      <>
        Strong on dishes-in-sink, items-in-drawer, laundry, make-bed in 3 real unseen homes.
        <br />
        <em>Shortcomings:</em> persistent challenges with unfamiliar affordances (weird handles, hard-to-open cabinets), partial observability (arm occluding spill), high-level inference loops (open/close drawer repeatedly), only simple prompts, modest context window.
      </>
    ),
    diff: (
      <>
        Hierarchical inference <strong>in the same model</strong> (π<sub>0</sub> used external VLM). Introduced FAST + hybrid training (π<sub>0</sub> was pure flow matching). Mobile-manipulation focus. Web co-training. Verbal instruction demos as novel supervision modality.
      </>
    ),
    appendix: (
      <>
        Action expert tokens do NOT attend to FAST tokens (avoids info leakage between two action representations). Adaptive RMSNorm for τ injection (vs. input fusion in π<sub>0</sub>). α=10.0 post-training. Image aug: crop 0.95×, rotate ±5°, color jitter. <em>openpi config:</em> max_token_len=200 (vs 48 for π<sub>0</sub>), discrete state token input, quantile action norm, action_horizon=50. Uses the <strong>same gemma_2b backbone variant as π<sub>0</sub></strong> (the &ldquo;2.6B&rdquo; is the actual param count of nominal Gemma-2B) + gemma_300m action expert; backbone/expert sizes are not stated in the π<sub>0.5</sub> paper itself.
      </>
    ),
  },
  {
    key: "pi06",
    name: "pi0.6",
    display: <>π<sub>0.6</sub> <span style={{ color: "#9C9A93" }}>/</span> π*<sub>0.6</sub></>,
    year: "Nov 2025",
    tagline: "Specialist-level out of the box + RECAP RL recipe",
    tooltip:
      "Two separate papers, same policy architecture. π0.6 (Nov 17) is the base model trained with supervised KI. π*0.6 (Nov 19) takes π0.6's weights and further trains them with RECAP: offline RL pre-train → SFT → iterative rollouts + interventions, plus a training-only 670M value function. Different checkpoints, but one release cycle.",
    size: (
      <>
        SigLIP 400M + <strong>Gemma 3 4B</strong> + <strong>860M action expert</strong> (same depth as backbone).
        <br />
        π*<sub>0.6</sub> adds a separate <strong>670M distributional value function</strong> (Gemma 3 + SigLIP 400M, 201 value bins) for RL; identical policy architecture.
      </>
    ),
    keyIdeas: (
      <>
        <strong>π<sub>0.6</sub> (base):</strong> Keep π<sub>0.5</sub> hierarchy. Bigger backbone + bigger action expert. <strong>Metadata conditioning</strong> in the prompt. Full <strong>Knowledge Insulation (KI)</strong> training: VLM predicts FAST tokens, action expert predicts continuous actions, <strong>stop-gradient</strong> prevents action-expert gradients flowing into the VLM. Up to 4 images at 448×448.
        <br /><br />
        <strong>π*<sub>0.6</sub> (RECAP RL on top):</strong> adds binarized advantage indicator I<sub>t</sub> to the prompt (CFGRL-style). (1) Train a multi-task value function via cross-entropy on discretized MC returns. (2) Per-task threshold ε<sub>ℓ</sub> at ~30–40th percentile. (3) Offline RL pre-train → SFT → iterate: autonomous rollouts + HG-DAgger interventions → retrain value + policy. (4) Sparse reward: −1 per step, −C<sub>fail</sub> on failure, 0 on success; value = expected negative steps-to-completion.
      </>
    ),
    contributions: (
      <>
        <strong>π<sub>0.6</sub>:</strong> specialist-level out-of-box performance <strong>without task-specific fine-tuning</strong>. Folds laundry reliably + fully assembles boxes 20% out of box (previously needed fine-tuning for non-zero success). ~2× throughput vs π<sub>0.5</sub>. 63&nbsp;ms/chunk on single H100.
        <br /><br />
        <strong>π*<sub>0.6</sub>:</strong> first general RL recipe that scales to large flow-matching VLAs via advantage conditioning. Handles good + bad data together. <strong>&gt;2× throughput, ~2× failure reduction</strong> on hardest tasks. 13&nbsp;h continuous espresso, factory-grade box assembly. Beats AWR and PPO baselines.
      </>
    ),
    results: (
      <>
        <strong>π<sub>0.6</sub>:</strong> big gains on shirt/laundry folding, box assembly, table bussing, mobile tasks, generalization benchmarks. <em>Shortcomings:</em> still relies on fine-tuning for some specialists; card doesn&apos;t deeply analyze failure modes.
        <br /><br />
        <strong>π*<sub>0.6</sub>:</strong> espresso, box assembly, laundry all reach 90%+. <em>Shortcomings:</em> not fully autonomous, needing human reward labels, interventions, resets. Naive exploration. Iterated offline RL (not concurrent online). Corrections don&apos;t fix overall speed or subtle behaviors. MC on-policy value, which could benefit from off-policy Q-learning.
      </>
    ),
    diff: (
      <>
        <strong>π<sub>0.6</sub> vs π<sub>0.5</sub>:</strong> Gemma 2.6B → 4B. Action expert 300M → 860M (~3×). Metadata conditioning. Full KI recipe.
        <br />
        <strong>π*<sub>0.6</sub> vs π<sub>0.6</sub>:</strong> adds advantage indicator token in the prompt + 670M value function + full RL training loop (offline RL pre-train → SFT → K iterations of rollouts + retraining). Policy architecture identical; different checkpoint produces task-specific RL specialists.
      </>
    ),
    appendix: (
      <>
        <strong>π<sub>0.6</sub> card:</strong> no formal appendix (4-page card). Image tokens bidirectional, text tokens now causal.
        <br /><br />
        <strong>π*<sub>0.6</sub>:</strong> advantage dropout 30% for test-time CFG. β ∈ [1.5, 2.5]; high β pushes actions to support boundaries (aggressive). PPO baseline needed SPO-style constraint with η=0.01 for stability. Detailed flow-matching ELBO decomposition (AR + diffusion). Data per task: T-shirt laundry uses autonomous-only data (no corrections); diverse laundry uses 450 autonomous + 287 correction eps; box assembly uses 600 autonomous + 360 correction eps/iter on 3 robots; cafe uses 414 autonomous + 429 correction eps.
      </>
    ),
  },
  {
    key: "pi07",
    name: "pi0.7",
    display: <>π<sub>0.7</sub></>,
    year: "2026",
    tagline: "Compositional generalization",
    size: (
      <>
        ~5B: Gemma 3 4B + 400M SigLIP + <strong>860M action expert</strong> + <strong>MEM video history encoder</strong> (6 history frames @ 1s stride, compressed to single-frame token count). Up to 4 cameras + up to 3 subgoal images @ 448×448. Separate <strong>14B BAGEL-initialized world model</strong> for subgoal generation.
      </>
    ),
    keyIdeas: (
      <>
        <strong>Diverse prompt conditioning</strong>: detailed language + subtask ℓ̂ + multi-view subgoal images + metadata (speed/quality/mistake flag) + control mode. Each component randomly dropped during training → flexible inference.
        <br />
        <strong>Language coaching</strong>: humans give step-by-step instructions to teach new long-horizon tasks without action data, then distill into a high-level policy.
        <br />
        Train on much more diverse data including <strong>suboptimal autonomous rollouts (incl. π*<sub>0.6</sub> RL training data)</strong>, failures, egocentric human video. Subgoals refreshed on subtask change or every 4s.
      </>
    ),
    contributions: (
      <>
        Strong signs of <strong>compositional generalization</strong>, the &ldquo;grand challenge&rdquo;.
        <br />
        (1) Out-of-box specialist-level dexterity matching π*<sub>0.6</sub> RL specialists, no RL or fine-tuning needed.
        <br />
        (2) <strong>Zero-shot cross-embodiment transfer</strong>: folds t-shirts on bimanual UR5e (never trained for this), matching expert teleoperators (85.6%/80% vs 90.9%/80.6%).
        <br />
        (3) Discovers new manipulation strategies suited to target embodiment (vertical grasps on UR5e).
        <br />
        (4) New short-horizon tasks out of box.
        <br />
        (5) New long-horizon tasks via coaching → autonomous distillation.
        <br />
        (6) Breaks dataset biases (reverse bussing).
      </>
    ),
    results: (
      <>
        Seen tasks often &gt;90%; unseen tasks / novel embodiment combos 60–80%. Mixed-quality data scaling: <strong>without metadata, more/noisier data hurts; with metadata it keeps improving</strong>.
        <br />
        <em>Shortcomings:</em> unseen success rate still well below in-dist. Very hard to define what&apos;s &ldquo;truly unseen&rdquo; in such a diverse dataset. World model inference is expensive (1.25&nbsp;s/subgoal with 4×H100 + 8-bit + SageAttention). Only manipulation, no navigation/locomotion claims.
      </>
    ),
    diff: (
      <>
        Multi-modal prompt (language + subgoals + metadata + control mode). MEM memory encoder. Separate BAGEL-based world model. Egocentric human video + suboptimal autonomous data + π*<sub>0.6</sub> RL rollouts in training. Training-time RTC for latency tolerance. Emphasis on steerability and emergent generalization rather than pure throughput/robustness.
      </>
    ),
    appendix: (
      <>
        Subgoal sampling: 25% of examples have subgoal images; within those, 25% use end-of-segment, 75% sample 0–4s ahead uniformly. Subtask instruction dropped 30% when image is present. Metadata dropped 15% entirely; each component +5% individually. State uses <strong>linear projection, not text tokenization</strong> (change from π<sub>0.6</sub>). Minimal variant: 38&nbsp;ms/chunk on single H100; 127&nbsp;ms with MEM + subgoal. World model: 4×H100 tensor-parallel, 8-bit matmuls, SageAttention → 1.25&nbsp;s per subgoal, 25 denoising steps. Ablation on <strong>prior models</strong> (π<sub>0.5</sub>, π<sub>0.6</sub>): EE control showed no substantial advantage over joint control on cross-embodiment tasks, so main cross-embodiment experiments use joint-space control.
      </>
    ),
  },
  {
    key: "pi1",
    name: "pi1",
    display: <>π<sub>1</sub></>,
    year: "Dec 2026",
    tagline: "Action-native pre-training + multi-level reasoning",
    size: (
      <>
        <strong>8B</strong> VLM: Qwen3 8B (language-only) + in-house ViT-g/16 vision encoder <strong>trained from scratch</strong>. Separate <strong>generation expert</strong> (actions + future video) and <strong>value expert</strong> (V + Q), both attending to the backbone&apos;s KV cache; expert sizes and total not stated.
      </>
    ),
    keyIdeas: (
      <>
        <strong>Action-native pre-training</strong>: starts from a text-only LLM instead of a pretrained VLM, and learns vision and action jointly in one run on internet data, egocentric human video and robot data.
        <br />
        <strong>Joint action + video generation expert</strong>: flow matching on action chunks and future video latents. Video tokens attend to actions, never the reverse, so video is skipped at inference. KI stop-gradient kept.
        <br />
        <strong>RL inside pre-training</strong>: value expert learns V and Q alongside the policy, which is conditioned on a <strong>continuous advantage quantile</strong> q ∈ [0, 1].
        <br />
        <strong>Multi-level reasoning</strong>: memory + plan, task-level reasoning (every 1–2&nbsp;s) and motion-level reasoning (every ~250&nbsp;ms), run asynchronously with action prediction.
      </>
    ),
    contributions: (
      <>
        (1) <strong>50% task-progress horizon of 6&nbsp;min 53&nbsp;s</strong> on unseen tasks in unseen environments, vs 39&nbsp;s for π<sub>0.7</sub> and 8&nbsp;s for π<sub>0.5</sub> (measured in expert teleop time).
        <br />
        (2) ~3.1× the throughput of π<sub>0.7</sub> (30.6 vs 9.9 successes/hour).
        <br />
        (3) <strong>Zero-shot transfer to unseen robots</strong>: 95% vs 31% average task progress on 2 real platforms, 70% vs 5% on 8 simulated ones (π<sub>1</sub> with thinking vs π<sub>0.7</sub>).
        <br />
        (4) Also a capable general VLM: 5th of 7 models on average over 56 benchmarks, ahead of Qwen3.6-27B.
        <br />
        (5) New evaluation protocol: 300+ generated tasks across 8 unseen environments, 600+ hours of robot evaluation.
      </>
    ),
    results: (
      <>
        After fine-tuning, beats π<sub>0.7</sub> on all six long-horizon tasks: groceries 76% vs 44%, dish 77% vs 21%, laundry 61% vs 39%, kitting 92% vs 55%, wire harness 52% vs 22%, espresso pull-time error 2.1&nbsp;s vs 11.4&nbsp;s.
        <br />
        <em>Shortcomings:</em> progress falls with duration (78–95% per environment under 30&nbsp;s, 24–67% at 3–32&nbsp;min) and some short tasks still fail. Cross-embodiment transfer only shown on simple tasks; long-horizon dexterous transfer remains open. Trails frontier models on open-ended part/region grounding. Multi-hour autonomy still needs continual learning, longer memory and better recovery. Data volume and expert sizes undisclosed.
      </>
    ),
    diff: (
      <>
        Gemma 3 4B + SigLIP → <strong>Qwen3 8B language-only LLM + own ViT</strong>. Action expert → joint action + video generation expert. No separate world model: future video is a <strong>training-only loss</strong>, and planning happens in text rather than subgoal images. Subtask prediction → explicit task- and motion-level reasoning with a text plan and object memory. RL moves into pre-training: binary advantage indicator (π*<sub>0.6</sub>) → continuous quantile, separate value model → value expert on the shared backbone.
      </>
    ),
    appendix: (
      <>
        No appendix in the paper. ViT objectives: contrastive + captioning, ℓ1 action prediction + action contrastive, box/keypoint grounding, dense heads (depth, surface normals, segmentation). Frozen video VAE; video self-flow as auxiliary loss. Decoupled noise schedules: π<sub>0</sub>&apos;s Beta schedule for actions, heavily noise-skewed for video. mRoPE with learned per-view embeddings, so dropping a camera or changing chunk length leaves other positions unchanged. A reasoning-effort token switches between fast and slow steps; DFlash speculative decoding. <strong>Ablations (longer-horizon, successes/hour)</strong>: full 9.8, no reasoning 6.5, Qwen3-VL base instead of action-native 3.4. On shorter tasks, removing video co-training or advantage conditioning also hurts (49.9 → 44.0 / 44.8).
      </>
    ),
  },
];

/* ── row definitions ──────────────────────────────────────────────── */
const ROWS: { label: string; field: keyof Pick<Model, "size" | "keyIdeas" | "contributions" | "results" | "diff" | "appendix"> }[] = [
  { label: "Size",                   field: "size" },
  { label: "Key ideas",              field: "keyIdeas" },
  { label: "Core contributions",     field: "contributions" },
  { label: "Results & shortcomings", field: "results" },
  { label: "Diff vs prev",           field: "diff" },
  { label: "Appendix",               field: "appendix" },
];

/* ── parameter table data ─────────────────────────────────────────── */
type ParamSection = {
  section: string;
  rows: { label: string; values: (string | React.ReactNode)[] }[];
};

const NS = <span className="pm-ns">not stated</span>;

const RL = (label: string) => <span className="pm-rl-tag">π*<sub>0.6</sub>:</span>;

const PARAM_TABLE: ParamSection[] = [
  {
    section: "Architecture",
    rows: [
      { label: "Total params",            values: ["3.3B",                                                   "400M + 2.6B + 300M (total not stated)",                                  <>400M + 4B + 860M (total not stated). {RL("")} + 670M value function</>,                                                                                                                                                                                                                   "~5B + separate 14B world model", "8B VLM backbone + generation expert + value expert (expert sizes and total not stated)"] },
      { label: "VLM backbone",            values: [<>PaliGemma 3B (SigLIP 400M + Gemma 2B)</>,               <>SigLIP 400M + Gemma 2.6B</>,                                             <>Gemma 3 4B (policy). {RL("")} value function uses same Gemma 3 + SigLIP 400M architecture</>,                                                                                                                                                                          <>Gemma 3 4B (incl. 400M SigLIP)</>, "Qwen3 8B (language-only init) + in-house ViT-g/16 trained from scratch; no pretrained VLM"] },
      { label: "Action expert",           values: ["300M",                                                   "300M",                                                                    "860M (same depth as backbone); identical in π*0.6",                                                                                                                                                                                                                        "860M", <>{NS}. Joint action + video generation expert, trained from scratch</>] },
      { label: "Action expert config",    values: ["width=1024, mlp_dim=4096",                                "width=1024, mlp_dim=4096",                                                NS,                                                                                                                                                                                                                                                                          NS, NS] },
      { label: "Image resolution",        values: ["224×224",                                                "224×224",                                                                 "448×448",                                                                                                                                                                                                                                                                   "448×448 (VAE inputs 512×384 in WM)", <>variable (NaViT-style packing); exact sizes {NS}</>] },
      { label: "Max cameras",             values: ["2–3 per robot",                                          "up to 4 (front/back/2× wrist)",                                           <>up to 4 (base/2× wrist/optional back). {RL("")} experiments use 3 (base + 2× wrist) on static bimanual</>,                                                                                                                                                              "up to 4 + up to 3 subgoal images", <>{NS} (multi-view input)</>] },
      { label: "History frames",          values: ["–",                                                      "–",                                                                       "–",                                                                                                                                                                                                                                                                         "6 @ 1s stride (MEM encoder)", "6 @ 1 Hz (current + 5 preceding), sliding-window attention with rolling cache"] },
      { label: "State encoding",          values: ["linear projection",                                      "discretized text tokens",                                                 "discretized text tokens",                                                                                                                                                                                                                                                    "linear projection", NS] },
      { label: "Attention pattern",       values: ["blockwise causal, 3 blocks: [images+text] [state] [actions]", "prefix mask on images/prompt/state; FAST causal on prefix + prior FAST; action expert bidir on prefix, no attend to FAST", <>bidir images, causal text, bidir action tokens. {RL("")} adds advantage indicator token in prompt</>,                                                                                                                                                                        "block-causal: obs + subgoal bidir within; goal images attend obs; text causal", "generation + value experts attend to VLM KV cache; future-video tokens attend to actions, not vice versa; sliding window over image history, with prompt/metadata/advantage always visible"] },
      { label: "Action chunk length",     values: ["50 (H=50 in paper)",                                     "50 (openpi action_horizon=50; H not separately stated in π0.5 paper)",     NS,                                                                                                                                                                                                                                                                          "50 (exec 15–25 steps per chunk)", NS] },
      { label: "Control frequency",       values: ["up to 50 Hz (20 Hz on UR5e/Franka)",                     "50 Hz",                                                                   <>{NS}. {RL("")} experiments: 50 Hz (static bimanual, joint)</>,                                                                                                                                                                                                                                "50 Hz (20 Hz on UR5e)", NS] },
    ],
  },
  {
    section: "Training recipe",
    rows: [
      { label: "Objective",               values: ["conditional flow matching",                              "hybrid: FAST tokens (pre) + flow matching (post)",                        <>Knowledge Insulation (FAST in VLM, flow in action expert, stop-grad). {RL("")} adds advantage-conditioned policy (CFGRL-style)</>,                                                                                                                                             "KI + diverse prompt dropout", "KI: discretized action tokens in VLM + flow matching on actions and future video latents in generation expert (stop-grad); conditioned on advantage quantile"] },
      { label: "Future-video co-training", values: ["–", "–", "–", "–", "future video latents (frozen VAE) flow-matched in the generation expert alongside actions; training only. Video self-flow as auxiliary loss"] },
      { label: "Stages",                  values: ["pre-train + task-specific post-train",                   "pre-train 280k (discrete only, α=0) + post-train 80k (adds flow, α=10)", <>single-stage KI. {RL("")}: offline RL pre-train → SFT → K iterations of {"{"} collect data, retrain V, retrain π {"}"}</>,                                                                                                                                                NS, "single joint pre-training run from a text-only LLM (vision, action, video, value); step counts not stated. Fine-tuned for the six long-horizon tasks"] },
      { label: "Timestep distribution",   values: [<>Beta((s−τ)/s; 1.5, 1), s=0.999</>,                      "same as π0",                                                              NS,                                                                                                                                                                                                                                                                          NS, "actions: same as π0; future video: separate, heavily noise-skewed schedule (parameters not stated)"] },
      { label: "Timestep injection",      values: ["MLP fused into action token embedding",                  "separate MLP + adaptive RMSNorm per layer",                               NS,                                                                                                                                                                                                                                                                          "adaptive RMSNorm", "one shared time projection + zero-init per-layer offsets, into every RMSNorm"] },
      { label: "Loss weight α (post)",    values: ["–",                                                      "10.0",                                                                    "–",                                                                                                                                                                                                                                                                         "–", NS] },
      { label: "Image augmentation",      values: [<>RandomCrop 0.95×, Rotate ±5° (non-wrist cams), ColorJitter(0.3/0.4/0.5 brightness/contrast/saturation), shared openpi <code>preprocess_observation</code></>, "same shared openpi pipeline as π0 (crop/rotate non-wrist only, jitter all images)", NS,                                                                                                                                                                                                                                                                          NS, NS] },
      { label: "Action normalization",    values: ["z-score (mean/std) per dim, openpi default",            "[−1, 1] via 1/99% quantile per dim",                                      NS,                                                                                                                                                                                                                                                                          NS, NS] },
    ],
  },
  {
    section: "Data",
    rows: [
      { label: "Own robot data",          values: ["~10,000 h / 903M timesteps / 7 robot configs / 68 tasks", "~400 h mobile manipulation (2.4% of pre-training mixture) + diverse non-mobile + lab cross-embodiment", <>&ldquo;largely inherits&rdquo; π0.5 composition. {RL("")} adds on-policy rollouts per task: diverse laundry (450 auto + 287 correction), box (600 auto + 360 correction / iter on 3 robots), cafe (414 auto + 429 correction); T-shirt laundry is auto-only</>, "demonstrations + autonomous rollouts (incl. π*0.6 RL data) + failures + egocentric human video", <>volume {NS}. Robot demonstrations (incl. suboptimal) + autonomous rollouts + egocentric human video</>] },
      { label: "External data",           values: ["OXE (9.1%), Bridge v2, DROID",                           "OXE + multimodal web",                                                    "same as π0.5 (per card)",                                                                                                                                                                                                                                                   "same + open-source image-editing + open video datasets (for world model)", "internet data (datasets not named)"] },
      { label: "Web co-training tasks",   values: ["–",                                                      "captioning, VQA, object localization (bounding box / keypoint)",          "bounding box + keypoint prediction + general multi-modal web",                                                                                                                                                                                                              "same + video captioning (robot + web)", "general vision-language + language tasks (not itemized); vision encoder also trained on bounding box / keypoint, depth, surface normal and segmentation targets"] },
      { label: "Metadata in prompt",      values: ["–",                                                      "–",                                                                       <>&ldquo;conditioning metadata&rdquo; in prompt (content not specified in card). {RL("")} adds binarized advantage indicator I<sub>t</sub></>,                                                                                                                                       <>overall speed (500-step bins, e.g. &ldquo;2000&rdquo;) + quality (1–5) + mistake (bool) + control mode (joint/ee)</>, <>quality + speed (optional) + continuous advantage quantile q ∈ [0, 1]</>] },
      { label: "Language supervision",    values: ["task names + ~2s segment annotations",                   "+ high-level subtask labels + verbal instructions",                      NS,                                                                                                                                                                                                                                                                          "+ more detailed language + step-by-step human coaching", "+ task-level and motion-level reasoning traces (motion-level also from egocentric video)"] },
    ],
  },
  {
    section: "Inference",
    rows: [
      { label: "Denoising steps",         values: ["10",                                                     "10",                                                                      "5",                                                                                                                                                                                                                                                                         "5", NS] },
      { label: "Chunk execution",         values: [<>open-loop; inference every 0.8&nbsp;s at 20&nbsp;Hz (after 16 actions) / every 0.5&nbsp;s at 50&nbsp;Hz (after 25 actions); temporal ensembling was tried and hurt performance</>, NS, NS,                                                                                                                                                                                                                                                                                                                     "async with training-time RTC (0–12 step delay, up to 240 ms on 50 Hz robot)", <>async: task-level reasoning every 1–2&nbsp;s, motion-level every ~250&nbsp;ms, actions at a higher rate; steps executed per chunk {NS}</>] },
      { label: "Inference-time reasoning", values: ["– (external VLM for high-level subtasks)", "high-level subtask prediction in the same model", "same hierarchy as π0.5", "subtask prediction + generated visual subgoals", "text reasoning at two levels: task-level (progress check, plan + object memory, next subtask) and motion-level (contacts, per-hand motion). Reasoning-effort token picks fast vs slow steps; DFlash speculative decoding"] },
      { label: "Latency",                 values: ["73 ms onboard / 86 ms off-board (RTX 4090, 3 cams)",     NS,                                                                        "63 ms on single H100 (3 cams, 5 denoising steps)",                                                                                                                                                                                                                          "38 ms minimal variant / 127 ms w/ MEM + subgoals (single H100)", <>{NS} for action chunks. VLM question answering: 77&nbsp;ms median (hardware not stated)</>] },
      { label: "Classifier-free guidance",values: ["–",                                                      "–",                                                                       <>– for π<sub>0.6</sub>. {RL("")} β ∈ [1.5, 2.5] on episode metadata</>,                                                                                                                                                                                                      <>β ∈ {"{"}1.3, 1.7, 2.2{"}"} (moderate values) on any part of prompt</>, <>{NS}. Steered by the advantage quantile: q → 1 near-optimal, q = 0 plain behavior cloning</>] },
    ],
  },
  {
    section: "RL (π*0.6, π1) / world model (π0.7)",
    rows: [
      { label: "Value function",          values: ["–",                                                      "–",                                                                       <>{RL("")} 670M VLM (Gemma 3 + SigLIP 400M) + value head, 201 discretized return bins, co-trained on web data</>,                                                                                                                                                              "–", "value expert on the shared VLM backbone, trained jointly with the policy; learns V and Q with a distributional TD loss (size and bins not stated)"] },
      { label: "Reward",                  values: ["–",                                                      "–",                                                                       <>{RL("")} r<sub>t</sub> = 0 (success step T) / −C<sub>fail</sub> (fail step T) / −1 otherwise; value normalized to [−1, 0] per task</>,                                                                                                                                    "–", NS] },
      { label: "Advantage estimation",    values: ["–",                                                      "–",                                                                       <>{RL("")} N=50 step lookahead (post-train); full trajectory T-step (pre-train)</>,                                                                                                                                                                                           "–", "from V and Q, as a quantile relative to other actions in the same state; computed on the fly during training"] },
      { label: "Advantage threshold ε_ℓ", values: ["–",                                                      "–",                                                                       <>{RL("")} ~30th percentile (pre-train) / ~40th (fine-tune) / 10th (strict T-shirt task)</>,                                                                                                                                                                                   "–", "– (continuous quantile, no binary cutoff)"] },
      { label: "Advantage dropout",       values: ["–",                                                      "–",                                                                       <>{RL("")} 30% (enables test-time CFG)</>,                                                                                                                                                                                                                                    "–", NS] },
      { label: "World model",             values: ["–",                                                      "–",                                                                       "–",                                                                                                                                                                                                                                                                         "14B BAGEL-init (7B LLM backbone + 7B generation backbone, ViT 448×336, VAE 512×384), 25 denoising steps, 1.25 s/subgoal on 4× H100 w/ 8-bit matmuls + SageAttention", "– (no separate world model; future video is a training-only loss in the generation expert)"] },
      { label: "Subgoal sampling",        values: ["–",                                                      "–",                                                                       "–",                                                                                                                                                                                                                                                                         "25% of training examples include subgoal images; within those, 25% use end-of-segment, 75% sample uniformly 0–4 s ahead. Subgoals refreshed every Δ=4 s or on subtask change.", "–"] },
      { label: "Prompt dropout (π0.7)",   values: ["–",                                                      "–",                                                                       "–",                                                                                                                                                                                                                                                                         "subtask instruction: 30% (when image present) · entire metadata: 15% · each metadata component: +5% · history frames: 30% · rear view: 30%", NS] },
    ],
  },
];

/* ── high-level overview (cross-paradigm) ─────────────────────────── */
type ModelType = "chunk" | "diffusion" | "vla" | "world" | "wam";

const TYPE_META: Record<ModelType, { label: string; blurb: string }> = {
  chunk:     { label: "Action-chunking imitation", blurb: "Transformer predicts a chunk of future actions; generative head is a CVAE. Trained from scratch per task, no language." },
  diffusion: { label: "Diffusion visuomotor policy", blurb: "Action distribution modelled as a denoising diffusion process. Trained from scratch per task, no language." },
  vla:       { label: "Vision-Language-Action", blurb: "Typically initialized from a pretrained vision-language model; language-conditioned; trained across embodiments." },
  world:     { label: "VLA + world model", blurb: "A VLA paired with a generative world model that predicts visual subgoals to plan over." },
  wam:       { label: "World Action Model", blurb: "Grounded in a pretrained video-generation model: predicts the future as video and derives actions via inverse dynamics: dream the future, then act." },
};

const OVERVIEW_FIELDS: { key: string; label: string }[] = [
  { key: "origin",         label: "Year · origin" },
  { key: "params",         label: "Params" },
  { key: "backbone",       label: "Perception backbone" },
  { key: "imageInput",     label: "Image input size" },
  { key: "actionRep",      label: "Action representation" },
  { key: "chunk",          label: "Action chunk (H)" },
  { key: "language",       label: "Language-conditioned" },
  { key: "crossEmbod",     label: "Cross-embodiment" },
  { key: "controlHz",      label: "Control freq" },
  { key: "inference",      label: "Inference" },
  { key: "data",           label: "Training data" },
  { key: "generalization", label: "Generalization scope" },
  { key: "contribution",   label: "Key contribution" },
];

interface OverviewModel {
  key: string;
  display: React.ReactNode;
  family: string;
  type: ModelType;
  typeNote?: string;
  specs: Record<string, React.ReactNode>;
}

const OVERVIEW_MODELS: OverviewModel[] = [
  {
    key: "act", display: <>ACT</>, family: "ALOHA", type: "chunk",
    specs: {
      origin: "2023 · Stanford (ALOHA)", params: "~80M", backbone: "ResNet-18 × 4 cams",
      imageInput: "480×640 (H×W) × 4 cams",
      actionRep: "CVAE (transformer enc-dec), L1 + KL", chunk: "k = 100", language: "No",
      crossEmbod: "No", controlHz: "50 Hz", inference: "single forward pass; temporal ensembling (+3.3%)",
      data: "~50 demos / task", generalization: "single task, single robot",
      contribution: "Introduced action chunking",
    },
  },
  {
    key: "dp", display: <>Diffusion Policy</>, family: "Diffusion Policy", type: "diffusion",
    specs: {
      origin: "2023 · Columbia / TRI / MIT", params: "~67M (CNN variant)", backbone: "ResNet-18 (spatial-softmax, GroupNorm)",
      imageInput: "96×96 sim (crop 84×84) · 320×240 real (crop 288×216)",
      actionRep: "DDPM diffusion (1D U-Net / transformer), ε-pred", chunk: "Tp=16 predict, Ta=8 exec (To=2)", language: "No",
      crossEmbod: "No", controlHz: "~10 Hz", inference: "DDIM 10 steps (DDPM 100 train)",
      data: "136–250 demos / task", generalization: "single task; models multimodal demos",
      contribution: "Introduced the diffusion action head",
    },
  },
  {
    key: "pi0", display: <>π<sub>0</sub></>, family: "π family", type: "vla",
    specs: {
      origin: "2024 · Physical Intelligence", params: "3.3B", backbone: "PaliGemma (SigLIP 400M + Gemma 2B)",
      imageInput: "224×224 (SigLIP)",
      actionRep: "Conditional flow matching", chunk: "H = 50", language: "Yes",
      crossEmbod: "Yes", controlHz: "up to 50 Hz", inference: "10 flow steps; open-loop (ensembling hurt)",
      data: "~10,000 h, 903M steps, 7 robots", generalization: "fine-tune to new tasks",
      contribution: "First flow-matching VLA",
    },
  },
  {
    key: "pi05", display: <>π<sub>0.5</sub></>, family: "π family", type: "vla",
    specs: {
      origin: "2025 · PI", params: "~3.3B", backbone: "PaliGemma (SigLIP 400M + Gemma 2B)",
      imageInput: "224×224 (SigLIP)",
      actionRep: "Hybrid FAST (AR) + flow matching", chunk: "H = 50", language: "Yes",
      crossEmbod: "Yes", controlHz: "50 Hz", inference: "10 flow steps",
      data: "+ ~400 h mobile, ~100 homes", generalization: "open-world new homes",
      contribution: "Generalize to entirely new homes",
    },
  },
  {
    key: "pi06", display: <>π<sub>0.6</sub> / π*<sub>0.6</sub></>, family: "π family", type: "vla", typeNote: "+ RL (π*)",
    specs: {
      origin: "2025 · PI", params: "~5.3B (4B + 860M)", backbone: "SigLIP 400M + Gemma 3 4B",
      imageInput: "448×448, up to 4 images",
      actionRep: "KI: FAST in VLM + flow in expert", chunk: "H = 50", language: "Yes",
      crossEmbod: "Yes", controlHz: "50 Hz", inference: "5 flow steps; 63 ms / chunk",
      data: "π0.5 + RL rollouts + interventions", generalization: "specialist-level out-of-box",
      contribution: "RL (RECAP) at VLA scale (π*0.6)",
    },
  },
  {
    key: "pi07", display: <>π<sub>0.7</sub></>, family: "π family", type: "world",
    specs: {
      origin: "2026 · PI", params: "~5B + 14B world model", backbone: "Gemma 3 4B + SigLIP + MEM",
      imageInput: "448×448 (WM VAE inputs 512×384), up to 4 cams + 3 subgoals",
      actionRep: "KI + flow; world-model subgoals", chunk: "H = 50", language: "Yes",
      crossEmbod: "Yes (zero-shot)", controlHz: "50 Hz", inference: "5 flow steps; 38–127 ms",
      data: "+ egocentric human video + autonomous", generalization: "compositional, new embodiments",
      contribution: "Compositional generalization",
    },
  },
  {
    key: "pi1", display: <>π<sub>1</sub></>, family: "π family", type: "vla", typeNote: "starts from a text-only LLM, not a VLM",
    specs: {
      origin: "Dec 2026 · PI", params: "8B + generation and value experts (sizes not stated)", backbone: "Qwen3 8B (language-only) + own ViT-g/16",
      imageInput: "variable resolution, multi-view (sizes not stated)",
      actionRep: "KI: discretized actions in VLM + joint action/video flow in expert", chunk: NS, language: "Yes",
      crossEmbod: "Yes (zero-shot)", controlHz: NS, inference: "async: task reasoning every 1–2 s, motion reasoning every ~250 ms, then actions",
      data: "internet + egocentric human video + robot (volume not stated)", generalization: "minutes-long unseen tasks, new environments & robots",
      contribution: "Action-native pre-training + multi-level reasoning",
    },
  },
];

/* ── World Action Models (subpage) ────────────────────────────────── */
const WAM_FIELDS: { key: string; label: string }[] = [
  ...OVERVIEW_FIELDS,
  { key: "platform", label: "Robot platform" },
];

const WAM_MODELS: OverviewModel[] = [
  {
    key: "mimicvideo", display: <>mimic-video</>, family: "mimic-video", type: "wam",
    specs: {
      origin: "Dec 2025 · mimic robotics / ETH / Microsoft / UC Berkeley",
      params: "2B video backbone + flow-matching action decoder",
      backbone: "NVIDIA Cosmos-Predict2 (2B latent DiT)",
      imageInput: "480×640 (resized for Cosmos-Predict2)",
      actionRep: <>Flow-matching <strong>inverse-dynamics</strong> decoder on video latents (partial denoise to τ<sub>v</sub>)</>,
      chunk: NS,
      language: "Yes (T5 instruction encoder)",
      crossEmbod: "Tested on several embodiments (WidowX/Panda/bimanual); not yet a unified model",
      controlHz: NS,
      inference: <>Partial denoising of video to τ<sub>v</sub>=1, then decode actions from latents</>,
      data: "LIBERO 50 demos/task · real bimanual 512 + 480 eps · 10× sample-efficiency vs VLA",
      generalization: "77% from 1 episode/task (2% of action data); converges ~2× faster than VLA",
      contribution: <>Video-Action Model: video backbone supplies dynamics; decoder only solves control</>,
      platform: "Bimanual Franka Panda + 16-DoF dexterous hands",
    },
  },
  {
    key: "dreamzero", display: <>DreamZero</>, family: "DreamZero", type: "wam",
    specs: {
      origin: "Feb 2026 · NVIDIA",
      params: "14B",
      backbone: "Wan2.1-I2V-14B (autoregressive video diffusion)",
      imageInput: "832×480 (W×H, Wan 480P backbone)",
      actionRep: <>Jointly denoises <strong>video + action chunks</strong>; implicit IDM → normalized joint positions</>,
      chunk: "H=48 @ 30 Hz (1.6 s, AgiBot) · H=24 @ 15 Hz (DROID)",
      language: "Yes (frozen text encoder)",
      crossEmbod: "Yes, adapts to new robot (YAM) with 30 min play; video-only demos +42% on unseen",
      controlHz: "7 Hz closed-loop (real-time)",
      inference: "16 denoising steps; Flash variant 4→1 step (~350→~150 ms)",
      data: "~500 h teleop on AgiBot G1 across 22 environments + DROID",
      generalization: ">2× task progress vs SOTA VLAs; zero-shot new tasks & environments",
      contribution: <>World Action Model: dream the future in video pixels, then act, a strong zero-shot policy</>,
      platform: "AgiBot G1, DROID Franka, YAM",
    },
  },
];

// Every model shown on the Overview pane (π lineage + world-action models).
const ALL_OVERVIEW_MODELS: OverviewModel[] = [...OVERVIEW_MODELS, ...WAM_MODELS];

/* ── navigation ───────────────────────────────────────────────────── */
const TABS = [
  { id: "overview", label: "Overview" },
  { id: "pi", label: "The π family" },
  { id: "wam", label: "World action models" },
] as const;

/* ── component ────────────────────────────────────────────────────── */
export default function PiModelsPage() {
  const [tab, setTab] = React.useState<"overview" | "pi" | "wam">("overview");
  const [piView, setPiView] = React.useState<"comparison" | "params">("comparison");

  // Track page view
  React.useEffect(() => {
    fetch('/api/views/robotic-ai-model-specs', { method: 'POST' }).catch(() => {});
  }, []);
  return (
    <>
      <style>{`
        .pm-root {
          --bg: #FAFAF8;
          --surface: #FFFFFF;
          --border: #E8E6E1;
          --border-strong: #D8D6D1;
          --text-primary: #1A1A18;
          --text-secondary: #4A4944;
          --text-tertiary: #9C9A93;
          --accent: #4A5899;
          --accent-bg: #ECEEF6;
          font-family: 'DM Sans', -apple-system, sans-serif;
          background: var(--bg);
          color: var(--text-primary);
          line-height: 1.55;
          padding: 2rem 1.5rem;
          min-height: 100vh;
        }

        .pm-container { max-width: 1400px; margin: 0 auto; }

        .pm-header {
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--border);
        }
        .pm-header h1 {
          font-size: 1.5rem;
          font-weight: 700;
          letter-spacing: -0.02em;
        }
        .pm-header p {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 0.35rem;
          max-width: 780px;
        }

        .pm-table-wrapper {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          border: 1px solid var(--border);
          border-radius: 10px;
          background: var(--surface);
        }

        .pm-table-wrapper table {
          border-collapse: collapse;
          font-size: 0.82rem;
          width: max-content;
          min-width: 100%;
        }

        .pm-table-wrapper thead th {
          text-align: left;
          padding: 0.95rem 1rem;
          font-weight: 600;
          border-bottom: 1px solid var(--border-strong);
          background: var(--bg);
          position: sticky;
          top: 0;
          z-index: 2;
          vertical-align: top;
          min-width: 280px;
          max-width: 340px;
        }

        .pm-table-wrapper thead th.pm-row-header {
          left: 0;
          z-index: 3;
          min-width: 170px;
          max-width: 170px;
          background: var(--bg);
          border-right: 1px solid var(--border-strong);
        }

        /* Lift a header cell above the sticky corner cell while its tooltip is open,
           so the tooltip isn't painted under the top-left cell. */
        .pm-table-wrapper thead th:hover,
        .pm-table-wrapper thead th:focus-within {
          z-index: 11;
        }

        .pm-table-wrapper thead th:first-child { border-top-left-radius: 10px; }
        .pm-table-wrapper thead th:last-child  { border-top-right-radius: 10px; }

        .pm-model-name {
          font-family: 'JetBrains Mono', monospace;
          font-size: 1.05rem;
          font-weight: 500;
          color: var(--text-primary);
          letter-spacing: -0.01em;
        }
        .pm-model-year {
          display: inline-block;
          font-size: 0.62rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 2px 7px;
          border-radius: 4px;
          background: var(--accent-bg);
          color: var(--accent);
          margin-left: 0.5rem;
          vertical-align: middle;
        }
        .pm-model-tagline {
          font-size: 0.72rem;
          font-weight: 400;
          color: var(--text-secondary);
          margin-top: 4px;
          letter-spacing: normal;
          text-transform: none;
          line-height: 1.4;
        }

        .pm-table-wrapper tbody td {
          padding: 0.95rem 1rem;
          border-bottom: 1px solid #F2F1EE;
          border-right: 1px solid #F2F1EE;
          vertical-align: top;
          font-size: 0.8rem;
          line-height: 1.55;
          color: var(--text-secondary);
          min-width: 280px;
          max-width: 340px;
        }
        .pm-table-wrapper tbody td:last-child { border-right: none; }
        .pm-table-wrapper tbody tr:last-child td { border-bottom: none; }

        .pm-table-wrapper tbody td strong {
          color: var(--text-primary);
          font-weight: 600;
        }
        .pm-table-wrapper tbody td em {
          color: var(--text-primary);
          font-style: normal;
          font-weight: 500;
        }

        .pm-row-label {
          position: sticky;
          left: 0;
          z-index: 1;
          background: var(--bg);
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-tertiary);
          min-width: 170px !important;
          max-width: 170px !important;
          border-right: 1px solid var(--border-strong) !important;
          padding-top: 1rem !important;
        }

        .pm-synthesis {
          margin-top: 2rem;
          padding: 1.5rem 1.75rem;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
        }
        .pm-synthesis-top {
          margin-top: 0;
          margin-bottom: 2rem;
        }
        .pm-synthesis h2 {
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-tertiary);
          margin-bottom: 0.85rem;
        }
        .pm-synthesis p {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.65;
          margin-bottom: 0.85rem;
        }
        .pm-synthesis p:last-child { margin-bottom: 0; }
        .pm-synthesis strong { color: var(--text-primary); font-weight: 600; }

        .pm-scroll-hint {
          margin-top: 0.75rem;
          font-size: 0.72rem;
          color: var(--text-tertiary);
          text-align: right;
        }

        .pm-params-header {
          margin-top: 3rem;
          margin-bottom: 1.25rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border);
        }
        .pm-params-header h2 {
          font-size: 1.15rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          color: var(--text-primary);
          margin-bottom: 0;
          text-transform: none;
        }
        .pm-params-header p {
          font-size: 0.82rem;
          color: var(--text-secondary);
          margin-top: 0.4rem;
          max-width: 780px;
        }

        .pm-params-wrapper table {
          font-size: 0.76rem;
        }
        .pm-params-table thead th {
          min-width: 200px;
          max-width: 240px;
        }
        .pm-params-table thead th.pm-row-header {
          min-width: 200px;
          max-width: 200px;
        }
        .pm-params-table .pm-row-label {
          min-width: 200px !important;
          max-width: 200px !important;
          font-size: 0.74rem;
          letter-spacing: 0.03em;
          text-transform: none;
          font-weight: 500;
          color: var(--text-secondary);
          padding-top: 0.75rem !important;
        }
        .pm-params-cell {
          min-width: 200px;
          max-width: 240px;
          font-size: 0.76rem;
          font-family: 'JetBrains Mono', monospace;
          line-height: 1.5;
          color: var(--text-primary);
          padding: 0.7rem 0.9rem !important;
        }
        .pm-ns {
          font-family: 'DM Sans', sans-serif;
          font-style: italic;
          font-weight: 400;
          color: var(--text-tertiary);
          font-size: 0.72rem;
        }

        .pm-rl-tag {
          display: inline-block;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.65rem;
          font-weight: 600;
          padding: 1px 5px;
          border-radius: 3px;
          background: var(--accent-bg);
          color: var(--accent);
          margin-right: 3px;
          vertical-align: baseline;
        }
        .pm-rl-tag sub { font-size: 0.75em; }

        /* ── type taxonomy + high-level overview ── */
        .pm-type-tag {
          display: inline-block;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.58rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 2px 7px;
          border-radius: 4px;
          line-height: 1.3;
          white-space: nowrap;
        }
        .pm-type-chunk     { background: #E6F2EE; color: #2F7A63; }
        .pm-type-diffusion { background: #EFE9F7; color: #6B4A98; }
        .pm-type-vla       { background: var(--accent-bg); color: var(--accent); }
        .pm-type-world     { background: #F7EEE2; color: #9A6A2E; }

        .pm-type-note {
          display: block;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.58rem;
          color: var(--text-tertiary);
          margin-top: 3px;
          letter-spacing: 0;
          text-transform: none;
        }

        .pm-section-subhead {
          margin-top: 3.5rem;
          margin-bottom: 1.25rem;
        }
        .pm-section-subhead h2 {
          font-size: 1.15rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          color: var(--text-primary);
          text-transform: none;
        }
        .pm-section-subhead p {
          font-size: 0.82rem;
          color: var(--text-secondary);
          margin-top: 0.4rem;
          max-width: 820px;
        }

        .pm-tabs {
          display: flex;
          gap: 0.25rem;
          margin-bottom: 2rem;
          border-bottom: 1px solid var(--border-strong);
        }
        .pm-tab {
          appearance: none;
          background: none;
          border: none;
          border-bottom: 2px solid transparent;
          margin-bottom: -1px;
          padding: 0.6rem 1rem;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-tertiary);
          cursor: pointer;
          transition: color 0.12s, border-color 0.12s;
        }
        .pm-tab:hover { color: var(--text-secondary); }
        .pm-tab-active {
          color: var(--accent);
          border-bottom-color: var(--accent);
        }

        .pm-subtabs {
          display: inline-flex;
          margin-bottom: 1.5rem;
          background: var(--bg);
          border: 1px solid var(--border-strong);
          border-radius: 8px;
          padding: 3px;
        }
        .pm-subtab {
          appearance: none;
          background: none;
          border: none;
          padding: 0.4rem 0.95rem;
          border-radius: 6px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-tertiary);
          cursor: pointer;
          transition: background 0.12s, color 0.12s;
        }
        .pm-subtab:hover { color: var(--text-secondary); }
        .pm-subtab-active {
          background: var(--surface);
          color: var(--text-primary);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
        }

        .pm-info {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-left: 6px;
          vertical-align: middle;
          cursor: help;
          outline: none;
        }
        .pm-info-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--border-strong);
          color: var(--text-secondary);
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.6rem;
          font-weight: 600;
          font-style: italic;
          line-height: 1;
          transition: background 0.12s, color 0.12s;
        }
        .pm-info:hover .pm-info-icon,
        .pm-info:focus .pm-info-icon {
          background: var(--accent);
          color: #fff;
        }
        .pm-info-tip {
          position: absolute;
          top: calc(100% + 8px);
          left: 50%;
          transform: translateX(-50%);
          width: 300px;
          max-width: 85vw;
          padding: 0.7rem 0.85rem;
          background: var(--text-primary);
          color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.72rem;
          font-weight: 400;
          line-height: 1.5;
          letter-spacing: normal;
          text-transform: none;
          border-radius: 6px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.15s ease;
          z-index: 10;
          white-space: normal;
        }
        .pm-info-tip::before {
          content: '';
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 5px solid transparent;
          border-bottom-color: var(--text-primary);
        }
        .pm-info:hover .pm-info-tip,
        .pm-info:focus .pm-info-tip {
          opacity: 1;
        }

        .pm-params-section-row td {
          background: #F5F4F0 !important;
          font-size: 0.65rem !important;
          font-weight: 600 !important;
          letter-spacing: 0.1em !important;
          text-transform: uppercase !important;
          color: var(--text-tertiary) !important;
          padding: 0.55rem 0.9rem !important;
          border-bottom: 1px solid var(--border-strong) !important;
          border-right: none !important;
          font-family: 'DM Sans', sans-serif !important;
          position: sticky;
          left: 0;
        }

        @media (max-width: 640px) {
          .pm-root { padding: 1rem 0.75rem; }
          .pm-header h1 { font-size: 1.25rem; }
          .pm-table-wrapper thead th,
          .pm-table-wrapper tbody td {
            min-width: 240px;
            max-width: 260px;
          }
          .pm-row-label { min-width: 130px !important; max-width: 130px !important; }
        }
      `}</style>

      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
        rel="stylesheet"
      />

      <div className="pm-root">
        <div className="pm-container">
          <header className="pm-header">
            <h1>Robot manipulation policy architectures</h1>
            <p>
              How learned manipulation policies represent and generate actions, 2023–2026. A high-level overview compares every model on the dimensions that generalize across paradigms; the π-family section below drills into architecture-specific detail. Models are tagged by paradigm so you can read across families or across types.
            </p>
          </header>

          <nav className="pm-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`pm-tab${tab === t.id ? " pm-tab-active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {tab === "overview" && (
            <>
          <div className="pm-table-wrapper pm-params-wrapper">
            <table className="pm-params-table">
              <thead>
                <tr>
                  <th className="pm-row-header" />
                  {ALL_OVERVIEW_MODELS.map((m) => (
                    <th key={m.key}>
                      <span className="pm-model-name">{m.display}</span>
                      <span className="pm-info" tabIndex={0} aria-label={`${TYPE_META[m.type].label}. ${TYPE_META[m.type].blurb}`}>
                        <span className="pm-info-icon">i</span>
                        <span className="pm-info-tip">
                          <strong>{TYPE_META[m.type].label}</strong>{m.typeNote ? ` · ${m.typeNote}` : ""}
                          <br />
                          {TYPE_META[m.type].blurb}
                        </span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {OVERVIEW_FIELDS.map((f) => (
                  <tr key={f.key}>
                    <td className="pm-row-label">{f.label}</td>
                    {ALL_OVERVIEW_MODELS.map((m) => (
                      <td key={m.key} className="pm-params-cell">{m.specs[f.key]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pm-scroll-hint">← scroll horizontally to compare →</div>
            </>
          )}

          {tab === "pi" && (
            <>
          <div className="pm-section-subhead">
            <h2>The π family: detailed comparison</h2>
            <p>
              Physical Intelligence&rsquo;s VLA lineage, 2024–2026, compared across architecture, training recipe, contributions, and limitations, including the architecture-specific dimensions (FAST tokens, Knowledge Insulation, RL value function, world model, multi-level reasoning) that only apply within this family.
            </p>
          </div>

          <div className="pm-synthesis pm-synthesis-top">
            <h2>Quick synthesis</h2>
            <p>
              <strong>Backbone:</strong> Gemma 2B → 2.6B → 4B (stable through π<sub>0.7</sub>) → <strong>Qwen3 8B, language-only, with an in-house vision encoder</strong> (π<sub>1</sub>). <strong>Action expert:</strong> 300M → 300M → <strong>860M</strong> (big jump at π<sub>0.6</sub>) → joint action + video generation expert (π<sub>1</sub>, size not stated).
            </p>
            <p>
              <strong>Training recipe:</strong> pure flow matching (π<sub>0</sub>) → hybrid FAST + flow, two-stage (π<sub>0.5</sub>) → <strong>Knowledge Insulation with stop-gradient</strong> (π<sub>0.6</sub>+) → <strong>action-native pre-training</strong> from a text-only LLM, with video prediction and RL in the same run (π<sub>1</sub>). KI is the structural backbone for everything from π<sub>0.6</sub> on, including π<sub>1</sub>.
            </p>
            <p>
              <strong>Supervision evolution:</strong> demos-only → + hierarchy/verbal/web → + metadata → + RL reward + advantage conditioning + interventions → + subgoal images + diverse &ldquo;how&rdquo; metadata + autonomous/failure data + egocentric human video → + task- and motion-level reasoning traces + future-video prediction + continuous advantage quantiles.
            </p>
            <p>
              <strong>Philosophy shift per generation:</strong> &ldquo;can we generalize to new homes?&rdquo; → &ldquo;can we get specialist-level out-of-box performance?&rdquo; → &ldquo;can VLAs learn from experience via RL?&rdquo; → &ldquo;can we get compositional generalization via rich prompting?&rdquo; → &ldquo;can one model reason and act through minutes-long tasks?&rdquo;
            </p>
          </div>

          <div className="pm-subtabs">
            <button
              className={`pm-subtab${piView === "comparison" ? " pm-subtab-active" : ""}`}
              onClick={() => setPiView("comparison")}
            >
              Comparison
            </button>
            <button
              className={`pm-subtab${piView === "params" ? " pm-subtab-active" : ""}`}
              onClick={() => setPiView("params")}
            >
              Parameters
            </button>
          </div>

          {piView === "comparison" && (
            <>
          <div className="pm-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th className="pm-row-header" />
                  {MODELS.map((m) => (
                    <th key={m.key}>
                      <div>
                        <span className="pm-model-name">{m.display}</span>
                        <span className="pm-model-year">{m.year}</span>
                        {m.tooltip && (
                          <span className="pm-info" tabIndex={0} aria-label={m.tooltip}>
                            <span className="pm-info-icon">i</span>
                            <span className="pm-info-tip">{m.tooltip}</span>
                          </span>
                        )}
                      </div>
                      <div className="pm-model-tagline">{m.tagline}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.field}>
                    <td className="pm-row-label">{row.label}</td>
                    {MODELS.map((m) => (
                      <td key={m.key}>{m[row.field]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pm-scroll-hint">← scroll horizontally to compare →</div>
            </>
          )}

          {piView === "params" && (
            <>
          <div className="pm-params-header">
            <h2>Model & training parameters</h2>
            <p>
              Concrete numbers pulled from each paper: architecture configs, training recipe, data composition, inference latency, and RL/world-model specifics. Dashes mean the component doesn&rsquo;t exist for that generation.
            </p>
          </div>

          <div className="pm-table-wrapper pm-params-wrapper">
            <table className="pm-params-table">
              <thead>
                <tr>
                  <th className="pm-row-header" />
                  {MODELS.map((m) => (
                    <th key={m.key}>
                      <span className="pm-model-name">{m.display}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PARAM_TABLE.map((section) => (
                  <React.Fragment key={section.section}>
                    <tr className="pm-params-section-row">
                      <td colSpan={MODELS.length + 1}>{section.section}</td>
                    </tr>
                    {section.rows.map((row) => (
                      <tr key={row.label}>
                        <td className="pm-row-label">{row.label}</td>
                        {row.values.map((val, i) => (
                          <td key={i} className="pm-params-cell">{val}</td>
                        ))}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pm-scroll-hint">← scroll horizontally to compare →</div>
            </>
          )}
            </>
          )}

          {tab === "wam" && (
            <>
          <div className="pm-section-subhead">
            <h2>World Action Models</h2>
            <p>
              World Action Models (WAMs), also called Video-Action Models, ground the policy in a pretrained video-generation model. Rather than learning physical dynamics from scratch like a VLA, they reuse the video model&rsquo;s learned dynamics, predicting future world states as video and deriving low-level actions through an inverse-dynamics model. The intuition: <em>dream the future in pixels, then solve for the motor commands that get there.</em> Both arrived late&nbsp;2025–early&nbsp;2026.
            </p>
          </div>

          <div className="pm-table-wrapper pm-params-wrapper">
            <table className="pm-params-table">
              <thead>
                <tr>
                  <th className="pm-row-header" />
                  {WAM_MODELS.map((m) => (
                    <th key={m.key}>
                      <span className="pm-model-name">{m.display}</span>
                      <span className="pm-info" tabIndex={0} aria-label={`${TYPE_META[m.type].label}. ${TYPE_META[m.type].blurb}`}>
                        <span className="pm-info-icon">i</span>
                        <span className="pm-info-tip">
                          <strong>{TYPE_META[m.type].label}</strong>
                          <br />
                          {TYPE_META[m.type].blurb}
                        </span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {WAM_FIELDS.map((f) => (
                  <tr key={f.key}>
                    <td className="pm-row-label">{f.label}</td>
                    {WAM_MODELS.map((m) => (
                      <td key={m.key} className="pm-params-cell">{m.specs[f.key]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pm-scroll-hint">← scroll horizontally to compare →</div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
