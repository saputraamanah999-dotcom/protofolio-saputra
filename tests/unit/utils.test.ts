import { describe, expect, it } from "vitest";
import { cn, clamp } from "@/lib/utils";

describe("cn", () => {
  it("menggabung class", () => {
    expect(cn("a", "b")).toBe("a b");
  });
  it("mengabaikan falsy", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });
  it("memenangkan konflik tailwind terakhir", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});

describe("clamp", () => {
  it("menahan di batas bawah", () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });
  it("menahan di batas atas", () => {
    expect(clamp(99, 0, 10)).toBe(10);
  });
  it("melewatkan nilai dalam rentang", () => {
    expect(clamp(4, 0, 10)).toBe(4);
  });
});
