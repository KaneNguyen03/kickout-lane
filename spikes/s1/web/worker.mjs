import { kernel, load, locateAll, warm } from "./pipeline.mjs";

self.onmessage = async ({ data }) => {
  try {
    const result =
      data.kind === "load"
        ? await load(data.settings)
        : data.kind === "warm"
          ? await warm(data.count)
          : data.kind === "kernel"
            ? kernel()
            : await locateAll(data.items, data.width, data.framed);
    self.postMessage({ id: data.id, result });
  } catch (error) {
    self.postMessage({ id: data.id, error: String(error?.stack ?? error) });
  }
};
