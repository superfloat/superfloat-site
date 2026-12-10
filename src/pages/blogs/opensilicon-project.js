const openSiliconProject = {
  title: "One stack, from PyTorch to silicon",
  seoTitle: "Superfloat's stack: PyTorch plugin, LLVM compiler, ISA and silicon",
  description: "Superfloat builds every layer a model passes through: a PyTorch plugin, an LLVM 18 compiler with SF16 as a native type, the sf Python library, a custom ISA and the Atreides silicon.",
  datePublished: "2026-10-30",
  dateModified: "2026-12-10",
  note: "Note 04",
  byline: "The stack · PyTorch to silicon",
  body: `
<p class="article-lead">Every layer between a trained model and the chip is Superfloat's own, so a model goes from PyTorch to silicon without leaving one toolchain. The work began as the OpenSilicon Project, kickstarted by Alosh Denny with TinkerHub Foundation, a non-profit community of tinkerers, makers and students.</p>
<h2>What are the layers?</h2>
<table>
<thead><tr><th>Layer</th><th>What it does</th></tr></thead>
<tbody>
<tr><td>PyTorch plugin</td><td>Runs models on Superfloat without rewrites</td></tr>
<tr><td>sf, the Python library</td><td>Scalars, NumPy-style arrays and kernels in Superfloat, bit-exact with the chip</td></tr>
<tr><td>Compiler</td><td>Superfloat's LLVM 18 fork, with SF16 as a native type</td></tr>
<tr><td>ISA and silicon</td><td>A custom 16-bit ISA, SIMT threads and 8 × 8 systolic arrays on Atreides</td></tr>
</tbody>
</table>
<p>The number format sets the whole datapath, which is why the layers are built together: an exponent-free multiply-add cannot be bolted onto a floating-point design, and the compiler and runtime have to know the format to use it.</p>
<h2>What does the sf Python library do?</h2>
<p>sf lets you write ordinary Python, NumPy-style array code or GPU-style kernels and get exactly the integer codes the Atreides chip would produce. Every overflow, underflow, divide by zero and invalid input is reported instead of disappearing into the arithmetic, and you choose per event whether to raise, warn or ignore. Arrays placed on the "atreides" device run matmul, dot, sum and elementwise operations there and return a status for each launch. Its documentation lives at <a href="https://docs.superfloat.si/">docs.superfloat.si</a>.</p>
<pre><code>import sf

h = sf.asarray(inputs,  dtype=sf.sf16, device="atreides")
w = sf.asarray(weights, dtype=sf.sf16, device="atreides")
y = h @ w
y.status   # SFStatus(saturated=0, underflow=0, div0=0, invalid=0, exact=True)</code></pre>
<h2>Why are the outputs identical on every run?</h2>
<p>Superfloat arithmetic is integer arithmetic on a fixed grid, so the same model and the same input give bit-identical outputs on every run. Floating-point accelerators do not guarantee that, and safety-critical and defence buyers need outputs that repeat exactly on every run.</p>
<h2>Can Superfloat run on a microcontroller?</h2>
<p>Yes. Every SFx scale is a power of two, so a network trained on the Superfloat grid runs on integers alone: int8 multiplies, int32 accumulation, and one rounding shift and a clamp per layer. There are no zero points, no per-channel floating-point scales and no requantisation multipliers.</p>
<h2>Where is the code?</h2>
<p>The format and its benchmarks are in <a href="https://github.com/aloshdenny/superfloat">superfloat</a>, the Python library in <a href="https://github.com/aloshdenny/superfloat.python">superfloat.python</a> and the compiler in <a href="https://github.com/aloshdenny/superfloat.llvm">superfloat.llvm</a>, all readable on GitHub. To use the toolchain on your own models, or to work with the team, write to <a href="mailto:alosh@superfloat.si">alosh@superfloat.si</a>.</p>
`,
};

export default openSiliconProject;
