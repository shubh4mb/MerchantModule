import { describe, it, expect } from "vitest";
import { nextIndex } from "./roving";

describe("nextIndex", () => {
  const none = [false, false, false, false];
  it("arrows move and wrap", () => {
    expect(nextIndex("ArrowRight", 0, none)).toBe(1);
    expect(nextIndex("ArrowRight", 3, none)).toBe(0);
    expect(nextIndex("ArrowLeft", 0, none)).toBe(3);
    expect(nextIndex("ArrowDown", 1, none)).toBe(2);
  });
  it("Home/End jump to first/last enabled", () => {
    expect(nextIndex("Home", 2, none)).toBe(0);
    expect(nextIndex("End", 0, none)).toBe(3);
    expect(nextIndex("Home", 2, [true, false, false])).toBe(1);
    expect(nextIndex("End", 0, [false, false, true])).toBe(1);
  });
  it("skips disabled and ignores other keys", () => {
    expect(nextIndex("ArrowRight", 0, [false, true, false])).toBe(2);
    expect(nextIndex("a", 0, none)).toBeNull();
    expect(nextIndex("ArrowRight", 0, [true, true])).toBeNull();
  });
});
