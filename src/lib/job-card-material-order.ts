type BomLine = {
  item_id: string | null
  section: string | null
  subsection: string | null
  sort: number | null
}

type SectionDefinition = { section: string; subsection: string | null; sort: number }

const DEFAULT_SECTIONS = ["Materials", "Steel", "Wiring - LED", "Labour", "Pack/Despatch/Freight"]

/** Follow the BOM's item, section, subsection, then row order. */
export function orderJobCardMaterials<T extends BomLine>(
  lines: T[],
  items: { id: string }[],
  definitions: SectionDefinition[],
): T[] {
  const defined = [...definitions].sort((a, b) => a.sort - b.sort)
  const sections = defined.length
    ? Array.from(new Set(defined.map((row) => row.section)))
    : DEFAULT_SECTIONS
  const subsectionOrder = new Map(defined.filter((row) => row.subsection)
    .map((row) => [row.section + "|" + row.subsection, row.sort]))
  const itemIds = Array.from(new Set([...items.map((item) => item.id), ...lines.map((line) => line.item_id)]))

  return itemIds.flatMap((itemId) => {
    const itemLines = lines.filter((line) => line.item_id === itemId)
    const presentSections = Array.from(new Set(itemLines.map((line) => line.section)))
    const sectionNames = [...sections, ...presentSections.filter((section) => !sections.includes(section ?? ""))]
    return sectionNames.flatMap((section) => {
      const sectionLines = itemLines.filter((line) => line.section === section)
      const subsections = Array.from(new Set(sectionLines.map((line) => line.subsection ?? "")))
        .sort((a, b) => (subsectionOrder.get(section + "|" + a) ?? 9999)
          - (subsectionOrder.get(section + "|" + b) ?? 9999) || a.localeCompare(b))
      return subsections.flatMap((subsection) => sectionLines
        .filter((line) => (line.subsection ?? "") === subsection)
        .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)))
    })
  })
}
