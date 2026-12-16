import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("function sim(");
const end = source.indexOf("\n\nfunction renderPre", start);
assert(start >= 0 && end > start, "Could not locate pure loan simulation function");
const sandbox = {};
vm.runInNewContext(source.slice(start, end) + "\nglobalThis.sim = sim;", sandbox);
const sim = sandbox.sim;

const normal = sim(100000, 12, 12, "tenure", {});
assert.equal(normal.n, 12, "A 12-month loan should complete in 12 payments");
assert.ok(Math.abs(normal.emi0 - 8884.88) < 0.1, "EMI should match the standard reducing-balance formula");
assert.ok(normal.ti > 0, "Interest should be positive for a positive rate");

const zeroRate = sim(12000, 0, 12, "tenure", {});
assert.equal(zeroRate.emi0, 1000, "Zero-rate EMI should be principal divided by months");
assert.equal(zeroRate.ti, 0, "Zero-rate loan should accrue no interest");

const prepaidTenure = sim(100000, 12, 12, "tenure", { 1: 10000 });
assert.ok(prepaidTenure.ti < normal.ti, "A principal prepayment should reduce interest");
assert.ok(prepaidTenure.n < normal.n, "Keeping EMI should shorten the loan after prepayment");

const prepaidEmi = sim(100000, 12, 12, "emi", { 1: 10000 });
assert.ok(prepaidEmi.ti < normal.ti, "EMI-reduction scenario should also reduce interest");
assert.ok(prepaidEmi.emiEnd < prepaidEmi.emi0, "EMI-reduction mode should lower the subsequent EMI");
console.log("Loan calculation tests passed (standard rate, zero rate, tenure reduction, EMI reduction).");
