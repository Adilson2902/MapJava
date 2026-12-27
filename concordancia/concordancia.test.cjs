const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, spec, csv, select } = require("./concordancia.js");

test("cenário inicial e exportação do recorte", () => {
  const data=run();
  assert.equal(Object.keys(data.metrics).length,6);
  assert.ok(data.rows.some(row=>typeof row[spec.measure]==="number"));
  const original=structuredClone(data.rows);
  const sorted=select(data.rows,"",0,-1);
  assert.deepEqual(data.rows,original);
  assert.equal(sorted.length,original.length);
  assert.ok(csv(data.cols,sorted).startsWith("\uFEFF"));
  assert.match(csv(["A"],[["=teste"]]), /'=teste/);
  assert.deepEqual(select([["Árvore"],["Lago"]],"arvo"),[["Árvore"]]);
  assert.throws(()=>run(""));
});
test("grupos preservam fronteiras e posições",()=>{
  const r=run("casa e jardim\ncasa azul casa azul",{n:2,query:"casa azul"});
  assert.equal(r.rows[0][0],"casa azul");
  assert.deepEqual(r.rows[0].slice(3,6),[4,6,1]);
  assert.equal(r.metrics["Expressões"],3);
});
test("formas Unicode, caixa e termos ignorados",()=>{
  assert.equal(run("Á a\u0301 a").metrics.Distintas,2);
  assert.equal(run("Á a\u0301 a",{marks:"Ignorar"}).metrics.Distintas,1);
  assert.equal(run("Á a\u0301 a",{mode:"Manter"}).metrics.Distintas,3);
  assert.throws(()=>run("e uma na"));
});
