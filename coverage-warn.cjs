/* global module, process, console */
/** Coverage reporter: warns under the target and never fails the run. A GitHub annotation in CI. */
module.exports = class CoverageWarn {
  constructor(options) {
    this.min = options.min;
  }

  execute(context) {
    const total = context.getTree().getRoot().getCoverageSummary(false).data;
    const low = Object.entries(this.min).filter(([key, min]) => total[key].pct < min);
    if (low.length === 0) return;
    const prefix = process.env.GITHUB_ACTIONS ? "::warning::" : "WARNING: ";
    const list = low.map(([key, min]) => `${key} ${total[key].pct}% < ${min}%`).join(", ");
    console.log(`${prefix}Coverage under target in ${process.cwd()}: ${list}`);
  }
};
