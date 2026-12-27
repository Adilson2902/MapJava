// Núcleo independente para uso local no navegador ou Node.js.
"use strict";
const laboratorio = (() => {
  const spec = {
    "id": "concordancia",
    "example": "Casa, casa e jardim.\nNo jardim, uma casa azul.\nCasa azul na praça. Praça e casa azul.",
    "params": [
      [
        "n",
        "Agrupar palavras",
        1,
        1,
        3,
        1
      ],
      [
        "marks",
        "Acentos",
        "Manter",
        [
          "Manter",
          "Ignorar"
        ]
      ],
      [
        "mode",
        "Maiúsculas",
        "Ignorar",
        [
          "Manter",
          "Ignorar"
        ]
      ],
      [
        "omit",
        "Ignorar",
        "e na no uma"
      ],
      [
        "min",
        "Tamanho mínimo",
        1,
        1,
        100,
        1
      ],
      [
        "query",
        "Contexto",
        "casa"
      ]
    ],
    "measure": 1,
    "max": 200000
  };
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function number(x, min=-1e9, max=1e9, integer=false) {
    const text=String(x).trim().replace(",",".");
    const n=Number(text);
    check(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && n>=min && n<=max && (!integer || Number.isInteger(n)),
      "Informe "+(integer?"um inteiro":"um número")+" de "+min+" a "+max+".");
    return n;
  }
  function lines(input, limit=500) {
    const rows=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    check(rows.length && rows.length<=limit, "Informe de 1 a "+limit+" linhas não vazias.");
    return rows;
  }
  const pct = (n,d)=>d ? round(n*100/d) : 0;

  function compute(input, p) {
    function key(s) {
      let t=s.normalize("NFC");
      if(p.mode==="Ignorar") t=t.toLowerCase();
      return p.marks==="Manter"?t:t.normalize("NFD").replace(/\p{M}/gu,"");
    }
    const tokens=s=>s.normalize("NFC").match(/[\p{L}\p{N}]+/gu)||[];
    const ignore=new Set(tokens(p.omit).map(key));
    const groups=new Map();
    let seen=0,total=0;
    for(const [line,s] of input.split(/\r?\n/).entries()) {
      const original=tokens(s);
      check(seen+original.length<=20000,"Use até 20 mil palavras.");
      const words=original.map(key);
      for(let i=0;i<words.length;i++) {
        seen++;
        const part=words.slice(i,i+p.n);
        if(part.length<p.n||part.some(x=>ignore.has(x)||[...x].length<p.min)) continue;
        const term=part.join(" ");
        total++;
        if(!groups.has(term)) {
          check(groups.size<5000,"Reduza o texto para até 5000 expressões distintas.");
          groups.set(term,{first:seen,count:0,lines:new Set(),context:original.slice(Math.max(0,i-3),i+p.n+3).join(" ")});
        }
        const entry=groups.get(term);
        entry.lines.add(line+1);entry.count++;entry.last=seen;
      }
    }
    check(groups.size,"Nenhuma expressão atende aos filtros. Reduza o tamanho ou as exclusões.");
    const rows=[...groups].map(([term,g])=>[term,g.count,pct(g.count,total),g.first,g.last,g.lines.size,[...g.lines].join(", "),g.context])
      .sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"pt-BR"));
    const wanted=tokens(p.query).map(key).join(" "), hit=groups.get(wanted);
    return {metrics:{"Expressões":total,"Distintas":groups.size,"Palavras no texto":seen,"Diversidade (%)":pct(groups.size,total),
      "Únicas":rows.filter(x=>x[1]===1).length,"Pico":rows[0][1]},
      cols:["Expressão","Frequência","Parcela (%)","Início","Última","Nº de linhas","Linhas","Primeiro contexto"],rows,
      note:!wanted?"Informe uma expressão com o tamanho de grupo selecionado.":hit?
        hit.count+" ocorrência(s) de “"+wanted+"”. Primeiro contexto · "+hit.context:"A expressão procurada não aparece com este agrupamento."};
  }

  function run(input=spec.example, options={}) {
    check(typeof input==="string" && input.trim().length>0 && input.length<=spec.max,
      "Informe dados de entrada dentro do limite indicado.");
    const p={};
    for (const [key,label,value,lo,hi,step] of spec.params) {
      const raw=options[key] ?? value;
      if (Array.isArray(lo)) {
        check(lo.includes(raw),"Escolha uma opção para "+label+".");
        p[key]=raw;
      } else if (typeof value==="number") {
        p[key]=number(raw,lo,hi,step===1);
      } else {
        p[key]=String(raw).trim();
        check(p[key].length<=100,"Reduza o campo "+label+".");
      }
    }
    const output=compute(input.trim(),p);
    check(output.rows.length && output.rows.length<=5000,"A análise deve produzir de 1 a 5000 linhas.");
    check(output.rows.every(row=>row.length===output.cols.length),"A tabela tem dimensões inconsistentes.");
    check([...Object.values(output.metrics), ...output.rows.flat()].every(v=>typeof v!=="number" || Number.isFinite(v)),
      "Os valores ultrapassaram a precisão disponível.");
    return output;
  }
  function csv(cols,rows) {
    const cell=v=>{
      let s=String(v);
      if(typeof v==="string" && /^[\s\uFEFF]*[=+@-]/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[cols,...rows].map(row=>row.map(cell).join(";")).join("\r\n");
  }
  function select(rows,term="",column=-1,direction=1) {
    const wanted=fold(term.trim());
    const filtered=rows.filter(row=>row.some(value=>fold(value).includes(wanted)));
    if(column>=0) filtered.sort((a,b)=>direction * (typeof a[column]==="number" && typeof b[column]==="number"
      ? a[column]-b[column] : String(a[column]).localeCompare(String(b[column]),"pt-BR",{numeric:true})));
    return filtered;
  }
  return {spec,run,csv,select};
})();
if (typeof module !== "undefined") module.exports=laboratorio;
