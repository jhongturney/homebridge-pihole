// Inspect nested packages too. npm can hide a second version below a parent.
const { packages } = require("../package-lock.json");
const obsolete = new Set(["inflight", "@humanwhocodes/config-array", "@humanwhocodes/object-schema"]);
const minimum = { eslint: 10, rimraf: 4, glob: 14 };
const problems = new Set();
for (const [path, pkg] of Object.entries(packages)) {
  if (!path || pkg.link) continue;
  const name = pkg.name || path.split("node_modules/").pop();
  const major = Number(pkg.version.split(".")[0]);
  if (obsolete.has(name) || major < minimum[name] || pkg.deprecated) {
    problems.add(name + "@" + pkg.version);
  }
}
if (problems.size) {
  console.error("Deprecated dependencies found", [...problems].sort().join(", "));
  process.exitCode = 1;
} else {
  console.log("No deprecated packages found in the lockfile.");
}
