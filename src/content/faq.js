// Questions people (and search engines and assistants) ask about Superfloat. Shown on the about page
// and written into its FAQPage structured data, so keep each answer self-contained and factual.
// `more` links an answer to the research note that covers it in depth.
const FAQ = [
  {
    q: "What is Superfloat?",
    a: "Superfloat is an AI hardware company that designs number formats for AI and the chips that compute in them. It was started in 2024 by Alosh Denny and builds AI inference chips for sub-millisecond decisions: the Superfloat formats (SF4 to SF16), the Atreides accelerator, and the compiler, PyTorch plugin and Python tooling that program it.",
  },
  {
    q: "What is the Superfloat number format?",
    more: "/blogs/superfloat-number-format",
    a: "Superfloat (SFx) is a family of number formats from 4 to 16 bits for neural-network weights and activations. Each value is a sign bit and a scalable value field, with no exponent field. Trained networks keep almost every weight in a narrow band of values, so the range an exponent buys goes unused, and dropping it makes every multiply-add simpler.",
  },
  {
    q: "How is Superfloat different from BF16 or FP8?",
    more: "/blogs/superfloat-number-format",
    a: "BF16 spends 8 of its 16 bits on an exponent and FP8 spends 4 or 5 of its 8. Superfloat spends none: the same multiply-accumulate runs without exponent alignment and normalization hardware, which is where Superfloat's target of twice the speed at half the price comes from. At 8 bits on a predictive 2 nm process, an SF8 unit uses 0.51× the energy of an FP8 unit per multiply-add, in gate-level results.",
  },
  {
    q: "What is the Atreides accelerator?",
    more: "/blogs/atreides-accelerator",
    a: "Atreides is Superfloat's AI accelerator, designed around the Superfloat formats from the processing element up. Its first three test chips taped out on a 130 nm multi-project shuttle on 7 December 2026, with parts back in May 2027. The family has four chips: Atreides (E-class, edge, 14 nm, 10 W), targeted on a 14 nm multi-project wafer in the first half of 2027; Aurora and Caelides (M-class, industrial automation, 125 W, on 14 nm and 2 nm); and Thalassides (D-class, datacentre, 2 nm, 700 W). Production on 2 nm starts from 2028.",
  },
  {
    q: "How do developers program Superfloat?",
    more: "/blogs/superfloat-stack",
    a: "Through a PyTorch plugin that runs models without rewrites, the sf Python library, which reproduces the chip's results bit for bit, and an LLVM 18 compiler with SF16 as a native type. Documentation is at docs.superfloat.si.",
  },
  {
    q: "Who is behind Superfloat?",
    a: "Superfloat was founded by Alosh Denny (Founder and CEO), with Poojith Devan (Director of R&D) and Karthik Prakash (Director of Compiler Design). It began as a college major project on quantization.",
  },
  {
    q: "How is Superfloat funded?",
    a: "The founders bootstrapped Superfloat, spending about $20K: $15K for the tape-out of the first three test chips and $5K for cloud compute and team. Superfloat is raising a $5M seed at a $25M pre-money valuation to reach first 14 nm silicon.",
  },
];

export default FAQ;
