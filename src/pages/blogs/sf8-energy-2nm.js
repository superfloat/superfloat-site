const sf8Energy2nm = {
  title: "Half the energy of FP8 per multiply-add",
  seoTitle: "SF8 vs FP8: half the energy per multiply-add at 2 nm · Superfloat",
  description: "In gate-level results on a predictive 2 nm process, Superfloat's SF8 unit uses 0.51× the energy of FP8 per multiply-add (108 fJ against 214 fJ), 0.48× MXFP8's, in a 42% smaller unit.",
  datePublished: "2026-12-10",
  note: "Note 05",
  byline: "The result · SF8 at 2 nm",
  body: `
<p class="article-lead">Superfloat's 8-bit multiply-add unit uses half the energy of an FP8 unit. In gate-level results on a predictive 2 nm process, with the same clock and the same data for every design, SF8 takes 108 fJ per multiply-add against 214 fJ for FP8, and its unit is 42% smaller.</p>
<h2>What was measured?</h2>
<table>
<thead><tr><th>Compared with</th><th>SF8's energy per multiply-add</th></tr></thead>
<tbody>
<tr><td>FP8 (214 fJ)</td><td>0.51× (108 fJ)</td></tr>
<tr><td>MXFP8</td><td>0.48×</td></tr>
</tbody>
</table>
<p>The SF8 unit is also 42% smaller than the FP8 unit. Every design ran on the same process, at the same clock, on the same operand data.</p>
<h2>Why is SF8 cheaper?</h2>
<p>An FP8 multiply-add still carries a floating-point datapath: exponent add, alignment shift, normalisation and rounding. MXFP8 adds a shared scale on top. An SF8 value is a sign bit and 7 value bits with no exponent, so the multiply-add is an integer multiply and a saturating add. The logic that would line exponents up is not there to switch, and it is not there to take area. The <a href="/blogs/superfloat-number-format">format note</a> defines SFx in full.</p>
<h2>Does SF8 keep the accuracy?</h2>
<p>In Superfloat's benchmark runs, SF8 stayed within 1% of SF16 in every domain tested, from classification to detection, at a quarter of FP32's storage. Those runs are listed in the <a href="/blogs/superfloat-number-format">format note</a>.</p>
<h2>How far does this result go?</h2>
<ul>
<li><strong>Gate level, not silicon.</strong> The energies come from gate-level simulation of synthesised designs, not from a measured chip.</li>
<li><strong>A predictive process.</strong> The 2 nm library is a predictive research kit, not a foundry's production PDK. The ratios between designs are the useful part; absolute femtojoules will move on a production process.</li>
<li><strong>One multiply-add unit.</strong> A whole chip also spends energy on memory and data movement, which this comparison does not cover.</li>
</ul>
<h2>What comes next?</h2>
<p>The first three Atreides test chips taped out on 7 December 2026, with parts back in May 2027. A 14 nm multi-project wafer chip, carrying the SF16 matrix unit, SRAM and clock, is targeted for 2027, and it will put these comparisons on measured silicon. The <a href="/blogs/atreides-accelerator">Atreides note</a> covers the chip.</p>
`,
};

export default sf8Energy2nm;
