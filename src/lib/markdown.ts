// One place for the options every tool in the writing pipeline reads.
export const katexOptions = {
  throwOnError: false,
  strict: "warn" as const,
  trust: false,
  output: "htmlAndMathml" as const,
  macros: {
    "\\RR": "\\mathbb{R}",
    "\\NN": "\\mathbb{N}",
    "\\ZZ": "\\mathbb{Z}",
    "\\QQ": "\\mathbb{Q}",
    "\\CC": "\\mathbb{C}",
    "\\dd": "\\mathrm{d}",
    "\\abs": "\\left|#1\\right|",
    "\\norm": "\\left\\|#1\\right\\|",
  },
};
