import { files } from "../sequences/system.ts";
import { tables, type Table } from "./figures.ts";

const written = ([head = [], ...body]: Table) =>
  [head, head.map(() => "---"), ...body]
    .map((row) => `| ${row.join(" | ")} |`)
    .join("\n");

files.writeFileSync(1, `${(await tables()).map(written).join("\n\n")}\n`);
