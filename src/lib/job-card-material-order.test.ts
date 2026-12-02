import { describe, expect, it } from "vitest"
import { orderJobCardMaterials } from "./job-card-material-order"

const line = (id: string, section: string | null, subsection: string | null, sort: number | null, item_id: string | null = "a") =>
  ({ id, section, subsection, sort, item_id })

describe("job card material order", () => {
  it("keeps BOM sections and subsections together despite overlapping row numbers", () => {
    const lines = [
      line("crimp", "Wiring - LED", "Connectors", 0),
      line("acrylic", "Materials", "Plastic", 0),
      line("aluminium-later", "Materials", "Metal", 3),
      line("aluminium-first", "Materials", "Metal", 1),
      line("led", "Wiring - LED", "Modules", 4),
    ]
    const definitions = [
      { section: "Wiring - LED", subsection: "Connectors", sort: 40 },
      { section: "Materials", subsection: "Metal", sort: 10 },
      { section: "Wiring - LED", subsection: "Modules", sort: 30 },
      { section: "Materials", subsection: "Plastic", sort: 20 },
    ]
    expect(orderJobCardMaterials(lines, [{ id: "a" }], definitions).map((row) => row.id))
      .toEqual(["aluminium-first", "aluminium-later", "acrylic", "led", "crimp"])
    expect(lines[0].id).toBe("crimp")
  })

  it("follows item order on combined cards and retains unassigned lines", () => {
    const lines = [line("a", "Materials", null, 0), line("unassigned", null, null, null, null), line("b", "Materials", null, 0, "b")]
    expect(orderJobCardMaterials(lines, [{ id: "b" }, { id: "a" }], []).map((row) => row.id))
      .toEqual(["b", "a", "unassigned"])
  })

  it("uses default sections and alphabetical unknown subsections when definitions are unavailable", () => {
    const lines = [
      line("custom", "Custom", null, 0),
      line("wiring", "Wiring - LED", null, 0),
      line("z", "Materials", "Z", 0),
      line("a", "Materials", "A", 2),
    ]
    expect(orderJobCardMaterials(lines, [{ id: "a" }], []).map((row) => row.id))
      .toEqual(["a", "z", "wiring", "custom"])
  })
})
