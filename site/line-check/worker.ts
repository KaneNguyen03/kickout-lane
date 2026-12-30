import { answerIn } from "../src/line/worker.ts";
import { readsNumbers } from "./numbers.ts";

answerIn(self, readsNumbers(Number(self.name)));
