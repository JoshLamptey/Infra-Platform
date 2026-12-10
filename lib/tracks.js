// Tracks are a naming convention, not a database column: any module whose
// slug starts with "cs-" belongs to the C# track, everything else is DevOps.
const TRACKS = [
  { id: "devops", label: "DevOps", test: (slug) => !slug.startsWith("cs-") },
  { id: "cs", label: "C# for Python developers", test: (slug) => slug.startsWith("cs-") },
];

export function groupByTrack(modules) {
  return TRACKS.map((t) => ({ id: t.id, label: t.label, modules: modules.filter((m) => t.test(m.slug)) })).filter(
    (g) => g.modules.length > 0
  );
}
