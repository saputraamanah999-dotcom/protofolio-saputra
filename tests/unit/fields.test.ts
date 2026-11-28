import { describe, expect, it } from "vitest";
import { pick, pickList } from "@/lib/fields";

describe("pick", () => {
  const row = { title_id: "Halo", title_en: "Hello", desc_id: "", desc_en: "Fallback" };
  it("mengambil sesuai locale", () => {
    expect(pick(row, "title", "id")).toBe("Halo");
    expect(pick(row, "title", "en")).toBe("Hello");
  });
  it("fallback ke locale lain bila kosong", () => {
    expect(pick(row, "desc", "id")).toBe("Fallback");
  });
  it("string kosong bila dua-duanya hilang", () => {
    expect(pick({}, "title", "id")).toBe("");
  });
});

describe("pickList", () => {
  it("mengambil array sesuai locale", () => {
    expect(pickList({ tags_id: ["a", "b"] }, "tags", "id")).toEqual(["a", "b"]);
  });
  it("array kosong bila bukan array", () => {
    expect(pickList({ tags_id: "x" }, "tags", "id")).toEqual([]);
    expect(pickList({}, "tags", "en")).toEqual([]);
  });
});
