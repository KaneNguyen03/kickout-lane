import { answerIn } from "../src/line/worker.ts";
import { readsNumbers } from "./numbers.ts";

const [ms, hangs] = self.name.split(" ");
answerIn(self, readsNumbers(Number(ms), hangs === "hangs"));
