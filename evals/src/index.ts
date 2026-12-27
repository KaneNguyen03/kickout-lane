export const report = (coreStatus: string) =>
  [
    "evals: nothing is measured yet.",
    `The real-time core says it is ${coreStatus}, so this run drives no part, frame or verdict and reports no rate.`,
    "It checks one thing: Node loads the core by its package name, without a browser.",
    "No line of this output is a result.",
  ].join("\n");
