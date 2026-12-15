import { describe, expect, it } from "vitest";
import { parseSearchIntent, queryTokens } from "./intent";
import { matchesQuery } from "./match";

const magnesium = ["Dr. Frei Antistress Magniy B6 20", "Magniy B6 shipuchi"];
const vitaminC = ["Swiss Energy Vitamin C 550mg 20", "Vitamin C 550 mg, shipuchi"];
const b12 = ["Swiss Energy Vitamin B12", "Vitamin B12"];

describe("service words are not looked for", () => {
  it("drops «buy», «price», prepositions and the city", () => {
    expect(queryTokens("магний б6 купить цена в Ташкенте")).toEqual(["magniy", "b6"]);
    expect(queryTokens("magniy narxi toshkentda")).toEqual(["magniy"]);
    expect(matchesQuery(magnesium, "магний б6 купить")).toBe(true);
    expect(matchesQuery(magnesium, "magniy b6 sotib olish")).toBe(true);
  });

  it("reads a Cyrillic letter after «витамин» as the vitamin", () => {
    expect(matchesQuery(vitaminC, "витамин с")).toBe(true);
    expect(matchesQuery(b12, "витамин в12")).toBe(true);
  });

  it("treats a lone «с» without a vitamin word as a preposition", () => {
    expect(queryTokens("магний с б6")).toEqual(["magniy", "b6"]);
  });
});

describe("audience words", () => {
  it("names the audience and keeps the rest of the query", () => {
    expect(parseSearchIntent("витамины для женщин")).toEqual({ audience: "women", rest: "" });
    expect(parseSearchIntent("vitamin bolalar uchun")).toEqual({ audience: "kids", rest: "" });
    expect(parseSearchIntent("Ayollar uchun vitaminlar")).toEqual({ audience: "women", rest: "" });
    expect(parseSearchIntent("женские витамины")).toEqual({ audience: "women", rest: "" });
    expect(parseSearchIntent("магний для мужчин")).toEqual({ audience: "men", rest: "magniy" });
    expect(parseSearchIntent("детское питание")).toEqual({ audience: "kids", rest: "pitanie" });
  });

  it("prefers the narrower audience", () => {
    expect(parseSearchIntent("витамины для беременных женщин").audience).toBe("pregnancy");
    expect(parseSearchIntent("vitamin onalar uchun").audience).toBe("pregnancy");
  });

  it("leaves ordinary queries alone", () => {
    expect(parseSearchIntent("vitamin d3")).toEqual({ audience: null, rest: "vitamin d3" });
    expect(parseSearchIntent("vitamin yoshlar uchun")).toEqual({ audience: null, rest: "vitamin" });
  });
});
