import { describe, expect, it } from "vitest";

import sinhala from "./si.json";
import tamil from "./ta.json";
import { translate, translateText } from "./translate";

const placeholdersIn = (text: string) => text.match(/\{\d?\}/g)?.length ?? 0;

describe("dictionaries", () => {
  it("hold the same messages", () => {
    expect(Object.keys(tamil)).toEqual(Object.keys(sinhala));
  });

  it("leave out only the word that another phrase already covers", () => {
    expect([...Object.entries(sinhala), ...Object.entries(tamil)].filter(([, text]) => !text.trim())).toEqual([["limit", ""], ["limit", ""]]);
  });

  it("keep every value of each message", () => {
    const uneven = Object.keys(sinhala).filter((key) => placeholdersIn(key) !== placeholdersIn(sinhala[key as keyof typeof sinhala]) || placeholdersIn(key) !== placeholdersIn(tamil[key as keyof typeof tamil]));
    expect(uneven).toEqual([]);
  });
});

describe("translate", () => {
  it("fills in the English text", () => {
    expect(translate(null, ["That’s more than the LKR {} in {}.", "50.00", "Household savings"])).toBe("That’s more than the LKR 50.00 in Household savings.");
  });

  it("translates the message and the names inside it", () => {
    expect(translate({ "Hello {}": "ආයුබෝවන් {}", Home: "මුල් පිටුව" }, ["Hello {}" as "Home", "Home"])).toBe("ආයුබෝවන් මුල් පිටුව");
  });

  it("follows the word order of the language", () => {
    expect(translate({ "Send LKR {} to {}": "{2} වෙත LKR {1}" }, ["Send LKR {} to {}", "10.00", "Kasun"])).toBe("Kasun වෙත LKR 10.00");
  });

  it("does not treat typed text as a pattern", () => {
    expect(translate(null, ["Waiting for {}", "$& {}"])).toBe("Waiting for $& {}");
  });
});

describe("translateText", () => {
  it("leaves unknown text as it is", () => {
    expect(translateText({ Home: "முகப்பு" }, "Kasun Silva")).toBe("Kasun Silva");
  });

  it("translates stored text that has values inside it", () => {
    const dictionary = { "Collect at branch": "ශාඛාවෙන් ගන්න", "{} cheques, {}": "චෙක්පත් {}, {}" };
    expect(translateText(dictionary, "25 cheques, collect at branch")).toBe("චෙක්පත් 25, ශාඛාවෙන් ගන්න");
  });

  it("prefers the whole text over a pattern", () => {
    expect(translateText({ "Salary savings": "වැටුප් ඉතිරිකිරීම්", "{} savings": "{} ඉතිරි" }, "Salary savings")).toBe("වැටුප් ඉතිරිකිරීම්");
  });
});
