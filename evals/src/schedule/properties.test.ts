import { schedulerOf } from "@kickout-lane/core";
import { describe, it } from "vitest";
import { properties } from "./properties.ts";

describe("the scheduler, in every order of events", () => {
  it.each(properties.map((property) => [property.name, property] as const))(
    "%s",
    (_, property) => {
      property.holds({ schedulerOf });
    },
  );
});
