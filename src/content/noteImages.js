// The picture each research note opens with: real Atreides layouts, never stock images.
import heroDie from "../assets/home/hero-die-130.webp";
import die130 from "../assets/home/die-130-full.webp";
import macro from "../assets/home/macro-2nm.webp";
import units from "../assets/home/units-2nm.webp";
import arrayStrip from "../assets/home/strip-array.webp";

const IMAGES = {
  "sf8-energy-2nm": { src: units, alt: "Sixteen routed matrix units on a predictive 2 nm process" },
  "atreides-accelerator": { src: heroDie, alt: "Layout of the Atreides 130 nm die" },
  "superfloat-stack": { src: arrayStrip, alt: "Systolic array routing at 130 nm" },
  "superfloat-number-format": { src: macro, alt: "Layout of a 128 by 128 matrix unit" },
  "accelerated-hardware": { src: die130, alt: "Layout of the Atreides 130 nm die" },
};

export const noteImage = (slug) => IMAGES[slug] || IMAGES["atreides-accelerator"];
