const PARTIDOS = {
  pj:  { corto: "PJ",      nombre: "Defender La Pampa (PJ)", lista: "img/lista-pj.png",  meme: "img/meme-pj.webp",  color: "#16a34a" },
  ucr: { corto: "UCR",     nombre: "UCR",                    lista: "img/lista-ucr.png", meme: "img/meme-ucr.webp", color: "#38bdf8" },
  lla: { corto: "LLA/PRO", nombre: "LLA/PRO",                lista: "img/lista-lla.png", meme: "img/meme-lla.webp", color: "#f59e0b" }
};

const AJUSTES = {
  segundosReloj: 90,
  avisoSegundos: 10,
  avanceAutomaticoMs: 750
};

const PREGUNTAS = [
  { tag:"Institucional", q:"¿Delegarías facultades extraordinarias al Presidente por un año (Ley Bases)?",
    a:[
      {t:"Sí, para agilizar", score:{lla:2,ucr:0,pj:0}, meme:"lla"},
      {t:"No, que lo trate el Congreso", score:{pj:2,ucr:1,lla:0}, meme:"pj"},
      {t:"Solo DNU acotados y justificados", score:{ucr:2,pj:1,lla:1}, meme:"ucr"}
    ]},
  { tag:"Estado y empresas", q:"¿Privatizarías YPF, ARSAT o AySA?",
    a:[
      {t:"Sí, todas", score:{lla:2,pj:0,ucr:0}, meme:"lla"},
      {t:"No, son estratégicas", score:{pj:2,ucr:1,lla:0}, meme:"pj"},
      {t:"Solo mixtas con control estatal", score:{ucr:2,pj:1,lla:1}, meme:"ucr"}
    ]},
  { tag:"Impuestos", q:"¿Restituirías Ganancias a la 4ª categoría?",
    a:[
      {t:"Sí, para equilibrar cuentas", score:{ucr:2,lla:1,pj:0}, meme:"ucr"},
      {t:"No, le saca salario al laburante", score:{pj:2,ucr:0,lla:0}, meme:"pj"},
      {t:"Solo a los salarios más altos", score:{pj:1,ucr:1,lla:0}, meme:"ucr"}
    ]},
  { tag:"Educación", q:"¿Actualizarías por inflación el presupuesto universitario?",
    a:[
      {t:"Sí, la educación es prioridad", score:{pj:2,ucr:2,lla:0}, meme:"pj"},
      {t:"No, ajustar al contexto", score:{lla:2,ucr:0,pj:0}, meme:"lla"},
      {t:"Depende de auditorías", score:{ucr:1,pj:1,lla:1}, meme:"ucr"}
    ]},
  { tag:"Salud", q:"¿Declararías emergencia pediátrica para reforzar hospitales como el Garrahan?",
    a:[
      {t:"Sí, urgente", score:{pj:2,ucr:2,lla:0}, meme:"pj"},
      {t:"No hace falta", score:{lla:2,pj:0,ucr:0}, meme:"lla"},
      {t:"Reasignar fondos, sin emergencia", score:{ucr:1,pj:1,lla:1}, meme:"ucr"}
    ]},
  { tag:"Trabajo", q:"¿Flexibilizarías derechos laborales para bajar costos?",
    a:[
      {t:"Sí, hay que modernizar", score:{lla:2,pj:0,ucr:1}, meme:"lla"},
      {t:"No, los derechos se defienden", score:{pj:2,ucr:1,lla:0}, meme:"pj"},
      {t:"Cambios graduales, sin tocar derechos", score:{ucr:2,pj:1,lla:1}, meme:"ucr"}
    ]},
  { tag:"Consumo", q:"¿Derogarías defensa del consumidor y controles de precios?",
    a:[
      {t:"Sí, el mercado regula", score:{lla:2,pj:0,ucr:0}, meme:"lla"},
      {t:"No, el Estado debe proteger", score:{pj:2,ucr:2,lla:0}, meme:"pj"},
      {t:"Revisar algunas, mantener protección", score:{ucr:1,pj:1,lla:1}, meme:"ucr"}
    ]},
  { tag:"Jubilación", q:"¿Eliminarías la moratoria previsional para nuevos jubilados sin 30 años de aportes?",
    a:[
      {t:"Sí, es insostenible", score:{lla:2,ucr:1,pj:0}, meme:"lla"},
      {t:"No, es un derecho social", score:{pj:2,ucr:1,lla:0}, meme:"pj"},
      {t:"Crear un esquema contributivo nuevo", score:{ucr:2,pj:0,lla:1}, meme:"ucr"}
    ]},
  { tag:"Cultura y juventudes", q:"En crisis, ¿mantendrías intacto el presupuesto de cultura y juventudes?",
    a:[
      {t:"Sí, inversión a largo plazo", score:{pj:2,ucr:2,lla:0}, meme:"pj"},
      {t:"No, recortar", score:{lla:2,pj:0,ucr:0}, meme:"lla"},
      {t:"Reasignar parcialmente", score:{ucr:1,pj:1,lla:1}, meme:"ucr"}
    ]},
  { tag:"DNU", q:"¿Acompañarías DNU amplios que cambian muchas leyes de una vez?",
    a:[
      {t:"Sí, para acelerar", score:{lla:2,ucr:1,pj:0}, meme:"lla"},
      {t:"No, que pase por el Congreso", score:{pj:2,ucr:2,lla:0}, meme:"pj"},
      {t:"Solo en urgencias extremas", score:{ucr:1,pj:1,lla:1}, meme:"ucr"}
    ]},
];

const REDES = [
  { nombre: "Abelardo Ferrán", links: [
    ["Instagram", "https://instagram.com/ferranabelardo"],
    ["X", "https://x.com/Abelardomario"],
    ["Facebook", "https://www.facebook.com/abelardo.ferran"]
  ]},
  { nombre: "Varinia “Lichi” Marín", links: [
    ["Instagram", "https://instagram.com/varinia.marin"],
    ["X", "https://x.com/VariniaMarin"],
    ["Facebook", "https://www.facebook.com/varinialis.marin"]
  ]},
  { nombre: "Ceferino Almudevar", links: [
    ["Instagram", "https://instagram.com/cefealmudevar"],
    ["X", "https://x.com/CefeAlmudevar"],
    ["Facebook", "https://www.facebook.com/cefe.almudevar"]
  ]}
];
