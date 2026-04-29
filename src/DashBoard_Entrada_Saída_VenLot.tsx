import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Line,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from "recharts";
import {
  Zap,
  Calendar,
  User,
  RefreshCw,
  ArrowDownToLine,
  ArrowUpFromLine,
  Activity,
  Box,
  DollarSign,
  Sun,
  Moon,
  TrendingUp,
  Percent,
  Package,
  LayoutDashboard,
  AlertTriangle,
  MapPin,
  Layers,
  ZoomIn,
  ZoomOut,
  Info,
  Maximize2,
  Rocket,
  Database,
} from "lucide-react";

// --- URLs DAS PLANILHAS GLOBAIS ---
const CSV_URL_ENTRADA =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQUtFb63gk6JA4WjEDzIUjlgMjK5XE8yNVdJD3LxkNn3I_MLd6fbrcKarBgku-j1tzJOKrjPziggBXd/pub?gid=2024718346&single=true&output=csv";
const CSV_URL_SAIDA =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQUtFb63gk6JA4WjEDzIUjlgMjK5XE8yNVdJD3LxkNn3I_MLd6fbrcKarBgku-j1tzJOKrjPziggBXd/pub?gid=1572852432&single=true&output=csv";
const CSV_URL_COMPARATIVO =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQUtFb63gk6JA4WjEDzIUjlgMjK5XE8yNVdJD3LxkNn3I_MLd6fbrcKarBgku-j1tzJOKrjPziggBXd/pub?gid=1732152233&single=true&output=csv";
const CSV_URL_FLUXO =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQUtFb63gk6JA4WjEDzIUjlgMjK5XE8yNVdJD3LxkNn3I_MLd6fbrcKarBgku-j1tzJOKrjPziggBXd/pub?gid=1178651195&single=true&output=csv";
const CSV_URL_ESTOQUE =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQUtFb63gk6JA4WjEDzIUjlgMjK5XE8yNVdJD3LxkNn3I_MLd6fbrcKarBgku-j1tzJOKrjPziggBXd/pub?gid=1178651195&single=true&output=csv";

const MONTH_NAMES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

const TABS_CONFIG = [
  {
    id: "entrada",
    label: "Entrada",
    icon: ArrowDownToLine,
    colorHex: "#00E5FF",
    lightHex: "#007489",
  },
  {
    id: "saida",
    label: "Saída",
    icon: ArrowUpFromLine,
    colorHex: "#FF6600",
    lightHex: "#D95306",
  },
  {
    id: "comparativo",
    label: "Comparativo",
    icon: Activity,
    colorHex: "#FFCC00",
    lightHex: "#CC9900",
  },
  {
    id: "mapeamento",
    label: "Mapeamento",
    icon: MapPin,
    colorHex: "#B900FF",
    lightHex: "#8800CC",
  },
  {
    id: "fluxo",
    label: "Fluxo",
    icon: Rocket,
    colorHex: "#00FF66",
    lightHex: "#008033",
  },
  {
    id: "estoque",
    label: "Estoque",
    icon: Database,
    colorHex: "#3B82F6",
    lightHex: "#2563EB",
  },
];

const FLOW_CONFIG = [
  {
    status: "Parecer das Marcas Elegíveis",
    desc: "O departamento jurídico verifica se as marcas disponíveis no lote de venda são elegíveis para comercialização em leilão.",
  },
  {
    status: "Em Atendimento Compras",
    desc: "O time de Ven Lot irá organizar as placas disponíveis para a venda, e prosseguir com as negociações com a leiloeira.",
  },
  {
    status: "Leilão",
    desc: "Contempla a disponibilização/oferta dos itens para venda no site. Esta etapa é gerenciada pelo time de Ven Lot.",
  },
  {
    status: "Confirmação de pagamento",
    desc: "O time de Ven Lot irá validar se todos os arrematantes já efetuaram os pagamentos, caso estiver tudo Ok os Jiras seguirão para cadastro.",
  },
  {
    status: "Cadastro do Arrematante",
    desc: "A equipe de Ven Lot irá solicitar e acompanhar o cadastro de novos arrematantes e a confirmação de pagamento.",
  },
  {
    status: "Criação OV",
    desc: "O time de Ven Lot é acionado para que seja criada a ordem de venda.",
  },
  {
    status: "Check R$ OV",
    desc: "A equipe de contas a receber fará a conferência dos valores da nota fiscal em relação aos valores recebidos pela leiloeira.",
  },
  {
    status: "Ajuste Fiscal",
    desc: "A equipe de contas a receber ao identificar alguma divergência contábil a mesma encaminhará o jira para a equipe de Ven Lot para realizar os ajustes.",
  },
  {
    status: "Entrega do Produto",
    desc: "O time de Ven Lot deverá efetuar a entrega do lote vendido ao cliente arrematante, acompanados da equipe de prevenção de perdas.",
  },
  {
    status: "Análise de Abandono de Bens",
    desc: "O Time de Ven Lot irá tentar um novo contato com o arrematante para negociar uma nova data para a coleta, caso não haja êxito, o time de Ven Lot irá evidenciar o caso no jira e o lote será enviado para descarte.",
  },
];

const ESTOQUE_VEN_LOT_DATA = [
  {
    status: "Categoria",
    cat: "Vestuário",
    rua: "Rua 1",
    qtd: 460,
    custo: 41249,
    meta: 15400,
  },
  {
    status: "Categoria",
    cat: "Calçado",
    rua: "Rua 2",
    qtd: 622,
    custo: 64973,
    meta: 24300,
  },
  {
    status: "Categoria",
    cat: "Calçado",
    rua: "Rua 3",
    qtd: null,
    custo: null,
    meta: null,
  },
  {
    status: "Categoria",
    cat: "Acessório",
    rua: "Rua 4",
    qtd: 185,
    custo: 25986,
    meta: 9700,
  },
  {
    status: "Categoria",
    cat: "Frágil",
    rua: "Rua 5",
    qtd: 4,
    custo: 364,
    meta: 200,
  },
  {
    status: "Categoria",
    cat: "Calçado/Vestuário",
    rua: "Rua 6",
    qtd: null,
    custo: null,
    meta: null,
  },
  {
    status: "Beauty",
    cat: "Beauty",
    rua: "Rua 15",
    qtd: 56,
    custo: 5571,
    meta: 2100,
  },
];

const dataRua = [
  { name: "Rua 1", value: 48.9, color: "#00E5FF" },
  { name: "Rua 2", value: 33.0, color: "#FF0055" },
  { name: "Rua 4", value: 13.5, color: "#00FF66" },
  { name: "Rua 5", value: 4.3, color: "#FFCC00" },
  { name: "Rua 15", value: 0.3, color: "#3B82F6" },
];

const dataCategoria = [
  { name: "Vestuário", value: 48.9, color: "#FF0055" },
  { name: "Calçado", value: 33.0, color: "#FFCC00" },
  { name: "Acessório", value: 13.5, color: "#00FF66" },
  { name: "Beauty", value: 4.3, color: "#00E5FF" },
  { name: "Frágil", value: 0.3, color: "#3B82F6" },
];

const dataGenero = [
  { name: "feminino", value: 64.1, color: "#00E5FF" },
  { name: "masculino", value: 27.1, color: "#B900FF" },
  { name: "unissex", value: 4.1, color: "#00FF66" },
  { name: "menina", value: 2.6, color: "#FFCC00" },
  { name: "menino", value: 2.0, color: "#FF6600" },
];

const categoriaDataList = [
  { marca: "Santa Lolla", qtd: 242, share: 20, custo: "23.091" },
  { marca: "Colcci", qtd: 88, share: 7, custo: "6.725" },
  { marca: "GAP", qtd: 77, share: 6, custo: "5.777" },
  { marca: "Vizzano", qtd: 52, share: 4, custo: "2.892" },
  { marca: "FARM", qtd: 51, share: 4, custo: "7.916" },
  { marca: "adidas", qtd: 49, share: 4, custo: "7.500" },
  { marca: "Aramis", qtd: 37, share: 3, custo: "3.253" },
];

const beautyDataList = [
  { marca: "Hang Loose", qtd: 26, share: 46, custo: "1.300" },
  { marca: "Vans", qtd: 9, share: 16, custo: "461" },
  { marca: "Colcci", qtd: 6, share: 11, custo: "683" },
  { marca: "Ray-Ban", qtd: 5, share: 9, custo: "1.728" },
  { marca: "Mango", qtd: 3, share: 5, custo: "214" },
  { marca: "Oakley", qtd: 3, share: 5, custo: "1.020" },
  { marca: "Curren", qtd: 1, share: 2, custo: "62" },
];

const ufMapForward = {
  Acre: "AC",
  Alagoas: "AL",
  Amapá: "AP",
  Amazonas: "AM",
  Bahia: "BA",
  Ceará: "CE",
  "Distrito Federal": "DF",
  "Espírito Santo": "ES",
  Goiás: "GO",
  Maranhão: "MA",
  "Mato Grosso": "MT",
  "Mato Grosso do Sul": "MS",
  "Minas Gerais": "MG",
  Pará: "PA",
  Paraíba: "PB",
  Paraná: "PR",
  Pernambuco: "PE",
  Piauí: "PI",
  "Rio de Janeiro": "RJ",
  "Rio Grande do Norte": "RN",
  "Rio Grande do Sul": "RS",
  Rondônia: "RO",
  Roraima: "RR",
  "Santa Catarina": "SC",
  "São Paulo": "SP",
  Sergipe: "SE",
  Tocantins: "TO",
};
const ufMapReverse = Object.fromEntries(
  Object.entries(ufMapForward).map(([k, v]) => [v, k])
);

const NEON_CYAN = "#00E5FF",
  NEON_PINK = "#FF0055",
  NEON_GREEN = "#00FF66",
  NEON_ORANGE = "#FF6600",
  NEON_YELLOW = "#FFCC00",
  NEON_RED = "#FF0033";
const LIGHT_CYAN = "#007489",
  LIGHT_PINK = "#C50042",
  LIGHT_GREEN = "#008033",
  LIGHT_ORANGE = "#D95306",
  LIGHT_YELLOW = "#CC9900",
  LIGHT_RED = "#990022";
const NEON_COLORS_ENTRADA = [
  "#00E5FF",
  "#B900FF",
  "#00FF66",
  "#FF0055",
  "#FFCC00",
  "#FF3366",
];
const NEON_COLORS_SAIDA = [
  "#00E5FF",
  "#B900FF",
  "#FF0055",
  "#FFCC00",
  "#00FF66",
  "#FF9900",
];

// Utilitário Central de Cores para componentes
const getThemeColors = (isLightMode) => ({
  cyan: {
    main: isLightMode ? LIGHT_CYAN : NEON_CYAN,
    shadow: isLightMode ? "#005a69" : "#008299",
  },
  green: {
    main: isLightMode ? LIGHT_GREEN : NEON_GREEN,
    shadow: isLightMode ? "#006629" : "#008033",
  },
  lime: {
    main: isLightMode ? LIGHT_GREEN : NEON_GREEN,
    shadow: isLightMode ? "#006629" : "#008033",
  },
  orange: {
    main: isLightMode ? LIGHT_ORANGE : NEON_ORANGE,
    shadow: isLightMode ? "#a63f04" : "#CC5200",
  },
  yellow: {
    main: isLightMode ? LIGHT_YELLOW : NEON_YELLOW,
    shadow: isLightMode ? "#997300" : "#CC9900",
  },
  purple: {
    main: isLightMode ? "#8800CC" : "#B900FF",
    shadow: isLightMode ? "#4d0073" : "#660099",
  },
  pink: {
    main: isLightMode ? LIGHT_PINK : NEON_PINK,
    shadow: isLightMode ? "#990033" : "#990033",
  },
  red: {
    main: isLightMode ? LIGHT_RED : NEON_RED,
    shadow: isLightMode ? "#770011" : "#990022",
  },
});

const formatBRL = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value || 0);
const formatCompactBRL = (value) => {
  if (value >= 1000000) return `R$ ${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `R$ ${(value / 1000).toFixed(0)}k`;
  return `R$ ${value}`;
};
const formatNumber = (value) =>
  new Intl.NumberFormat("pt-BR").format(value || 0);
const parseBrazilianNumber = (str) => {
  if (!str) return 0;
  let c = String(str)
    .replace(/"/g, "")
    .trim()
    .replace(/[R$\s\u00A0]/gi, "");
  c = c.includes(",")
    ? c.replace(/\./g, "").replace(",", ".")
    : c.replace(/\./g, "");
  const v = parseFloat(c);
  return isNaN(v) ? 0 : v;
};
const normalizeMonth = (m) => {
  if (!m) return "";
  const l = String(m).toLowerCase().trim();
  const i = MONTH_NAMES.findIndex((mo) => l.startsWith(mo.substring(0, 3)));
  return i !== -1 ? MONTH_NAMES[i] : l;
};
const normalizeHeader = (h) =>
  h
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
const getVal = (row, keys) => {
  for (let k of keys) {
    const t = normalizeHeader(k);
    const m = Object.keys(row).find((r) => normalizeHeader(r) === t);
    if (m && row[m] !== undefined && row[m] !== "") return row[m];
  }
  return null;
};

const parseCSVRobust = (csvText) => {
  if (!csvText) return [];
  const lines = csvText.split(/\r?\n/);
  const rows = [];
  let cur = "";
  for (let i = 0; i < lines.length; i++) {
    cur += (cur === "" ? "" : "\n") + lines[i];
    if ((cur.match(/"/g) || []).length % 2 === 0) {
      rows.push(cur);
      cur = "";
    }
  }
  if (rows.length === 0) return [];
  const delimiter =
    (rows[0].match(/;/g) || []).length > (rows[0].match(/,/g) || []).length
      ? ";"
      : ",";
  const parseRow = (str) => {
    const cols = [];
    let col = "",
      inQ = false;
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === '"') {
        if (inQ && str[i + 1] === '"') {
          col += '"';
          i++;
        } else inQ = !inQ;
      } else if (c === delimiter && !inQ) {
        cols.push(col.trim());
        col = "";
      } else col += c;
    }
    cols.push(col.trim());
    return cols;
  };
  const pRows = rows.map(parseRow);
  const h = pRows[0] || [];
  const data = [];
  for (let i = 1; i < pRows.length; i++) {
    const r = pRows[i];
    if (r.length <= 1 && r[0] === "") continue;
    const obj = {};
    h.forEach((k, idx) => {
      obj[k ? k.replace(/^"|"$/g, "").trim() : `Col${idx}`] =
        r[idx] !== undefined ? r[idx].replace(/^"|"$/g, "").trim() : "";
    });
    data.push(obj);
  }
  return data;
};

const parseDataAgendamentoMap = (str) => {
  if (!str) return { ano: "", mes: "" };
  const s = String(str).trim();
  let ano = "",
    mes = "";
  if (s.includes("/")) {
    const p = s.split("/");
    if (p.length >= 3) {
      ano = p[2].substring(0, 4);
      mes = MONTH_NAMES[parseInt(p[1], 10) - 1] || "";
    }
  } else if (s.includes("-")) {
    const p = s.split("-");
    if (p.length >= 3) {
      ano = p[0].length === 4 ? p[0] : p[2].substring(0, 4);
      mes = MONTH_NAMES[parseInt(p[1], 10) - 1] || "";
    }
  }
  return { ano, mes };
};

// --- PROCESSADORES DE DADOS ---
const processEntradaData = (csv) =>
  parseCSVRobust(csv)
    .map((r) => ({
      ...r,
      "Qtd.": parseBrazilianNumber(r["Qnt recebida"] || r["Qtd."]),
      "Valor total": parseBrazilianNumber(r["Valor total"]),
      Ano: r["Ano"] ? String(r["Ano"]).trim() : "",
      Mês: normalizeMonth(r["Mês"]),
      Dia: r["Dia"] ? parseInt(r["Dia"], 10) : 0,
      Status: String(r["Status"] || "").trim(),
    }))
    .filter(
      (r) =>
        r["Qtd."] < 1000000000 &&
        r["Valor total"] < 1000000000 &&
        /[a-zA-ZÀ-ÿ]{3,}/.test(String(r["Categoria do item"] || "").trim())
    );

const processSaidaData = (csv) =>
  parseCSVRobust(csv)
    .map((row) => {
      const d =
        row["Data da coleta"] || row["Data de agendamento de coleta"] || "";
      let mes = "",
        ano = "",
        dia = 0;
      if (d.includes("/")) {
        const p = d.split(" ")[0].split("/");
        dia = parseInt(p[0], 10);
        const m = parseInt(p[1], 10);
        ano = p[2] ? p[2].substring(0, 4) : "";
        if (m >= 1 && m <= 12) mes = MONTH_NAMES[m - 1];
      }
      return {
        ...row,
        Ano: ano,
        Mês: mes,
        Dia: dia,
        Categoria: row["Categoria"] ? String(row["Categoria"]).trim() : "N/A",
        Arrematante: row["ARREMATANTE"]
          ? String(row["ARREMATANTE"]).trim()
          : "N/A",
        Leiloeira: String(row["Leiloeira"] || row["LEILOEIRA"] || "N/A").trim(),
        ValorCusto: parseBrazilianNumber(row["Valor Custo"]),
        ValorVenda: parseBrazilianNumber(
          row["VALOR NF R$"] || row["Valor NF"] || 0
        ),
        ValorRecuperado: parseBrazilianNumber(row["Valor Recuperado"]),
        QtdItens: parseBrazilianNumber(row["Qtd Itens de Lote"]),
        QtdPaletes: parseBrazilianNumber(row["Qtd. Palete/CDL"]),
      };
    })
    .filter((r) => r.Ano && r.ValorCusto > 0);

const processComparativoData = (csv) =>
  parseCSVRobust(csv)
    .map((row) => {
      let entItens = 0,
        saiItens = 0,
        entCusto = 0,
        saiRecup = 0;
      let anoRaw = getVal(row, ["ano", "year"]) || "";
      let mesRaw = getVal(row, ["mes", "mês", "month"]) || "";
      let dataRaw = getVal(row, ["data", "periodo", "date"]);
      let catRaw =
        getVal(row, [
          "categoria",
          "categoria do item",
          "category",
          "classificacao",
        ]) || "Geral";

      if (dataRaw && dataRaw.includes("/")) {
        const p = dataRaw.split("/");
        if (p.length >= 3) {
          if (!anoRaw) anoRaw = p[2].length === 2 ? "20" + p[2] : p[2];
          const mIdx = parseInt(p[1], 10);
          if (!mesRaw && mIdx >= 1 && mIdx <= 12)
            mesRaw = MONTH_NAMES[mIdx - 1];
        }
      }
      entItens = parseBrazilianNumber(
        getVal(row, [
          "qtd. entrada",
          "qtd entrada",
          "entrada (itens)",
          "entrada",
        ])
      );
      saiItens = parseBrazilianNumber(
        getVal(row, [
          "qtd. saída",
          "qtd. saída",
          "qtd saida",
          "saida (itens)",
          "saída (itens)",
          "saida",
        ])
      );
      entCusto = parseBrazilianNumber(
        getVal(row, ["entrada $", "entrada (custo)", "custo entrada"])
      );
      saiRecup = parseBrazilianNumber(
        getVal(row, [
          "saida $",
          "saída $",
          "saida (recuperado)",
          "saída (recuperado)",
        ])
      );

      const tipoStr = getVal(row, ["tipo", "type", "movimento", "operacao"]);
      if (tipoStr && entCusto === 0 && saiRecup === 0) {
        const tipo = String(tipoStr).toUpperCase();
        const q = parseBrazilianNumber(
          getVal(row, ["qtd", "quantidade", "itens", "qtd.", "volume"])
        );
        const v = parseBrazilianNumber(
          getVal(row, [
            "valor",
            "custo",
            "recuperado",
            "valor total",
            "montante",
            "financeiro",
            "total",
          ])
        );
        if (tipo.includes("ENTRADA")) {
          entItens = entItens || q;
          entCusto = entCusto || v;
        } else if (tipo.includes("SAIDA") || tipo.includes("SAÍDA")) {
          saiItens = saiItens || q;
          saiRecup = saiRecup || v;
        }
      }
      return {
        Ano: String(anoRaw).trim() || "2024",
        Mês: mesRaw ? normalizeMonth(mesRaw).substring(0, 3) : "jan",
        MêsCompleto: normalizeMonth(mesRaw) || "janeiro",
        Categoria: String(catRaw).trim(),
        entItens,
        saiItens,
        entCusto,
        saiRecup,
      };
    })
    .filter(
      (r) =>
        (r.entItens > 0 ||
          r.saiItens > 0 ||
          r.entCusto > 0 ||
          r.saiRecup > 0) &&
        parseInt(r.Ano) >= 2023
    );

const processFluxoData = (csv) => {
  const lines = csv.split(/\r?\n/);
  const rows = [];
  let cur = "";
  for (let i = 0; i < lines.length; i++) {
    cur += (cur === "" ? "" : "\n") + lines[i];
    if ((cur.match(/"/g) || []).length % 2 === 0) {
      rows.push(cur);
      cur = "";
    }
  }
  if (rows.length === 0)
    return { flowData: [], procTotals: { lotes: 0, itens: 0, custo: 0 } };

  const delimiter =
    (rows[0].match(/;/g) || []).length > (rows[0].match(/,/g) || []).length
      ? ";"
      : ",";
  const parseRow = (str) => {
    const cols = [];
    let col = "",
      inQ = false;
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === '"') {
        if (inQ && str[i + 1] === '"') {
          col += '"';
          i++;
        } else inQ = !inQ;
      } else if (c === delimiter && !inQ) {
        cols.push(col.trim());
        col = "";
      } else col += c;
    }
    cols.push(col.trim());
    return cols;
  };

  const parsedRows = rows.map(parseRow);
  const processedFlow = FLOW_CONFIG.map((config) => {
    const fRow = parsedRows.find((r) =>
      r.some(
        (c) =>
          c?.replace(/^"|"$/g, "").trim().toLowerCase() ===
          config.status.toLowerCase()
      )
    );
    if (fRow) {
      const sIdx = fRow.findIndex(
        (c) =>
          c?.replace(/^"|"$/g, "").trim().toLowerCase() ===
          config.status.toLowerCase()
      );
      return {
        ...config,
        lotes: parseBrazilianNumber(fRow[sIdx + 1]),
        itens: parseBrazilianNumber(fRow[sIdx + 2]),
        custo: parseBrazilianNumber(fRow[sIdx + 3]),
      };
    }
    return { ...config, lotes: 0, itens: 0, custo: 0 };
  });

  const parsedObj = parseCSVRobust(csv);
  let pLotes = 0,
    pItens = 0,
    pCusto = 0;

  parsedObj.forEach((row) => {
    pLotes += parseBrazilianNumber(
      getVal(row, [
        "Qtd. Lotes processo",
        "Lotes processo",
        "Qtd Lotes processo",
      ])
    );
    pItens += parseBrazilianNumber(
      getVal(row, [
        "Qtd. Itens processo",
        "Itens processo",
        "Qtd Itens processo",
      ])
    );
    pCusto += parseBrazilianNumber(
      getVal(row, ["Custo processo", "Custo Processo"])
    );
  });

  return {
    flowData: processedFlow,
    procTotals: { lotes: pLotes, itens: pItens, custo: pCusto },
  };
};

const processMapeamentoData = (csv) =>
  parseCSVRobust(csv)
    .map((row) => {
      const dt = getVal(row, [
        "Data de agendamento de coleta",
        "Data de Agendamento",
      ]);
      const { ano, mes } = parseDataAgendamentoMap(dt);
      const st = String(getVal(row, ["Estado", "UF"]) || "").trim();
      return {
        arrematante: getVal(row, ["Arrematantes", "Arrematante"]),
        estado: ufMapForward[st] || st,
        dataAgendamento: dt,
        ano,
        mes,
        origem: String(getVal(row, ["Origem"]) || "")
          .trim()
          .toUpperCase(),
        coletado: String(getVal(row, ["Coletado ?", "Coletado"]) || "")
          .trim()
          .toUpperCase(),
        valorCusto: parseBrazilianNumber(getVal(row, ["Valor Custo", "Custo"])),
        valorVendido: parseBrazilianNumber(
          getVal(row, ["VALOR NF R$", "Valor NF"])
        ),
        valorRecuperado: parseBrazilianNumber(
          getVal(row, ["Valor Recuperado", "Recuperado"])
        ),
        qtdItensLote: parseBrazilianNumber(
          getVal(row, [
            "Qtd Itens de Lote",
            "Qtd. itens",
            "Qtd Itens",
            "Quantidade",
          ])
        ),
      };
    })
    .filter(
      (r) =>
        r.origem === "LEVE" && r.coletado === "SIM" && r.arrematante && r.estado
    );

const processEstoqueData = (csv) => {
  if (!csv) return [];
  return parseCSVRobust(csv);
};

// --- COMPONENTES UI COMPARTILHADOS ---

const renderDonutLabel = ({
  cx,
  cy,
  midAngle,
  outerRadius,
  percent,
  fill,
  isLightMode,
}) => {
  if (percent < 0.02) return null;
  const RADIAN = Math.PI / 180;
  const r = outerRadius + 15;
  return (
    <text
      x={cx + r * Math.cos(-midAngle * RADIAN)}
      y={cy + r * Math.sin(-midAngle * RADIAN)}
      fill={fill}
      textAnchor={cx + r * Math.cos(-midAngle * RADIAN) > cx ? "start" : "end"}
      dominantBaseline="central"
      fontSize={12}
      fontFamily="monospace"
      fontWeight="bold"
      style={{
        textShadow: isLightMode ? "none" : "1px 1px 3px rgba(0,0,0,0.9)",
      }}
    >
      {`${(percent * 100).toFixed(1)}%`}
    </text>
  );
};

const SectionHeader = ({ title, isLightMode }) => (
  <div
    className={`w-full flex justify-center items-center py-2 px-3 relative z-10 border-b backdrop-blur-sm rounded-t-md ${
      isLightMode
        ? "bg-gray-50/80 border-gray-200"
        : "bg-[#0A0D14]/80 border-[#1A2332]"
    }`}
  >
    <div className="flex items-center gap-2">
      <span
        className={`w-2 h-0.5 ${
          isLightMode ? "bg-[#007489]" : "bg-[#00E5FF] shadow-[0_0_5px_#00E5FF]"
        }`}
      ></span>
      <h3
        className={`font-black text-[9px] md:text-[11px] uppercase tracking-[0.2em] text-center ${
          isLightMode
            ? "text-[#007489]"
            : "text-[#00E5FF] drop-shadow-[0_0_8px_rgba(0,229,255,0.6)]"
        }`}
      >
        {title}
      </h3>
      <span
        className={`w-2 h-0.5 ${
          isLightMode ? "bg-[#007489]" : "bg-[#00E5FF] shadow-[0_0_5px_#00E5FF]"
        }`}
      ></span>
    </div>
  </div>
);

const MechPanel = ({ title, children, isLightMode }) => (
  <div
    className={`flex flex-col h-full w-full rounded-md border relative overflow-hidden group ${
      isLightMode
        ? "bg-white border-gray-200 shadow-sm"
        : "bg-[#0D1117] border-[#00E5FF]/20 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
    }`}
  >
    <div
      className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 z-20 pointer-events-none rounded-tl-md ${
        isLightMode ? "border-[#007489]" : "border-[#00E5FF]"
      }`}
    ></div>
    <div
      className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 z-20 pointer-events-none rounded-br-md ${
        isLightMode ? "border-[#007489]" : "border-[#00E5FF]"
      }`}
    ></div>
    <div
      className="absolute inset-0 pointer-events-none z-0 opacity-[0.03]"
      style={{
        backgroundImage: isLightMode
          ? "linear-gradient(#007489 1px, transparent 1px), linear-gradient(90deg, #007489 1px, transparent 1px)"
          : "linear-gradient(#00E5FF 1px, transparent 1px), linear-gradient(90deg, #00E5FF 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }}
    ></div>
    <SectionHeader title={title} isLightMode={isLightMode} />
    <div className="flex-1 w-full min-h-0 relative z-10 p-2 md:p-3 pt-6 flex flex-col">
      {children}
    </div>
  </div>
);

const PanelHeader = ({
  title,
  icon: Icon,
  colorTheme,
  isLightMode,
  setIsLightMode,
  onRefresh,
  isRefreshing,
  lastUpdated,
  filters,
}) => {
  const themeMap = getThemeColors(isLightMode);
  const theme = {
    bgLight: `border-${colorTheme}-200`,
    bgDark: `bg-[${themeMap[colorTheme]?.main}]/10 border-[${themeMap[colorTheme]?.main}]/30 shadow-[0_0_15px_rgba(${themeMap[colorTheme]?.main},0.2)]`,
    textLight: `text-[${themeMap[colorTheme]?.shadow}]`,
    textDark: `text-[${themeMap[colorTheme]?.main}] drop-shadow-[0_0_8px_rgba(${themeMap[colorTheme]?.main},0.6)]`,
  };

  return (
    <header className="flex flex-col xl:flex-row justify-between items-center mb-3 shrink-0 gap-3 md:gap-4 w-full">
      <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 w-full xl:w-auto justify-center xl:justify-start">
        <div className="flex items-center gap-3 animate-heartbeat-scale">
          <div
            className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center border shrink-0 transition-colors ${
              isLightMode ? `bg-white ${theme.bgLight} shadow-sm` : theme.bgDark
            }`}
          >
            <Icon
              className={
                isLightMode ? theme.textLight : theme.textDark.split(" ")[0]
              }
              size={18}
            />
          </div>
          <div>
            <h1
              className={`text-base md:text-lg font-bold uppercase ${
                isLightMode ? theme.textLight : theme.textDark
              }`}
              style={{ letterSpacing: "0.15em" }}
            >
              {title}
            </h1>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap justify-center items-center gap-2 md:gap-3 w-full xl:w-auto xl:justify-end">
        {filters}
        <button
          onClick={() => onRefresh(true)}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 group ${
            isLightMode
              ? "bg-white border-gray-200 shadow-sm hover:border-[#007489]"
              : "bg-[#0D1117] border-[#1A2332] shadow-[0_0_15px_rgba(0,0,0,0.3)] hover:border-[#00E5FF]"
          }`}
        >
          <RefreshCw
            size={14}
            className={`${isRefreshing ? "animate-spin" : ""} ${
              isLightMode
                ? "text-[#007489]"
                : "text-[#00E5FF] group-hover:drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]"
            }`}
          />
          <div className="flex flex-col text-left hidden sm:flex">
            <span
              className={`text-[8px] font-bold uppercase tracking-widest ${
                isLightMode ? "text-gray-500" : "text-[#8B949E]"
              }`}
            >
              Atualizar
            </span>
            <span
              className={`text-[9px] font-mono ${
                isLightMode ? "text-gray-800" : "text-white"
              }`}
            >
              ATT:{" "}
              {lastUpdated.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </button>
        <button
          onClick={() => setIsLightMode(!isLightMode)}
          className={`flex items-center justify-center p-2.5 rounded-xl border transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 ${
            isLightMode
              ? "bg-white border-gray-200 text-gray-600 hover:text-[#007489]"
              : "bg-[#0D1117] border-[#1A2332] text-[#00E5FF] hover:border-[#00E5FF]"
          } shadow-sm`}
          title="Alternar Tema"
        >
          {isLightMode ? (
            <Moon size={16} />
          ) : (
            <Sun
              size={16}
              className="drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]"
            />
          )}
        </button>
      </div>
    </header>
  );
};

// ==========================================
// CARDS KPI
// ==========================================

const NeonKpiCard = ({
  title,
  value,
  icon: Icon,
  colorTheme,
  isCurrency = false,
  isPercentage = false,
  isLightMode,
  forceWhiteText = false,
  isFeatured = false,
}) => {
  const themeMap = getThemeColors(isLightMode);
  const { main: mainColor, shadow: shadowColor } =
    themeMap[colorTheme] || themeMap.cyan;

  let displayValue = value;
  if (isCurrency) displayValue = formatBRL(value);
  else if (isPercentage) displayValue = `${Number(value).toFixed(2)}%`;
  else displayValue = typeof value === "number" ? formatNumber(value) : value;

  return (
    <div
      className={`flex flex-col justify-between p-3 md:p-4 rounded-xl border-2 w-full h-full mb-[6px] transition-transform hover:-translate-y-0.5 ${
        isLightMode ? "bg-white" : "bg-[#090B10]"
      } ${isFeatured ? "ring-2 ring-lime-500/30" : ""}`}
      style={{
        borderColor: mainColor,
        boxShadow: `0px 6px 0px ${shadowColor}`,
      }}
    >
      <div className="flex justify-between items-start mb-3">
        <span
          className="text-[10px] lg:text-[11px] font-bold uppercase tracking-widest"
          style={{
            color: mainColor,
            textShadow: isLightMode ? "none" : `0 0 5px ${mainColor}80`,
          }}
        >
          {title}
        </span>
        <div
          className={`p-1.5 rounded-md ${
            isLightMode ? "bg-gray-100" : "bg-[#1A2332]"
          }`}
        >
          {Icon && <Icon size={14} color={mainColor} />}
        </div>
      </div>
      <div>
        <span
          className="text-xl md:text-2xl lg:text-3xl font-black tracking-tight"
          style={{
            color: forceWhiteText
              ? isLightMode
                ? "#1e293b"
                : "#ffffff"
              : mainColor,
            textShadow:
              forceWhiteText || isLightMode ? "none" : `0 0 8px ${mainColor}80`,
          }}
        >
          {displayValue}
        </span>
      </div>
    </div>
  );
};

const NeonDualKpiCard = ({
  containerColorTheme,
  item1,
  item2,
  isLightMode,
}) => {
  const themeMap = getThemeColors(isLightMode);
  const containerTheme = themeMap[containerColorTheme] || themeMap.cyan;
  const t1 = themeMap[item1.colorTheme] || themeMap.cyan;
  const t2 = themeMap[item2.colorTheme] || themeMap.cyan;

  const formatVal = (val, isCur, isPct) => {
    if (isCur) return formatBRL(val);
    if (isPct) return `${Number(val).toFixed(2)}%`;
    return typeof val === "number" ? formatNumber(val) : val;
  };

  return (
    <div
      className={`flex flex-col sm:flex-row justify-between p-3 md:p-4 rounded-xl border-2 w-full h-full mb-[6px] transition-transform hover:-translate-y-0.5 ${
        isLightMode ? "bg-white" : "bg-[#090B10]"
      }`}
      style={{
        borderColor: containerTheme.main,
        boxShadow: `0px 6px 0px ${containerTheme.shadow}`,
      }}
    >
      <div className="flex flex-col justify-between flex-1 pb-3 sm:pb-0 sm:pr-3 md:pr-4 border-b sm:border-b-0 sm:border-r border-dashed border-gray-500/30">
        <div className="flex justify-between items-start mb-3">
          <span
            className="text-[10px] lg:text-[11px] font-bold uppercase tracking-widest"
            style={{
              color: t1.main,
              textShadow: isLightMode ? "none" : `0 0 5px ${t1.main}80`,
            }}
          >
            {item1.title}
          </span>
          {item1.icon && (
            <div
              className={`p-1.5 rounded-md ${
                isLightMode ? "bg-gray-100" : "bg-[#1A2332]"
              }`}
            >
              <item1.icon size={14} color={t1.main} />
            </div>
          )}
        </div>
        <div>
          <span
            className="text-lg md:text-xl lg:text-2xl font-black tracking-tight"
            style={{
              color: item1.forceWhiteText
                ? isLightMode
                  ? "#1e293b"
                  : "#ffffff"
                : t1.main,
              textShadow:
                item1.forceWhiteText || isLightMode
                  ? "none"
                  : `0 0 8px ${t1.main}80`,
            }}
          >
            {formatVal(item1.value, item1.isCurrency, item1.isPercentage)}
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between flex-1 pt-3 sm:pt-0 sm:pl-3 md:pl-4">
        <div className="flex justify-between items-start mb-3">
          <span
            className="text-[10px] lg:text-[11px] font-bold uppercase tracking-widest"
            style={{
              color: t2.main,
              textShadow: isLightMode ? "none" : `0 0 5px ${t2.main}80`,
            }}
          >
            {item2.title}
          </span>
          {item2.icon && (
            <div
              className={`p-1.5 rounded-md ${
                isLightMode ? "bg-gray-100" : "bg-[#1A2332]"
              }`}
            >
              <item2.icon size={14} color={t2.main} />
            </div>
          )}
        </div>
        <div>
          <span
            className="text-lg md:text-xl lg:text-2xl font-black tracking-tight"
            style={{
              color: item2.forceWhiteText
                ? isLightMode
                  ? "#1e293b"
                  : "#ffffff"
                : t2.main,
              textShadow:
                item2.forceWhiteText || isLightMode
                  ? "none"
                  : `0 0 8px ${t2.main}80`,
            }}
          >
            {formatVal(item2.value, item2.isCurrency, item2.isPercentage)}
          </span>
        </div>
      </div>
    </div>
  );
};

const NeonTripleKpiCard = ({
  containerColorTheme,
  item1,
  item2,
  item3,
  isLightMode,
}) => {
  const themeMap = getThemeColors(isLightMode);
  const containerTheme = themeMap[containerColorTheme] || themeMap.cyan;
  const t1 = themeMap[item1.colorTheme] || themeMap.cyan;
  const t2 = themeMap[item2.colorTheme] || themeMap.cyan;
  const t3 = themeMap[item3.colorTheme] || themeMap.cyan;

  const formatVal = (val, isCur, isPct) => {
    if (isCur) return formatBRL(val);
    if (isPct) return `${Number(val).toFixed(2)}%`;
    return typeof val === "number" ? formatNumber(val) : val;
  };

  return (
    <div
      className={`flex flex-col md:flex-row justify-between p-3 md:p-4 rounded-xl border-2 w-full h-full mb-[6px] transition-transform hover:-translate-y-0.5 ${
        isLightMode ? "bg-white" : "bg-[#090B10]"
      }`}
      style={{
        borderColor: containerTheme.main,
        boxShadow: `0px 6px 0px ${containerTheme.shadow}`,
      }}
    >
      <div className="flex flex-col justify-between flex-1 pb-3 md:pb-0 md:pr-3 border-b md:border-b-0 md:border-r border-dashed border-gray-500/30">
        <div className="flex justify-between items-start mb-3">
          <span
            className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest"
            style={{
              color: t1.main,
              textShadow: isLightMode ? "none" : `0 0 5px ${t1.main}80`,
            }}
          >
            {item1.title}
          </span>
          {item1.icon && (
            <div
              className={`p-1.5 rounded-md ${
                isLightMode ? "bg-gray-100" : "bg-[#1A2332]"
              }`}
            >
              <item1.icon size={14} color={t1.main} />
            </div>
          )}
        </div>
        <div>
          <span
            className="text-lg md:text-xl lg:text-2xl font-black tracking-tight"
            style={{
              color: item1.forceWhiteText
                ? isLightMode
                  ? "#1e293b"
                  : "#ffffff"
                : t1.main,
              textShadow:
                item1.forceWhiteText || isLightMode
                  ? "none"
                  : `0 0 8px ${t1.main}80`,
            }}
          >
            {formatVal(item1.value, item1.isCurrency, item1.isPercentage)}
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between flex-1 py-3 md:py-0 md:px-3 border-b md:border-b-0 md:border-r border-dashed border-gray-500/30">
        <div className="flex justify-between items-start mb-3">
          <span
            className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest"
            style={{
              color: t2.main,
              textShadow: isLightMode ? "none" : `0 0 5px ${t2.main}80`,
            }}
          >
            {item2.title}
          </span>
          {item2.icon && (
            <div
              className={`p-1.5 rounded-md ${
                isLightMode ? "bg-gray-100" : "bg-[#1A2332]"
              }`}
            >
              <item2.icon size={14} color={t2.main} />
            </div>
          )}
        </div>
        <div>
          <span
            className="text-lg md:text-xl lg:text-2xl font-black tracking-tight"
            style={{
              color: item2.forceWhiteText
                ? isLightMode
                  ? "#1e293b"
                  : "#ffffff"
                : t2.main,
              textShadow:
                item2.forceWhiteText || isLightMode
                  ? "none"
                  : `0 0 8px ${t2.main}80`,
            }}
          >
            {formatVal(item2.value, item2.isCurrency, item2.isPercentage)}
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between flex-1 pt-3 md:pt-0 md:pl-3">
        <div className="flex justify-between items-start mb-3">
          <span
            className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest"
            style={{
              color: t3.main,
              textShadow: isLightMode ? "none" : `0 0 5px ${t3.main}80`,
            }}
          >
            {item3.title}
          </span>
          {item3.icon && (
            <div
              className={`p-1.5 rounded-md ${
                isLightMode ? "bg-gray-100" : "bg-[#1A2332]"
              }`}
            >
              <item3.icon size={14} color={t3.main} />
            </div>
          )}
        </div>
        <div>
          <span
            className="text-lg md:text-xl lg:text-2xl font-black tracking-tight"
            style={{
              color: item3.forceWhiteText
                ? isLightMode
                  ? "#1e293b"
                  : "#ffffff"
                : t3.main,
              textShadow:
                item3.forceWhiteText || isLightMode
                  ? "none"
                  : `0 0 8px ${t3.main}80`,
            }}
          >
            {formatVal(item3.value, item3.isCurrency, item3.isPercentage)}
          </span>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// FUNÇÃO AUXILIAR PARA CORES DO TOOLTIP
// ==========================================
const resolveTooltipColor = (entry, isLightMode) => {
  const c = entry.color || entry.fill;
  if (typeof c === "string") {
    if (c.includes("cyanGrad")) return isLightMode ? LIGHT_CYAN : NEON_CYAN;
    if (c.includes("pinkGrad")) return isLightMode ? LIGHT_PINK : NEON_PINK;
    if (c.includes("orangeGrad"))
      return isLightMode ? LIGHT_ORANGE : NEON_ORANGE;
  }
  return c;
};

// ==========================================
// ABA 1: PAINEL DE ENTRADA
// ==========================================
function PainelEntrada({
  data,
  isLightMode,
  setIsLightMode,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) {
  const [selectedYear, setSelectedYear] = useState("Todos");
  const [selectedMonth, setSelectedMonth] = useState("Todos");

  useEffect(() => {
    if (!data || data.length === 0) return;
    const years = [
      ...new Set(data.map((item) => item["Ano"]).filter(Boolean)),
    ].sort();
    if (years.length > 0 && selectedYear === "Todos") {
      const latestYear = years[years.length - 1];
      setSelectedYear(latestYear);
      const monthsInLatestYear = data
        .filter((i) => i["Ano"] === latestYear)
        .map((i) => i["Mês"]);
      let maxMonthIndex = -1;
      monthsInLatestYear.forEach((m) => {
        const idx = MONTH_NAMES.indexOf(m);
        if (idx > maxMonthIndex) maxMonthIndex = idx;
      });
      if (maxMonthIndex !== -1) setSelectedMonth(MONTH_NAMES[maxMonthIndex]);
    }
  }, [data]);

  const availableYears = useMemo(
    () => [
      "Todos",
      ...[...new Set(data.map((item) => item["Ano"]).filter(Boolean))].sort(),
    ],
    [data]
  );
  const availableMonths = useMemo(() => {
    const months = [
      ...new Set(data.map((item) => item["Mês"]).filter(Boolean)),
    ];
    months.sort((a, b) => MONTH_NAMES.indexOf(a) - MONTH_NAMES.indexOf(b));
    return ["Todos", ...months];
  }, [data]);

  const { allEntradas, allRecusados } = useMemo(() => {
    const entradas = [];
    const recusados = [];
    data.forEach((item) => {
      const status = String(item["Status"] || "")
        .trim()
        .toUpperCase();
      if (status.includes("RECEBIDO")) entradas.push(item);
      else if (status.includes("RECUSA")) recusados.push(item);
    });
    return { allEntradas: entradas, allRecusados: recusados };
  }, [data]);

  const filteredEntradas = useMemo(
    () =>
      allEntradas.filter(
        (item) =>
          (selectedYear === "Todos" || item["Ano"] === selectedYear) &&
          (selectedMonth === "Todos" || item["Mês"] === selectedMonth)
      ),
    [allEntradas, selectedYear, selectedMonth]
  );

  const filteredRecusados = useMemo(
    () =>
      allRecusados.filter(
        (item) =>
          (selectedYear === "Todos" || item["Ano"] === selectedYear) &&
          (selectedMonth === "Todos" || item["Mês"] === selectedMonth)
      ),
    [allRecusados, selectedYear, selectedMonth]
  );

  const entradasAnoSelecionado = useMemo(
    () =>
      allEntradas.filter(
        (item) => selectedYear === "Todos" || item["Ano"] === selectedYear
      ),
    [allEntradas, selectedYear]
  );

  const kpis = useMemo(() => {
    const sumData = (arr) =>
      arr.reduce(
        (acc, curr) => ({
          qtd: acc.qtd + (curr["Qtd."] || 0),
          custo: acc.custo + (curr["Valor total"] || 0),
        }),
        { qtd: 0, custo: 0 }
      );
    const ent = sumData(filteredEntradas);
    const rec = sumData(filteredRecusados);
    return {
      qtdEntrada: ent.qtd,
      custoEntrada: ent.custo,
      qtdRecusado: rec.qtd,
      custoRecusado: rec.custo,
    };
  }, [filteredEntradas, filteredRecusados]);

  const dailyData = useMemo(() => {
    const days = Array.from({ length: 31 }, (_, i) => ({
      dia: String(i + 1).padStart(2, "0"),
      qtd: 0,
    }));
    filteredEntradas.forEach((item) => {
      const dia = item["Dia"];
      if (dia >= 1 && dia <= 31) days[dia - 1].qtd += item["Qtd."] || 0;
    });
    return days;
  }, [filteredEntradas]);

  const monthlyData = useMemo(() => {
    const result = MONTH_NAMES.map((m) => ({
      mes: m.substring(0, 3),
      qtd: 0,
      custo: 0,
    }));
    entradasAnoSelecionado.forEach((item) => {
      const mIndex = MONTH_NAMES.indexOf(item["Mês"]);
      if (mIndex !== -1) {
        result[mIndex].qtd += item["Qtd."] || 0;
        result[mIndex].custo += item["Valor total"] || 0;
      }
    });
    return result;
  }, [entradasAnoSelecionado]);

  const yearlyData = useMemo(() => {
    const yearsMap = {};
    allEntradas.forEach((item) => {
      const ano = item["Ano"];
      if (!ano) return;
      if (!yearsMap[ano]) yearsMap[ano] = { name: ano, qtd: 0, custo: 0 };
      yearsMap[ano].qtd += item["Qtd."] || 0;
      yearsMap[ano].custo += item["Valor total"] || 0;
    });
    return Object.values(yearsMap).sort((a, b) =>
      String(a.name).localeCompare(String(b.name))
    );
  }, [allEntradas]);

  const generateTableData = (columnName) => {
    const map = {};
    let totalQtd = 0;
    filteredEntradas.forEach((item) => {
      let key = item[columnName] || "N/A";
      const qtd = item["Qtd."] || 0;
      const custo = item["Valor total"] || 0;
      if (!map[key]) map[key] = { name: key, qtd: 0, custo: 0 };
      map[key].qtd += qtd;
      map[key].custo += custo;
      totalQtd += qtd;
    });
    const allItems = Object.values(map).sort((a, b) => b.qtd - a.qtd);
    let itemsWithPct = allItems.map((item) => {
      const exactPct = totalQtd > 0 ? (item.qtd / totalQtd) * 100 : 0;
      return { ...item, exactPct, intPct: Math.floor(exactPct) };
    });
    let currentSum = itemsWithPct.reduce((a, b) => a + b.intPct, 0);
    let remainder = totalQtd > 0 ? 100 - currentSum : 0;
    itemsWithPct.sort(
      (a, b) => b.exactPct - b.intPct - (a.exactPct - a.intPct)
    );
    for (let i = 0; i < remainder && i < itemsWithPct.length; i++)
      itemsWithPct[i].intPct += 1;
    itemsWithPct.sort((a, b) => b.qtd - a.qtd);
    return itemsWithPct.slice(0, 10).map((item) => ({
      ...item,
      percent: item.intPct,
      exactPercent: item.exactPct,
    }));
  };

  const tableCategoria = useMemo(
    () => generateTableData("Categoria do item"),
    [filteredEntradas]
  );
  const tableMotivo = useMemo(
    () => generateTableData("Situação do item"),
    [filteredEntradas]
  );
  const tableMarca = useMemo(
    () => generateTableData("Marcas"),
    [filteredEntradas]
  );
  const tableSetor = useMemo(
    () => generateTableData("Setor"),
    [filteredEntradas]
  );

  const CustomTooltipEntrada = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const bg = isLightMode
        ? "bg-white/95 border-gray-200 shadow-lg"
        : "bg-[#0A0D14]/90 border-[#00E5FF]/30 shadow-[0_0_15px_rgba(229,255,255,0.1)]";
      const textTitle = isLightMode
        ? "text-gray-600 border-gray-200"
        : "text-[#8B949E] border-[#2A3143]";
      return (
        <div className={`${bg} border p-2 rounded-lg backdrop-blur-md z-50`}>
          <p
            className={`${textTitle} text-[11px] font-bold uppercase tracking-widest mb-1 border-b pb-1`}
          >
            {label}
          </p>
          {payload.map((entry, index) => {
            const tooltipColor = resolveTooltipColor(entry, isLightMode);
            return (
              <div
                key={index}
                className="flex items-center gap-2 text-[11px] font-mono my-1"
              >
                <span
                  style={{ color: tooltipColor }}
                  className="font-bold drop-shadow-sm"
                >
                  {entry.name === "custo" || entry.name === "Financeiro"
                    ? "CUSTO"
                    : "QTD"}
                  :
                </span>
                <span
                  style={{ color: tooltipColor }}
                  className="font-bold drop-shadow-sm"
                >
                  {entry.name === "custo" ||
                  entry.name === "Financeiro" ||
                  entry.dataKey === "custo"
                    ? formatBRL(entry.value)
                    : formatNumber(entry.value)}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  const NeonDataTable = ({ title, tableData, headers }) => {
    const bgHeaderCols = isLightMode
      ? "bg-gray-100/80 border-gray-200 text-gray-500"
      : "bg-[#151925]/80 border-[#2A3143] text-[#8B949E]";
    const textColorName = isLightMode ? "text-[#8800CC]" : "text-[#B900FF]";
    return (
      <div
        className={`flex flex-col h-full rounded-md border ${
          isLightMode
            ? "bg-white border-gray-200"
            : "bg-[#0D1117] border-[#00E5FF]/20 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
        } overflow-hidden relative min-h-0 transition-colors duration-300`}
      >
        <SectionHeader title={title} isLightMode={isLightMode} />
        <div
          className={`flex ${bgHeaderCols} text-[10px] md:text-[11px] font-bold uppercase tracking-widest border-b p-1.5 px-2 md:px-3 shrink-0 text-center z-10 relative`}
        >
          <div className="flex-1 text-center">{headers[0]}</div>
          <div className="w-14 md:w-16 text-center">{headers[1]}</div>
          <div className="w-14 md:w-16 text-center">{headers[2]}</div>
          <div className="w-20 md:w-24 text-center">{headers[3]}</div>
        </div>
        <div
          className={`flex-1 overflow-y-auto custom-scrollbar rounded-b-lg z-10 relative`}
        >
          {tableData.map((row, idx) => (
            <div
              key={idx}
              className={`flex items-center text-[10px] md:text-[12px] p-2 px-2 md:px-3 font-medium transition-colors ${
                isLightMode ? "hover:bg-gray-100" : "hover:bg-[#1E2536]"
              } ${
                idx % 2 === 0
                  ? isLightMode
                    ? "bg-white/60"
                    : "bg-[#121620]/60"
                  : isLightMode
                  ? "bg-gray-50/60"
                  : "bg-[#151A26]/60"
              }`}
            >
              <div
                className={`flex-1 truncate px-1 md:px-2 ${textColorName} font-bold tracking-wider text-center`}
                title={row.name}
              >
                {row.name}
              </div>
              <div
                className={`w-14 md:w-16 text-center ${
                  isLightMode ? "text-[#007489]" : "text-[#00E5FF]"
                } font-mono`}
              >
                {formatNumber(row.qtd)}
              </div>
              <div className="w-14 md:w-16 flex items-center justify-center relative h-4 md:h-5">
                <div
                  className={`absolute left-0 top-1 bottom-1 w-full rounded-full overflow-hidden border ${
                    isLightMode
                      ? "bg-gray-200 border-gray-300"
                      : "bg-[#0A0D14] border-[#2A3143]"
                  }`}
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#00E5FF] to-[#B900FF] rounded-full transition-all duration-1000"
                    style={{
                      width: `${Math.min(
                        row.exactPercent || row.percent,
                        100
                      )}%`,
                    }}
                  />
                </div>
                <span className="relative z-10 text-[9px] md:text-[10px] text-white font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] ml-1">
                  {row.percent}%
                </span>
              </div>
              <div
                className={`w-20 md:w-24 text-center ${
                  isLightMode ? "text-[#008033]" : "text-[#00FF66]"
                } font-mono`}
              >
                {formatBRL(row.custo)}
              </div>
            </div>
          ))}
          {tableData.length === 0 && (
            <div
              className={`text-center p-4 text-[11px] font-mono ${
                isLightMode ? "text-gray-400" : "text-[#8B949E]"
              }`}
            >
              NO DATA FOUND_
            </div>
          )}
        </div>
      </div>
    );
  };

  const gridStroke = isLightMode ? "#E5E7EB" : "#2A3143";
  const axisTickFill = isLightMode ? "#6B7280" : "#8B949E";

  const filters = (
    <div
      className={`flex flex-wrap items-center justify-center gap-1.5 md:gap-3 p-1.5 md:p-2 px-2 md:px-4 rounded-xl border transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer overflow-x-auto max-w-full custom-scrollbar ${
        isLightMode
          ? "bg-white border-gray-200 shadow-sm hover:border-[#007489]"
          : "bg-[#0D1117] border-[#1A2332] shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:border-[#00E5FF]"
      }`}
    >
      <div className="flex items-center gap-1.5 md:gap-3">
        <Calendar
          size={16}
          className={isLightMode ? "text-[#007489]" : "text-[#00E5FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] cursor-pointer ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
        >
          {availableYears.map((ano) => (
            <option
              key={ano}
              value={ano}
              className={isLightMode ? "bg-white" : "bg-[#121620]"}
            >
              {ano}
            </option>
          ))}
        </select>
      </div>
      <div
        className={`w-[1px] h-4 md:h-5 ${
          isLightMode ? "bg-gray-200" : "bg-[#2A3143]"
        }`}
      ></div>
      <div className="flex items-center gap-1.5 md:gap-3">
        <User
          size={16}
          className={isLightMode ? "text-[#8800CC]" : "text-[#B900FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] capitalize cursor-pointer w-16 md:w-20 ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {availableMonths.map((mes) => (
            <option
              key={mes}
              value={mes}
              className={isLightMode ? "bg-white" : "bg-[#121620]"}
            >
              {mes}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-3 overflow-y-auto overflow-x-hidden">
      <PanelHeader
        title="Visão de Entrada"
        icon={ArrowDownToLine}
        colorTheme="cyan"
        isLightMode={isLightMode}
        setIsLightMode={setIsLightMode}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
        filters={filters}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4 shrink-0 mb-4 px-1 pb-1 w-full">
        <NeonDualKpiCard
          containerColorTheme="cyan"
          item1={{
            title: "QTD. ENTRADA",
            value: kpis.qtdEntrada,
            icon: TrendingUp,
            colorTheme: "cyan",
          }}
          item2={{
            title: "CUSTO ENTRADA",
            value: kpis.custoEntrada,
            icon: DollarSign,
            colorTheme: "cyan",
            isCurrency: true,
          }}
          isLightMode={isLightMode}
        />
        <NeonDualKpiCard
          containerColorTheme="red"
          item1={{
            title: "QTD. RECUSADO",
            value: kpis.qtdRecusado,
            icon: TrendingUp,
            colorTheme: "red",
          }}
          item2={{
            title: "CUSTO RECUSADO",
            value: kpis.custoRecusado,
            icon: DollarSign,
            colorTheme: "red",
            isCurrency: true,
          }}
          isLightMode={isLightMode}
        />
      </div>

      <div className="flex flex-col xl:flex-row gap-3 lg:flex-1 lg:min-h-0 w-full pt-2">
        <div className="flex flex-col xl:flex-[7] gap-3 lg:min-h-0 w-full">
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel title="ENTRADA POR DIA" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyData}
                  margin={{ top: 20, right: 15, left: -25, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="dia"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={(props) => <CustomTooltipEntrada {...props} />}
                    cursor={{
                      fill: isLightMode ? "#F3F4F6" : "#1A1F2E",
                      opacity: 0.6,
                    }}
                  />
                  <Bar
                    dataKey="qtd"
                    fill="url(#cyanGrad)"
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  >
                    <LabelList
                      dataKey="qtd"
                      position="top"
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      fontSize={12}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={
                        !isLightMode ? { textShadow: "1px 1px 2px #000" } : {}
                      }
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>

          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel title="ENTRADA POR MÊS" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={monthlyData}
                  margin={{ top: 25, right: 15, left: -15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, (max) => Math.ceil(max * 1.4)]}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                    }}
                    tickFormatter={(v) => formatBRL(v)}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, (max) => Math.ceil(max * 1.1)]}
                    width={80}
                  />
                  <Tooltip
                    content={(props) => <CustomTooltipEntrada {...props} />}
                    cursor={{
                      fill: isLightMode ? "#F3F4F6" : "#1A1F2E",
                      opacity: 0.6,
                    }}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="qtd"
                    fill="url(#cyanGrad)"
                    barSize={50}
                    radius={[4, 4, 0, 0]}
                  >
                    <LabelList
                      dataKey="qtd"
                      position="top"
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={
                        !isLightMode ? { textShadow: "1px 1px 2px #000" } : {}
                      }
                    />
                  </Bar>
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="custo"
                    stroke={isLightMode ? LIGHT_YELLOW : NEON_YELLOW}
                    strokeWidth={2}
                    dot={{
                      fill: isLightMode ? LIGHT_YELLOW : NEON_YELLOW,
                      stroke: isLightMode ? "#FFF" : "#121620",
                      strokeWidth: 2,
                      r: 4,
                    }}
                    activeDot={{ r: 6, fill: "#FFF" }}
                    style={!isLightMode ? { filter: "url(#glowDark)" } : {}}
                  >
                    <LabelList
                      dataKey="custo"
                      position="top"
                      offset={10}
                      fill={isLightMode ? LIGHT_YELLOW : NEON_YELLOW}
                      fontSize={12}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => formatBRL(v)}
                      style={{
                        textShadow: !isLightMode ? "1px 1px 2px #000" : "none",
                      }}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 lg:flex-1 lg:min-h-0 w-full">
            <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
              <MechPanel title="% ANUAL" isLightMode={isLightMode}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 0, bottom: 0, right: 0, left: 0 }}>
                    <Pie
                      data={yearlyData}
                      cx="50%"
                      cy="50%"
                      innerRadius="50%"
                      outerRadius="75%"
                      paddingAngle={4}
                      cornerRadius={8}
                      dataKey="qtd"
                      stroke="none"
                      labelLine={false}
                      label={(props) =>
                        renderDonutLabel({ ...props, isLightMode })
                      }
                    >
                      {yearlyData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            NEON_COLORS_ENTRADA[
                              index % NEON_COLORS_ENTRADA.length
                            ]
                          }
                          style={
                            !isLightMode
                              ? {
                                  filter:
                                    "drop-shadow(0 0 5px rgba(255,255,255,0.2))",
                                }
                              : {}
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={(props) => <CustomTooltipEntrada {...props} />}
                    />
                    <Legend
                      layout="vertical"
                      verticalAlign="middle"
                      align="right"
                      iconType="circle"
                      wrapperStyle={{
                        fontSize: "11px",
                        fontFamily: "monospace",
                        color: axisTickFill,
                        paddingRight: "5px",
                      }}
                      payload={yearlyData.map((item, index) => ({
                        id: item.name,
                        type: "circle",
                        value: item.name,
                        color:
                          NEON_COLORS_ENTRADA[
                            index % NEON_COLORS_ENTRADA.length
                          ],
                      }))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </MechPanel>
            </div>

            <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-[2] flex flex-col">
              <MechPanel title="ENTRADA POR ANO" isLightMode={isLightMode}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={yearlyData}
                    margin={{ top: 25, right: 15, left: -25, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={gridStroke}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{
                        fill: axisTickFill,
                        fontSize: 11,
                        fontFamily: "monospace",
                      }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      hide
                      domain={[0, (max) => Math.ceil(max * 1.4)]}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      hide
                      domain={[0, (max) => Math.ceil(max * 1.1)]}
                    />
                    <Tooltip
                      content={(props) => <CustomTooltipEntrada {...props} />}
                      cursor={{
                        fill: isLightMode ? "#F3F4F6" : "#1A1F2E",
                        opacity: 0.6,
                      }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="qtd"
                      name="Volume"
                      fill="url(#cyanGrad)"
                      barSize={60}
                      radius={[4, 4, 0, 0]}
                    >
                      <LabelList
                        dataKey="qtd"
                        position="top"
                        fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                        fontSize={13}
                        fontFamily="monospace"
                        fontWeight="bold"
                        formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                        style={
                          !isLightMode ? { textShadow: "1px 1px 2px #000" } : {}
                        }
                      />
                    </Bar>
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="custo"
                      name="Financeiro"
                      stroke={isLightMode ? LIGHT_YELLOW : NEON_YELLOW}
                      strokeWidth={2}
                      dot={{
                        fill: isLightMode ? LIGHT_YELLOW : NEON_YELLOW,
                        r: 4,
                        stroke: isLightMode ? "#FFF" : "#121620",
                        strokeWidth: 2,
                      }}
                      style={!isLightMode ? { filter: "url(#glowDark)" } : {}}
                    >
                      <LabelList
                        dataKey="custo"
                        position="top"
                        offset={10}
                        fill={isLightMode ? LIGHT_YELLOW : NEON_YELLOW}
                        fontSize={12}
                        fontFamily="monospace"
                        fontWeight="bold"
                        formatter={(v) => formatBRL(v)}
                        style={{
                          textShadow: !isLightMode
                            ? "1px 1px 2px #000"
                            : "none",
                        }}
                      />
                    </Line>
                  </ComposedChart>
                </ResponsiveContainer>
              </MechPanel>
            </div>
          </div>
        </div>

        <div className="flex flex-col xl:flex-[3] gap-3 lg:min-h-0 w-full">
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <NeonDataTable
              title="RANKING CATEGORIAS"
              tableData={tableCategoria}
              headers={["CATEGORIA", "QTD", "SHARE", "CUSTO"]}
              isLightMode={isLightMode}
            />
          </div>
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <NeonDataTable
              title="DIAGNÓSTICO SITUAÇÃO"
              tableData={tableMotivo}
              headers={["MOTIVO", "QTD", "SHARE", "CUSTO"]}
              isLightMode={isLightMode}
            />
          </div>
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <NeonDataTable
              title="TOP MARCAS"
              tableData={tableMarca}
              headers={["MARCA", "QTD", "SHARE", "CUSTO"]}
              isLightMode={isLightMode}
            />
          </div>
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <NeonDataTable
              title="DIRECIONAMENTO SETOR"
              tableData={tableSetor}
              headers={["SETOR", "QTD", "SHARE", "CUSTO"]}
              isLightMode={isLightMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ABA 2: PAINEL DE SAÍDA
// ==========================================
function PainelSaida({
  data,
  isLightMode,
  setIsLightMode,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) {
  const [selectedYear, setSelectedYear] = useState("Todos");
  const [selectedMonth, setSelectedMonth] = useState("Todos");

  useEffect(() => {
    if (!data || data.length === 0) return;
    const years = [
      ...new Set(data.map((item) => item["Ano"]).filter(Boolean)),
    ].sort();
    if (years.length > 0 && selectedYear === "Todos") {
      const latestYear = years[years.length - 1];
      setSelectedYear(latestYear);
      const monthsInLatestYear = data
        .filter((i) => i["Ano"] === latestYear)
        .map((i) => i["Mês"]);
      let maxMonthIndex = -1;
      monthsInLatestYear.forEach((m) => {
        const idx = MONTH_NAMES.indexOf(m);
        if (idx > maxMonthIndex) maxMonthIndex = idx;
      });
      if (maxMonthIndex !== -1) setSelectedMonth(MONTH_NAMES[maxMonthIndex]);
    }
  }, [data]);

  const availableYears = useMemo(
    () => [
      "Todos",
      ...[...new Set(data.map((i) => i["Ano"]).filter(Boolean))].sort(),
    ],
    [data]
  );
  const availableMonths = useMemo(() => {
    const months = [...new Set(data.map((i) => i["Mês"]).filter(Boolean))];
    months.sort((a, b) => MONTH_NAMES.indexOf(a) - MONTH_NAMES.indexOf(b));
    return ["Todos", ...months];
  }, [data]);
  const filteredData = useMemo(
    () =>
      data.filter(
        (item) =>
          (selectedYear === "Todos" || item["Ano"] === selectedYear) &&
          (selectedMonth === "Todos" || item["Mês"] === selectedMonth)
      ),
    [data, selectedYear, selectedMonth]
  );
  const dataAnoSelecionado = useMemo(
    () =>
      data.filter(
        (item) => selectedYear === "Todos" || item["Ano"] === selectedYear
      ),
    [data, selectedYear]
  );

  const kpis = useMemo(() => {
    const acc = filteredData.reduce(
      (acc, curr) => ({
        lotes: acc.lotes + curr.QtdPaletes,
        itens: acc.itens + curr.QtdItens,
        custo: acc.custo + curr.ValorCusto,
        venda: acc.venda + curr.ValorVenda,
        recuperado: acc.recuperado + curr.ValorRecuperado,
      }),
      { lotes: 0, itens: 0, custo: 0, venda: 0, recuperado: 0 }
    );
    const pctRecup = acc.custo > 0 ? (acc.recuperado / acc.custo) * 100 : 0;
    return { ...acc, pctRecup };
  }, [filteredData]);

  const monthlyData = useMemo(() => {
    const result = MONTH_NAMES.map((m) => ({
      mes: m.substring(0, 3),
      itens: 0,
      lotes: 0,
      custo: 0,
      venda: 0,
      recuperado: 0,
      pctRecup: 0,
    }));
    dataAnoSelecionado.forEach((item) => {
      const mIndex = MONTH_NAMES.indexOf(item["Mês"]);
      if (mIndex !== -1) {
        result[mIndex].itens += item.QtdItens;
        result[mIndex].lotes += item.QtdPaletes;
        result[mIndex].custo += item.ValorCusto;
        result[mIndex].venda += item.ValorVenda;
        result[mIndex].recuperado += item.ValorRecuperado;
      }
    });
    result.forEach((r) => {
      r.pctRecup =
        r.custo > 0
          ? parseFloat(((r.recuperado / r.custo) * 100).toFixed(1))
          : 0;
    });
    return result;
  }, [dataAnoSelecionado]);

  const yearlyData = useMemo(() => {
    const yearsMap = {};
    data.forEach((item) => {
      const ano = item["Ano"];
      if (!ano) return;
      if (!yearsMap[ano]) yearsMap[ano] = { name: ano, recuperado: 0 };
      yearsMap[ano].recuperado += item.ValorRecuperado;
    });
    return Object.values(yearsMap).sort((a, b) =>
      String(a.name).localeCompare(String(b.name))
    );
  }, [data]);

  const leiloeiraData = useMemo(() => {
    const map = {};
    filteredData.forEach((item) => {
      let key =
        item.Leiloeira && item.Leiloeira !== "N/A" && item.Leiloeira !== "null"
          ? item.Leiloeira
          : "Não Identificada";
      if (!map[key])
        map[key] = {
          leiloeira: key,
          itens: 0,
          lotes: 0,
          custo: 0,
          recuperado: 0,
        };
      map[key].itens += item.QtdItens;
      map[key].lotes += item.QtdPaletes;
      map[key].custo += item.ValorCusto;
      map[key].recuperado += item.ValorRecuperado;
    });
    return Object.values(map)
      .map((r) => ({
        ...r,
        pctRecup:
          r.custo > 0
            ? parseFloat(((r.recuperado / r.custo) * 100).toFixed(2))
            : 0,
      }))
      .sort((a, b) => b.itens - a.itens)
      .slice(0, 10);
  }, [filteredData]);

  const tableCategoria = useMemo(() => {
    const map = {};
    filteredData.forEach((item) => {
      let key = item.Categoria || "N/A";
      if (!map[key])
        map[key] = { name: key, lotes: 0, itens: 0, custo: 0, recuperado: 0 };
      map[key].lotes += item.QtdPaletes;
      map[key].itens += item.QtdItens;
      map[key].custo += item.ValorCusto;
      map[key].recuperado += item.ValorRecuperado;
    });
    return Object.values(map)
      .map((r) => ({
        ...r,
        pctRecup:
          r.custo > 0
            ? parseFloat(((r.recuperado / r.custo) * 100).toFixed(1))
            : 0,
      }))
      .sort((a, b) => b.itens - a.itens)
      .slice(0, 10);
  }, [filteredData]);

  const LeiloeiraCustomLabel = (props) => {
    const { x, y, width, height, index, isLightMode } = props;
    const item = leiloeiraData[index];
    if (
      !item ||
      x === undefined ||
      y === undefined ||
      width === undefined ||
      height === undefined
    )
      return null;
    return (
      <g>
        {width > 35 && (
          <text
            x={x + width - 8}
            y={y + height / 2}
            fill={isLightMode ? "#FFF" : "#121620"}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={12}
            fontFamily="monospace"
            fontWeight="bold"
          >
            {formatNumber(item.itens)}
          </text>
        )}
        <text
          x={x + width + 8}
          y={y + height / 2}
          fill={isLightMode ? LIGHT_YELLOW : NEON_YELLOW}
          textAnchor="start"
          dominantBaseline="central"
          fontSize={13}
          fontFamily="monospace"
          fontWeight="bold"
          style={{
            textShadow: isLightMode ? "none" : "0 1px 2px rgba(0,0,0,0.8)",
          }}
        >
          — {item.pctRecup.toFixed(2)}%
        </text>
      </g>
    );
  };

  const CustomTooltipSaida = ({ active, payload, label, isLightMode }) => {
    if (active && payload && payload.length) {
      const bg = isLightMode
        ? "bg-white/95 border-gray-200"
        : "bg-[#0A0D14]/90 border-[#00E5FF]/30 shadow-[0_0_15px_rgba(255,229,255,0.1)]";
      return (
        <div className={`${bg} border p-3 rounded-md backdrop-blur-md z-50`}>
          <p className="text-[11px] font-bold uppercase tracking-widest mb-2 border-b border-dashed pb-1 text-[#8B949E]">
            {label}
          </p>
          {payload.map((entry, index) => {
            let val = entry.value;
            let name = entry.name || entry.dataKey;
            if (entry.dataKey === "recuperado" && !name) name = "$ Recuperado";
            const isCurrency =
              name &&
              (name.includes("$") ||
                name.toLowerCase().includes("custo") ||
                name.toLowerCase().includes("venda") ||
                name.toLowerCase().includes("recup")) &&
              !name.includes("%");
            const isPct =
              (name && name.includes("%")) || entry.dataKey === "pctRecup";
            const displayValue = isPct
              ? `${Number(val).toFixed(2)}%`
              : isCurrency
              ? formatBRL(val)
              : formatNumber(val);
            const tooltipColor = resolveTooltipColor(entry, isLightMode);
            return (
              <div
                key={index}
                className="flex items-center gap-2 text-[11px] font-mono my-1.5"
              >
                <span
                  style={{ color: tooltipColor }}
                  className="font-bold drop-shadow-sm uppercase"
                >
                  {name}:
                </span>
                <span
                  style={{ color: tooltipColor }}
                  className="font-bold drop-shadow-sm"
                >
                  {displayValue}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  const NeonCategoryTable = ({ tableData }) => {
    const bgHeaderCols = isLightMode
      ? "bg-gray-100/80 border-gray-200 text-gray-500"
      : "bg-[#1A2332]/80 border-[#1A2332] text-[#8B949E]";
    const textColorName = isLightMode ? "text-[#8800CC]" : "text-[#B900FF]";
    const textColorBase = isLightMode ? "text-gray-700" : "text-white";
    const textColorPct = isLightMode ? "text-[#D95306]" : "text-[#FF6600]";
    const textColorRecup = isLightMode ? "text-[#008033]" : "text-[#00FF66]";

    return (
      <MechPanel title="Visão por Categoria" isLightMode={isLightMode}>
        <div
          className={`flex ${bgHeaderCols} text-[11px] md:text-[12px] font-bold uppercase tracking-widest border-b p-3 px-3 shrink-0 text-center z-10 relative mt-[-10px]`}
        >
          <div className="flex-[1.5] text-center">CATEGORIA</div>
          <div className="flex-1 text-center">LOTE</div>
          <div className="flex-1 text-center">ITENS</div>
          <div className="flex-1 text-center">% RECUP</div>
          <div className="flex-1 text-center">$ RECUP</div>
        </div>
        <div
          className={`flex-1 overflow-y-auto custom-scrollbar rounded-b-lg ${
            isLightMode ? "light-scrollbar" : ""
          } z-10 relative`}
        >
          {tableData.map((row, idx) => (
            <div
              key={idx}
              className={`flex items-center text-[12px] md:text-[14px] p-3 px-3 font-medium transition-colors ${
                isLightMode ? "hover:bg-[#007489]/10" : "hover:bg-[#00E5FF]/10"
              } ${
                idx % 2 === 0
                  ? isLightMode
                    ? "bg-white/60"
                    : "bg-transparent"
                  : isLightMode
                  ? "bg-gray-50/60"
                  : "bg-[#1A2332]/30"
              }`}
            >
              <div
                className={`flex-[1.5] truncate ${textColorName} font-bold tracking-wider text-center`}
                title={row.name}
              >
                {row.name}
              </div>
              <div
                className={`flex-1 flex justify-center text-center ${textColorBase} font-mono`}
              >
                {formatNumber(row.lotes)}
              </div>
              <div
                className={`flex-1 flex justify-center text-center ${textColorBase} font-mono`}
              >
                {formatNumber(row.itens)}
              </div>
              <div
                className={`flex-1 flex justify-center text-center ${textColorPct} font-mono font-bold`}
                style={{ color: isLightMode ? LIGHT_ORANGE : NEON_ORANGE }}
              >
                {row.pctRecup.toFixed(1)}%
              </div>
              <div
                className={`flex-1 flex justify-center text-center ${textColorRecup} font-mono font-bold`}
                style={{ color: isLightMode ? LIGHT_GREEN : NEON_GREEN }}
              >
                {formatBRL(row.recuperado)}
              </div>
            </div>
          ))}
          {tableData.length === 0 && (
            <div
              className={`text-center p-4 text-[12px] font-mono ${
                isLightMode ? "text-gray-400" : "text-[#8B949E]"
              }`}
            >
              SEM DADOS_
            </div>
          )}
        </div>
      </MechPanel>
    );
  };

  const gridStroke = isLightMode ? "#E5E7EB" : "#1A2332";
  const axisTickFill = isLightMode ? "#6B7280" : "#8B949E";

  const filters = (
    <div
      className={`flex flex-wrap items-center justify-center gap-1.5 md:gap-3 p-1.5 md:p-2 px-2 md:px-4 rounded-xl border transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer overflow-x-auto max-w-full custom-scrollbar ${
        isLightMode
          ? "bg-white border-gray-200 shadow-sm hover:border-[#007489]"
          : "bg-[#0D1117] border-[#1A2332] shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:border-[#00E5FF]"
      }`}
    >
      <div className="flex items-center gap-1.5 md:gap-3">
        <Calendar
          size={16}
          className={isLightMode ? "text-[#007489]" : "text-[#00E5FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] cursor-pointer ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
        >
          {availableYears.map((ano) => (
            <option
              key={ano}
              value={ano}
              className={isLightMode ? "bg-white" : "bg-[#121620]"}
            >
              {ano}
            </option>
          ))}
        </select>
      </div>
      <div
        className={`w-[1px] h-4 md:h-5 ${
          isLightMode ? "bg-gray-200" : "bg-[#2A3143]"
        }`}
      ></div>
      <div className="flex items-center gap-1.5 md:gap-3">
        <User
          size={16}
          className={isLightMode ? "text-[#8800CC]" : "text-[#B900FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] capitalize cursor-pointer w-16 md:w-20 ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {availableMonths.map((mes) => (
            <option
              key={mes}
              value={mes}
              className={isLightMode ? "bg-white" : "bg-[#121620]"}
            >
              {mes}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-3 overflow-y-auto overflow-x-hidden">
      <PanelHeader
        title="Visão de Saída"
        icon={ArrowUpFromLine}
        colorTheme="orange"
        isLightMode={isLightMode}
        setIsLightMode={setIsLightMode}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
        filters={filters}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shrink-0 mb-4 px-1 pb-1 w-full">
        <div className="col-span-1 sm:col-span-2 lg:col-span-2">
          <NeonDualKpiCard
            containerColorTheme="green"
            item1={{
              title: "% RECUPERADO",
              value: kpis.pctRecup,
              icon: Percent,
              colorTheme: "green",
              isPercentage: true,
            }}
            item2={{
              title: "VALOR RECUPERADO",
              value: kpis.recuperado,
              icon: DollarSign,
              colorTheme: "green",
              isCurrency: true,
            }}
            isLightMode={isLightMode}
          />
        </div>
        <div className="col-span-1 sm:col-span-2 lg:col-span-2">
          <NeonDualKpiCard
            containerColorTheme="cyan"
            item1={{
              title: "QTD. EXPEDIDO",
              value: kpis.itens,
              icon: Package,
              colorTheme: "cyan",
            }}
            item2={{
              title: "LOTE EXPEDIDO",
              value: kpis.lotes,
              icon: Box,
              colorTheme: "cyan",
            }}
            isLightMode={isLightMode}
          />
        </div>
        <div className="col-span-1 lg:col-span-1">
          <NeonKpiCard
            title="VALOR CUSTO"
            value={kpis.custo}
            icon={DollarSign}
            colorTheme="red"
            isCurrency={true}
            isLightMode={isLightMode}
          />
        </div>
        <div className="col-span-1 lg:col-span-1">
          <NeonKpiCard
            title="VALOR VENDA"
            value={kpis.venda}
            icon={DollarSign}
            colorTheme="yellow"
            isCurrency={true}
            isLightMode={isLightMode}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 lg:flex-1 lg:min-h-0 w-full pt-2">
        <div className="flex flex-col lg:flex-[1.5] gap-3 lg:min-h-0 w-full">
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel
              title="EXPEDIÇÃO MENSAL (itens)"
              isLightMode={isLightMode}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyData}
                  margin={{ top: 25, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                    }}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltipSaida
                        {...props}
                        isLightMode={isLightMode}
                      />
                    )}
                    cursor={{
                      fill: isLightMode ? "#F3F4F6" : "#1A1F2E",
                      opacity: 0.6,
                    }}
                  />
                  <Bar
                    dataKey="itens"
                    name="Itens"
                    fill="url(#cyanGrad)"
                    radius={[4, 4, 0, 0]}
                    barSize={35}
                  >
                    <LabelList
                      dataKey="itens"
                      position="top"
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={{
                        textShadow: !isLightMode ? "1px 1px 3px #000" : "none",
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>

          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel
              title="EXPEDIÇÃO MENSAL (lote)"
              isLightMode={isLightMode}
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={monthlyData}
                  margin={{ top: 35, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, (max) => Math.max(10, Math.ceil(max * 6))]}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    tickFormatter={(v) => `${v}%`}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltipSaida
                        {...props}
                        isLightMode={isLightMode}
                      />
                    )}
                    cursor={{
                      fill: isLightMode ? "#F3F4F6" : "#1A1F2E",
                      opacity: 0.6,
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    wrapperStyle={{
                      top: -10,
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: axisTickFill,
                    }}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="lotes"
                    name="Qtd Lotes"
                    fill="url(#cyanGrad)"
                    radius={[4, 4, 0, 0]}
                    barSize={35}
                  >
                    <LabelList
                      dataKey="lotes"
                      position="top"
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? v : "")}
                      style={{
                        textShadow: !isLightMode ? "1px 1px 3px #000" : "none",
                      }}
                    />
                  </Bar>
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="pctRecup"
                    name="% Recuperado"
                    stroke={isLightMode ? LIGHT_GREEN : NEON_GREEN}
                    strokeWidth={3}
                    dot={{
                      r: 5,
                      fill: isLightMode ? LIGHT_GREEN : NEON_GREEN,
                      stroke: "#121620",
                      strokeWidth: 2,
                    }}
                    style={{ filter: isLightMode ? "none" : "url(#glowDark)" }}
                  >
                    <LabelList
                      dataKey="pctRecup"
                      position="top"
                      offset={12}
                      fill={isLightMode ? LIGHT_GREEN : NEON_GREEN}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? `${v.toFixed(1)}%` : "")}
                      style={{
                        textShadow: !isLightMode ? "1px 1px 2px #000" : "none",
                      }}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>

          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel title="EXPEDIÇÃO MENSAL $" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={monthlyData}
                  margin={{ top: 40, right: 20, left: 10, bottom: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    padding={{ left: 15, right: 15 }}
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: axisTickFill,
                      fontSize: 11,
                      fontFamily: "monospace",
                    }}
                    tickFormatter={(v) => formatBRL(v)}
                    tickLine={false}
                    axisLine={false}
                    width={80}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltipSaida
                        {...props}
                        isLightMode={isLightMode}
                      />
                    )}
                    cursor={{
                      fill: isLightMode ? "#F3F4F6" : "#1A1F2E",
                      opacity: 0.6,
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    wrapperStyle={{
                      top: -10,
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: axisTickFill,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="custo"
                    name="$ Custo"
                    stroke={isLightMode ? LIGHT_PINK : NEON_PINK}
                    strokeWidth={3}
                    dot={{ r: 4, fill: isLightMode ? LIGHT_PINK : NEON_PINK }}
                    style={{ filter: isLightMode ? "none" : "url(#glowDark)" }}
                  >
                    <LabelList
                      dataKey="custo"
                      position="top"
                      offset={25}
                      fill={isLightMode ? LIGHT_PINK : NEON_PINK}
                      fontSize={11}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatBRL(v) : "")}
                      style={{
                        textShadow: !isLightMode ? "1px 1px 2px #000" : "none",
                      }}
                    />
                  </Line>
                  <Line
                    type="monotone"
                    dataKey="venda"
                    name="$ Venda"
                    stroke={isLightMode ? LIGHT_YELLOW : NEON_YELLOW}
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: isLightMode ? LIGHT_YELLOW : NEON_YELLOW,
                    }}
                    style={{ filter: isLightMode ? "none" : "url(#glowDark)" }}
                  >
                    <LabelList
                      dataKey="venda"
                      position="top"
                      offset={15}
                      fill={isLightMode ? LIGHT_YELLOW : NEON_YELLOW}
                      fontSize={11}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatBRL(v) : "")}
                      style={{
                        textShadow: !isLightMode ? "1px 1px 2px #000" : "none",
                      }}
                    />
                  </Line>
                  <Line
                    type="monotone"
                    dataKey="recuperado"
                    name="$ Recuperado"
                    stroke={isLightMode ? LIGHT_GREEN : NEON_GREEN}
                    strokeWidth={3}
                    dot={{ r: 4, fill: isLightMode ? LIGHT_GREEN : NEON_GREEN }}
                    style={{ filter: isLightMode ? "none" : "url(#glowDark)" }}
                  >
                    <LabelList
                      dataKey="recuperado"
                      position="bottom"
                      offset={10}
                      fill={isLightMode ? LIGHT_GREEN : NEON_GREEN}
                      fontSize={11}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatBRL(v) : "")}
                      style={{
                        textShadow: !isLightMode ? "1px 1px 2px #000" : "none",
                      }}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
        </div>

        <div className="flex flex-col lg:flex-1 gap-3 lg:min-h-0 w-full">
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-[1.5] flex flex-col">
            <NeonCategoryTable
              tableData={tableCategoria}
              isLightMode={isLightMode}
            />
          </div>

          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel title="COMPARAÇÃO ANUAL %" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, bottom: 0, right: 0, left: 0 }}>
                  <Pie
                    data={yearlyData}
                    cx="40%"
                    cy="50%"
                    innerRadius="50%"
                    outerRadius="75%"
                    paddingAngle={4}
                    cornerRadius={8}
                    dataKey="recuperado"
                    nameKey="name"
                    labelLine={false}
                    label={(props) =>
                      renderDonutLabel({ ...props, isLightMode })
                    }
                    stroke="none"
                  >
                    {yearlyData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          NEON_COLORS_SAIDA[index % NEON_COLORS_SAIDA.length]
                        }
                        style={{
                          filter: isLightMode ? "none" : "url(#glowDark)",
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={(props) => (
                      <CustomTooltipSaida
                        {...props}
                        isLightMode={isLightMode}
                      />
                    )}
                  />
                  <Legend
                    layout="vertical"
                    verticalAlign="middle"
                    align="right"
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: axisTickFill,
                      paddingRight: "5px",
                    }}
                    payload={yearlyData.map((item, index) => ({
                      id: item.name,
                      type: "circle",
                      value: item.name,
                      color:
                        NEON_COLORS_SAIDA[index % NEON_COLORS_SAIDA.length],
                    }))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>

          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel
              title="COMPARATIVO LEILOEIRA ITENS / % RECUP"
              isLightMode={isLightMode}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={leiloeiraData}
                  margin={{ top: 30, right: 80, left: 10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    horizontal={false}
                  />
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="leiloeira"
                    type="category"
                    tick={{
                      fill: isLightMode ? LIGHT_CYAN : NEON_CYAN,
                      fontSize: 11,
                      fontWeight: "bold",
                    }}
                    width={120}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltipSaida
                        {...props}
                        isLightMode={isLightMode}
                      />
                    )}
                    cursor={{
                      fill: isLightMode ? "#F3F4F6" : "#1A1F2E",
                      opacity: 0.6,
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    wrapperStyle={{ top: -5 }}
                    content={() => (
                      <div
                        className="flex justify-center gap-4 text-[11px] font-bold uppercase tracking-widest mb-4"
                        style={{ color: axisTickFill }}
                      >
                        <div className="flex items-center gap-1.5">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{
                              backgroundColor: isLightMode
                                ? LIGHT_CYAN
                                : NEON_CYAN,
                            }}
                          ></div>
                          <span>Qtd. Expedido</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{
                              backgroundColor: isLightMode
                                ? LIGHT_YELLOW
                                : NEON_YELLOW,
                            }}
                          ></div>
                          <span>% Recuperação</span>
                        </div>
                      </div>
                    )}
                  />
                  <Bar
                    dataKey="itens"
                    name="Qtd Itens"
                    fill="url(#cyanGrad)"
                    barSize={30}
                    radius={[0, 4, 4, 0]}
                  >
                    <LabelList
                      content={(props) => (
                        <LeiloeiraCustomLabel
                          {...props}
                          isLightMode={isLightMode}
                        />
                      )}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ABA 3: PAINEL COMPARATIVO
// ==========================================
function PainelComparativo({
  data,
  isLightMode,
  setIsLightMode,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) {
  const [selectedYear, setSelectedYear] = useState("Todos");
  const [selectedMonth, setSelectedMonth] = useState("Todos");

  useEffect(() => {
    if (!data || data.length === 0) return;
    const years = [
      ...new Set(data.map((item) => item.Ano).filter(Boolean)),
    ].sort();
    if (years.length > 0 && selectedYear === "Todos")
      setSelectedYear(years[years.length - 1]);
  }, [data]);

  const availableYears = useMemo(
    () => [
      "Todos",
      ...[...new Set(data.map((i) => i.Ano).filter(Boolean))].sort(),
    ],
    [data]
  );
  const availableMonths = useMemo(() => {
    const months = [...new Set(data.map((i) => i.MêsCompleto).filter(Boolean))];
    months.sort((a, b) => MONTH_NAMES.indexOf(a) - MONTH_NAMES.indexOf(b));
    return ["Todos", ...months];
  }, [data]);
  const filteredData = useMemo(
    () =>
      data.filter(
        (item) =>
          (selectedYear === "Todos" || item.Ano === selectedYear) &&
          (selectedMonth === "Todos" || item.MêsCompleto === selectedMonth)
      ),
    [data, selectedYear, selectedMonth]
  );

  const kpis = useMemo(
    () =>
      filteredData.reduce(
        (acc, curr) => ({
          entItens: acc.entItens + curr.entItens,
          saiItens: acc.saiItens + curr.saiItens,
          entCusto: acc.entCusto + curr.entCusto,
          saiRecup: acc.saiRecup + curr.saiRecup,
        }),
        { entItens: 0, saiItens: 0, entCusto: 0, saiRecup: 0 }
      ),
    [filteredData]
  );

  const monthlyData = useMemo(() => {
    const SHORT_MONTHS = [
      "jan",
      "fev",
      "mar",
      "abr",
      "mai",
      "jun",
      "jul",
      "ago",
      "set",
      "out",
      "nov",
      "dez",
    ];
    const result = SHORT_MONTHS.map((m) => ({
      mes: m,
      entItens: 0,
      saiItens: 0,
      entCusto: 0,
      saiRecup: 0,
    }));
    data
      .filter((i) => selectedYear === "Todos" || i.Ano === selectedYear)
      .forEach((item) => {
        const mIndex = SHORT_MONTHS.indexOf(item.Mês);
        if (mIndex !== -1) {
          result[mIndex].entItens += item.entItens;
          result[mIndex].saiItens += item.saiItens;
          result[mIndex].entCusto += item.entCusto;
          result[mIndex].saiRecup += item.saiRecup;
        }
      });
    return result;
  }, [data, selectedYear]);

  const categoryData = useMemo(() => {
    const map = {};
    filteredData.forEach((item) => {
      let key = item.Categoria || "N/A";
      if (!map[key]) map[key] = { name: key, entItens: 0, saiItens: 0 };
      map[key].entItens += item.entItens;
      map[key].saiItens += item.saiItens;
    });
    return Object.values(map)
      .sort((a, b) => b.entItens + b.saiItens - (a.entItens + a.saiItens))
      .slice(0, 10);
  }, [filteredData]);

  const yearlyData = useMemo(() => {
    const map = {};
    data.forEach((item) => {
      if (!item.Ano) return;
      if (!map[item.Ano])
        map[item.Ano] = { name: item.Ano, entItens: 0, saiItens: 0 };
      map[item.Ano].entItens += item.entItens;
      map[item.Ano].saiItens += item.saiItens;
    });
    return Object.values(map).sort((a, b) =>
      String(a.name).localeCompare(String(b.name))
    );
  }, [data]);

  const CustomTooltip = ({ active, payload, label, isLightMode }) => {
    if (active && payload && payload.length) {
      const bg = isLightMode
        ? "bg-white/95 border-gray-200 shadow-lg"
        : "bg-[#0D1117]/95 border-[#1A2332] shadow-[0_0_15px_rgba(0,0,0,0.8)]";
      const textTitle = isLightMode
        ? "text-gray-500 border-gray-200"
        : "text-gray-400 border-[#2A3143]";
      return (
        <div className={`${bg} border p-3 rounded-md backdrop-blur-md z-50`}>
          <p
            className={`text-[11px] font-bold uppercase tracking-widest mb-2 border-b border-dashed pb-1 ${textTitle}`}
          >
            {label}
          </p>
          {payload.map((entry, index) => {
            const isMoney =
              entry.dataKey.includes("entCusto") ||
              entry.dataKey.includes("saiRecup") ||
              entry.dataKey.includes("Custo") ||
              entry.dataKey.includes("Recup");
            const val = isMoney
              ? formatBRL(entry.value)
              : formatNumber(entry.value);
            const tooltipColor = resolveTooltipColor(entry, isLightMode);
            return (
              <div
                key={index}
                className="flex items-center gap-3 text-[12px] font-mono my-1.5"
              >
                <span
                  style={{ color: tooltipColor }}
                  className="font-bold uppercase drop-shadow-[0_0_2px_currentColor]"
                >
                  {entry.name}:
                </span>
                <span
                  style={{ color: tooltipColor }}
                  className="font-bold drop-shadow-sm"
                >
                  {val}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  const strokeGrid = isLightMode ? "#E5E7EB" : "#1A2332";
  const fillTicks = isLightMode ? "#6B7280" : "#8B949E";
  const fillLegend = isLightMode ? "#475569" : "#8B949E";
  const cursorBg = isLightMode ? "#F3F4F6" : "#1A2332";

  const filters = (
    <div
      className={`flex flex-wrap items-center justify-center gap-1.5 md:gap-3 p-1.5 md:p-2 px-2 md:px-4 rounded-xl border transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer overflow-x-auto max-w-full custom-scrollbar ${
        isLightMode
          ? "bg-white border-gray-200 shadow-sm hover:border-[#007489]"
          : "bg-[#0D1117] border-[#1A2332] shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:border-[#00E5FF]"
      }`}
    >
      <div className="flex items-center gap-1.5 md:gap-3">
        <Calendar
          size={16}
          className={isLightMode ? "text-[#007489]" : "text-[#00E5FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] cursor-pointer ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
        >
          {availableYears.map((ano) => (
            <option
              key={ano}
              value={ano}
              className={isLightMode ? "bg-white" : "bg-[#121620]"}
            >
              {ano}
            </option>
          ))}
        </select>
      </div>
      <div
        className={`w-[1px] h-4 md:h-5 ${
          isLightMode ? "bg-gray-200" : "bg-[#2A3143]"
        }`}
      ></div>
      <div className="flex items-center gap-1.5 md:gap-3">
        <User
          size={16}
          className={isLightMode ? "text-[#8800CC]" : "text-[#B900FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] capitalize cursor-pointer max-w-[100px] truncate ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {availableMonths.map((mes) => (
            <option
              key={mes}
              value={mes}
              className={isLightMode ? "bg-white" : "bg-[#121620]"}
            >
              {mes}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-3 overflow-y-auto overflow-x-hidden">
      <PanelHeader
        title="Visão Comparativa"
        icon={Activity}
        colorTheme="yellow"
        isLightMode={isLightMode}
        setIsLightMode={setIsLightMode}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
        filters={filters}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4 w-full shrink-0 mb-4 px-1 pb-1">
        <NeonDualKpiCard
          containerColorTheme="cyan"
          item1={{
            title: "QTD. ENTRADA",
            value: kpis.entItens,
            icon: ArrowDownToLine,
            colorTheme: "cyan",
          }}
          item2={{
            title: "CUSTO ENTRADA",
            value: kpis.entCusto,
            icon: DollarSign,
            colorTheme: "pink",
            isCurrency: true,
          }}
          isLightMode={isLightMode}
        />
        <NeonDualKpiCard
          containerColorTheme="orange"
          item1={{
            title: "QTD. SAÍDA",
            value: kpis.saiItens,
            icon: ArrowUpFromLine,
            colorTheme: "orange",
          }}
          item2={{
            title: "RECUPERADO SAÍDA",
            value: kpis.saiRecup,
            icon: DollarSign,
            colorTheme: "orange",
            isCurrency: true,
          }}
          isLightMode={isLightMode}
        />
      </div>

      <div className="flex flex-col lg:flex-1 gap-3 md:gap-4 lg:min-h-0 w-full pt-2">
        <div className="flex flex-col lg:flex-row gap-3 md:gap-4 lg:flex-1 lg:min-h-0 w-full">
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-[3] flex flex-col">
            <MechPanel title="COMPARATIVO MENSAL" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyData}
                  margin={{ top: 35, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={strokeGrid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tick={{
                      fill: fillTicks,
                      fontSize: 13,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: fillTicks,
                      fontSize: 12,
                      fontFamily: "monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatNumber(v)}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltip {...props} isLightMode={isLightMode} />
                    )}
                    cursor={{ fill: cursorBg, opacity: 0.4 }}
                  />
                  <Legend
                    verticalAlign="top"
                    height={24}
                    wrapperStyle={{
                      top: -10,
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: fillLegend,
                    }}
                  />
                  <Bar
                    dataKey="entItens"
                    name="Entrada"
                    stackId="a"
                    fill="url(#cyanGrad)"
                    maxBarSize={45}
                  >
                    <LabelList
                      dataKey="entItens"
                      position="top"
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 3px #000",
                      }}
                    />
                  </Bar>
                  <Bar
                    dataKey="saiItens"
                    name="Saída"
                    stackId="a"
                    fill="url(#orangeGrad)"
                    maxBarSize={45}
                  >
                    <LabelList
                      dataKey="saiItens"
                      position="top"
                      fill={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 3px #000",
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel title="SHARE MENSAL % (ITENS)" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, bottom: 0, left: 0, right: 0 }}>
                  <Pie
                    data={[
                      { name: "Entrada", value: kpis.entItens },
                      { name: "Saída", value: kpis.saiItens },
                    ]}
                    cx="40%"
                    cy="50%"
                    innerRadius="50%"
                    outerRadius="75%"
                    paddingAngle={4}
                    cornerRadius={8}
                    dataKey="value"
                    stroke="none"
                    labelLine={false}
                    label={(props) =>
                      renderDonutLabel({ ...props, isLightMode })
                    }
                  >
                    <Cell
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      style={{
                        filter: isLightMode
                          ? "none"
                          : "drop-shadow(0 0 5px rgba(0,229,255,0.4))",
                      }}
                    />
                    <Cell
                      fill={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
                      style={{
                        filter: isLightMode
                          ? "none"
                          : "drop-shadow(0 0 5px rgba(255,102,0,0.4))",
                      }}
                    />
                  </Pie>
                  <Tooltip
                    content={(props) => (
                      <CustomTooltip {...props} isLightMode={isLightMode} />
                    )}
                  />
                  <Legend
                    layout="vertical"
                    verticalAlign="middle"
                    align="right"
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: fillLegend,
                      paddingRight: "5px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 md:gap-4 lg:flex-1 lg:min-h-0 w-full">
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-[3] flex flex-col">
            <MechPanel title="COMPARATIVO CATEGORIA" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  margin={{ top: 35, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={strokeGrid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{
                      fill: fillTicks,
                      fontSize: 12,
                      fontFamily: "monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: fillTicks,
                      fontSize: 12,
                      fontFamily: "monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatNumber(v)}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltip {...props} isLightMode={isLightMode} />
                    )}
                    cursor={{ fill: cursorBg, opacity: 0.4 }}
                  />
                  <Legend
                    verticalAlign="top"
                    height={24}
                    wrapperStyle={{
                      top: -10,
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: fillLegend,
                    }}
                  />
                  <Bar
                    dataKey="entItens"
                    name="Entrada"
                    stackId="a"
                    fill="url(#cyanGrad)"
                    maxBarSize={45}
                  >
                    <LabelList
                      dataKey="entItens"
                      position="top"
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 3px #000",
                      }}
                    />
                  </Bar>
                  <Bar
                    dataKey="saiItens"
                    name="Saída"
                    stackId="a"
                    fill="url(#orangeGrad)"
                    maxBarSize={45}
                  >
                    <LabelList
                      dataKey="saiItens"
                      position="top"
                      fill={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 3px #000",
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel title="SHARE MENSAL % (CUSTO)" isLightMode={isLightMode}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, bottom: 0, left: 0, right: 0 }}>
                  <Pie
                    data={[
                      { name: "Custo Entrada", value: kpis.entCusto },
                      { name: "Recuperado Saída", value: kpis.saiRecup },
                    ]}
                    cx="40%"
                    cy="50%"
                    innerRadius="50%"
                    outerRadius="75%"
                    paddingAngle={4}
                    cornerRadius={8}
                    dataKey="value"
                    stroke="none"
                    labelLine={false}
                    label={(props) =>
                      renderDonutLabel({ ...props, isLightMode })
                    }
                  >
                    <Cell
                      fill={isLightMode ? LIGHT_PINK : NEON_PINK}
                      style={{
                        filter: isLightMode
                          ? "none"
                          : "drop-shadow(0 0 5px rgba(255,0,85,0.4))",
                      }}
                    />
                    <Cell
                      fill={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
                      style={{
                        filter: isLightMode
                          ? "none"
                          : "drop-shadow(0 0 5px rgba(255,102,0,0.4))",
                      }}
                    />
                  </Pie>
                  <Tooltip
                    content={(props) => (
                      <CustomTooltip {...props} isLightMode={isLightMode} />
                    )}
                  />
                  <Legend
                    layout="vertical"
                    verticalAlign="middle"
                    align="right"
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: fillLegend,
                      paddingRight: "5px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 md:gap-4 lg:flex-1 lg:min-h-0 w-full">
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-[3] flex flex-col">
            <MechPanel
              title="EVOLUÇÃO FINANCEIRA MENSAL ($)"
              isLightMode={isLightMode}
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={monthlyData}
                  margin={{ top: 35, right: 15, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={strokeGrid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tick={{
                      fill: fillTicks,
                      fontSize: 13,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: fillTicks,
                      fontSize: 12,
                      fontFamily: "monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatBRL(v)}
                    width={80}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltip {...props} isLightMode={isLightMode} />
                    )}
                    cursor={{ fill: cursorBg, opacity: 0.4 }}
                  />
                  <Legend
                    verticalAlign="top"
                    height={24}
                    wrapperStyle={{
                      top: -10,
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: fillLegend,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="entCusto"
                    name="Custo Entrada"
                    stroke={isLightMode ? LIGHT_PINK : NEON_PINK}
                    strokeWidth={2}
                    dot={{
                      r: 3,
                      fill: isLightMode ? LIGHT_PINK : NEON_PINK,
                      stroke: isLightMode ? "#FFF" : "#0D1117",
                      strokeWidth: 2,
                    }}
                    activeDot={{ r: 5 }}
                    style={{ filter: isLightMode ? "none" : "url(#glowDark)" }}
                  >
                    <LabelList
                      dataKey="entCusto"
                      position="top"
                      offset={10}
                      fill={isLightMode ? LIGHT_PINK : NEON_PINK}
                      fontSize={12}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatBRL(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 2px #000",
                      }}
                    />
                  </Line>
                  <Line
                    type="monotone"
                    dataKey="saiRecup"
                    name="Recuperado Saída"
                    stroke={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
                    strokeWidth={2}
                    dot={{
                      r: 3,
                      fill: isLightMode ? LIGHT_ORANGE : NEON_ORANGE,
                      stroke: isLightMode ? "#FFF" : "#0D1117",
                      strokeWidth: 2,
                    }}
                    activeDot={{ r: 5 }}
                    style={{ filter: isLightMode ? "none" : "url(#glowDark)" }}
                  >
                    <LabelList
                      dataKey="saiRecup"
                      position="top"
                      offset={10}
                      fill={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
                      fontSize={12}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatBRL(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 2px #000",
                      }}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
          <div className="w-full min-h-[300px] lg:min-h-0 lg:flex-1 flex flex-col">
            <MechPanel
              title="HISTÓRICO ANUAL (ITENS)"
              isLightMode={isLightMode}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={yearlyData}
                  margin={{ top: 5, right: 60, left: 10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={strokeGrid}
                    horizontal={false}
                  />
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{
                      fill: isLightMode ? LIGHT_CYAN : NEON_CYAN,
                      fontSize: 13,
                      fontWeight: "bold",
                      fontFamily: "monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={45}
                  />
                  <Tooltip
                    content={(props) => (
                      <CustomTooltip {...props} isLightMode={isLightMode} />
                    )}
                    cursor={{ fill: cursorBg, opacity: 0.4 }}
                  />
                  <Legend
                    verticalAlign="top"
                    height={24}
                    wrapperStyle={{
                      fontSize: "11px",
                      fontFamily: "monospace",
                      color: fillLegend,
                    }}
                  />
                  <Bar
                    dataKey="entItens"
                    name="Entrada"
                    stackId="a"
                    fill="url(#cyanGrad)"
                    maxBarSize={40}
                  >
                    <LabelList
                      dataKey="entItens"
                      position="right"
                      fill={isLightMode ? LIGHT_CYAN : NEON_CYAN}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 3px #000",
                      }}
                    />
                  </Bar>
                  <Bar
                    dataKey="saiItens"
                    name="Saída"
                    stackId="a"
                    fill="url(#orangeGrad)"
                    maxBarSize={40}
                  >
                    <LabelList
                      dataKey="saiItens"
                      position="right"
                      fill={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
                      fontSize={13}
                      fontFamily="monospace"
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? formatNumber(v) : "")}
                      style={{
                        textShadow: isLightMode ? "none" : "1px 1px 3px #000",
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </MechPanel>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ABA 4: MAPEAMENTO 3D
// ==========================================
const Brazil3DMap = ({ data, isLightMode }) => {
  const [geoJson, setGeoJson] = useState(null);
  const [hoveredState, setHoveredState] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.4);
  const [pan, setPan] = useState({ x: 0, y: 10 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    fetch(
      "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson"
    )
      .then((res) => res.json())
      .then(setGeoJson)
      .catch(console.error);
  }, []);

  const { stateData, maxLotes } = useMemo(() => {
    const map = {};
    let max = 0;
    data.forEach((d) => {
      const st = d.estado || "Ignorado";
      if (!map[st])
        map[st] = {
          value: 0,
          count: 0,
          arrematantes: new Set(),
          custo: 0,
          vendido: 0,
          itens: 0,
        };
      map[st].value += d.valorRecuperado || 0;
      map[st].custo += d.valorCusto || 0;
      map[st].vendido += d.valorVendido || 0;
      map[st].itens += d.qtdItensLote || 0;
      map[st].count += 1;
      if (d.arrematante) map[st].arrematantes.add(d.arrematante);
      if (map[st].count > max) max = map[st].count;
    });
    const final = {};
    Object.keys(map).forEach((k) => {
      final[k] = {
        valorRecuperado: map[k].value,
        lotes: map[k].count,
        qtdArrematantes: map[k].arrematantes.size,
        valorCusto: map[k].custo,
        valorVendido: map[k].vendido,
        qtdItens: map[k].itens,
      };
    });
    return { stateData: final, maxLotes: max };
  }, [data]);

  const paths = useMemo(() => {
    if (!geoJson) return [];
    const width = 800,
      height = 500,
      minLon = -73.99,
      maxLon = -34.79,
      minLat = -33.75,
      maxLat = 5.27;
    const baseScale =
      Math.min(width / (maxLon - minLon), height / (maxLat - minLat)) * 0.9;
    const offsetX = (width - (maxLon - minLon) * baseScale) / 2,
      offsetY = (height - (maxLat - minLat) * baseScale) / 2;
    const project = (lon, lat) => [
      (lon - minLon) * baseScale + offsetX,
      height - (lat - minLat) * baseScale - offsetY,
    ];

    return geoJson.features.map((feat) => {
      const name = feat.properties.name;
      const sigla =
        feat.properties.sigla ||
        Object.entries(ufMapReverse).find(([_, n]) => n === name)?.[0] ||
        name;
      let path = "",
        minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      const processPolygon = (ring) => {
        ring.forEach(([lon, lat], i) => {
          const [x, y] = project(lon, lat);
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
          path += i === 0 ? `M ${x} ${y} ` : `L ${x} ${y} `;
        });
        path += "Z ";
      };
      if (feat.geometry.type === "Polygon")
        feat.geometry.coordinates.forEach(processPolygon);
      else if (feat.geometry.type === "MultiPolygon")
        feat.geometry.coordinates.forEach((poly) =>
          poly.forEach(processPolygon)
        );

      let finalCx = (minX + maxX) / 2,
        finalCy = (minY + maxY) / 2;
      if (sigla === "PE") {
        finalCx += 22;
        finalCy -= 4;
      } else if (sigla === "AL") {
        finalCx += 12;
        finalCy += 4;
      } else if (sigla === "SE") {
        finalCx += 8;
        finalCy += 7;
      } else if (sigla === "RN") {
        finalCx += 15;
        finalCy -= 14;
      } else if (sigla === "PB") {
        finalCx += 18;
        finalCy -= 9;
      } else if (sigla === "DF") {
        finalCy -= 2;
      }
      return { sigla, d: path, name, cx: finalCx, cy: finalCy };
    });
  }, [geoJson]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    if (isDragging)
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const getHeatColor = (count) => {
    if (!count) return !isLightMode ? "#0f172a" : "#f1f5f9";
    const intensity = Math.pow(maxLotes > 0 ? count / maxLotes : 0, 0.5);
    const baseColor = !isLightMode ? [8, 145, 178] : [6, 182, 212],
      brightColor = !isLightMode ? [34, 211, 238] : [103, 232, 249];
    const rgb = baseColor.map((c, i) =>
      Math.round(c + (brightColor[i] - c) * intensity)
    );
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  };

  return (
    <div
      className="w-full h-full relative flex items-center justify-center bg-transparent overflow-hidden rounded-xl"
      onMouseDown={handleMouseDown}
      onMouseUp={() => setIsDragging(false)}
      onMouseMove={handleMouseMove}
      style={{ cursor: isDragging ? "grabbing" : "default" }}
    >
      <div
        className={`absolute bottom-3 left-3 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-lg backdrop-blur-sm transition-colors ${
          !isLightMode
            ? "bg-[#050812]/90 border-cyan-900/50"
            : "bg-white/90 border-slate-200"
        }`}
      >
        <button
          onClick={() => setZoom((z) => Math.max(z - 0.2, 0.5))}
          className={
            !isLightMode
              ? "text-cyan-400 hover:text-white"
              : "text-blue-500 hover:text-blue-700"
          }
        >
          <ZoomOut size={14} />
        </button>
        <input
          type="range"
          min="0.5"
          max="4"
          step="0.1"
          value={zoom}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          className={`w-20 h-1 rounded-lg appearance-none cursor-pointer ${
            !isLightMode
              ? "bg-slate-700 accent-cyan-400"
              : "bg-slate-200 accent-blue-500"
          }`}
        />
        <button
          onClick={() => setZoom((z) => Math.min(z + 0.2, 4))}
          className={
            !isLightMode
              ? "text-cyan-400 hover:text-white"
              : "text-blue-500 hover:text-blue-700"
          }
        >
          <ZoomIn size={14} />
        </button>
      </div>

      <div
        className="w-full h-full absolute inset-0"
        style={{ perspective: "1500px" }}
      >
        {geoJson && (
          <div
            style={{
              width: "100%",
              height: "100%",
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: isDragging ? "none" : "transform 0.1s ease-out",
              willChange: "transform",
            }}
          >
            <svg
              viewBox="0 0 800 500"
              className="w-full h-full"
              style={{
                transform: `rotateX(55deg) rotateZ(-15deg)`,
                transformStyle: "preserve-3d",
                overflow: "visible",
              }}
            >
              {[...Array(6)]
                .map((_, i) => 5 - i)
                .map((i) => (
                  <g key={`l-${i}`} transform={`translate(0, ${i * 2.5})`}>
                    {paths.map((p) => {
                      const stats = stateData[p.sigla],
                        active = stats && stats.valorRecuperado > 0;
                      if (
                        (active
                          ? Math.ceil(
                              (maxLotes > 0
                                ? (stats?.lotes || 0) / maxLotes
                                : 0) * 4
                            )
                          : 0) <
                          (6 - i) / 1.5 &&
                        active
                      )
                        return null;
                      const heatColor =
                        hoveredState?.sigla === p.sigla
                          ? "#ef4444"
                          : getHeatColor(stats?.lotes || 0);
                      return (
                        <path
                          key={p.sigla}
                          d={p.d}
                          fill={
                            active
                              ? heatColor
                              : !isLightMode
                              ? "#020617"
                              : "#f1f5f9"
                          }
                          stroke={
                            active
                              ? heatColor
                              : !isLightMode
                              ? "#0f172a"
                              : "#e2e8f0"
                          }
                          strokeWidth="1"
                          opacity={0.2}
                        />
                      );
                    })}
                  </g>
                ))}
              <g>
                {paths.map((p) => {
                  const stats = stateData[p.sigla],
                    hasData = stats && stats.valorRecuperado > 0,
                    isHovered = hoveredState?.sigla === p.sigla;
                  const heatColor = isHovered
                    ? "#ef4444"
                    : getHeatColor(stats?.lotes || 0);
                  const step = Math.ceil(
                      (maxLotes > 0 ? (stats?.lotes || 0) / maxLotes : 0) * 4
                    ),
                    elevation = hasData ? 10 + step * 8 : 0;
                  const transform =
                    isHovered && hasData
                      ? `translateZ(${elevation + 12}px) translateY(-10px)`
                      : hasData
                      ? `translateZ(${elevation}px) translateY(-${
                          elevation / 2
                        }px)`
                      : "none";
                  return (
                    <g key={p.sigla}>
                      <path
                        d={p.d}
                        fill={heatColor}
                        stroke={
                          hasData
                            ? isHovered
                              ? "#ffffff"
                              : "#ffffff44"
                            : !isLightMode
                            ? "#1e293b"
                            : "#e2e8f0"
                        }
                        strokeWidth={isHovered ? "2" : hasData ? "0.5" : "1"}
                        style={{
                          filter:
                            isHovered && hasData
                              ? `drop-shadow(0 0 25px #ef4444)`
                              : hasData
                              ? `drop-shadow(0 0 ${
                                  10 + step * 5
                                }px ${heatColor}88)`
                              : "none",
                          transform,
                          transition:
                            "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                        }}
                        onMouseEnter={() => {
                          if (!isDragging) setHoveredState({ ...p, ...stats });
                        }}
                        onMouseLeave={() => setHoveredState(null)}
                      />
                      <text
                        x={p.cx}
                        y={p.cy + 3}
                        fill={
                          hasData
                            ? "#ffffff"
                            : !isLightMode
                            ? "#334155"
                            : "#94a3b8"
                        }
                        fontSize="11px"
                        fontWeight="black"
                        textAnchor="middle"
                        style={{
                          pointerEvents: "none",
                          transform,
                          transition: "0.5s",
                          userSelect: "none",
                          filter: "drop-shadow(0 0 3px rgba(0,0,0,0.8))",
                        }}
                      >
                        {p.sigla}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        )}
      </div>

      {hoveredState && !isDragging && (
        <div
          className="fixed pointer-events-none z-[9999] flex flex-col items-center"
          style={{
            left: mousePos.x,
            top: mousePos.y,
            transform: "translateX(-50%) translateY(-100%)",
            perspective: "1000px",
          }}
        >
          <div
            style={{
              transform: `rotateX(${
                (mousePos.y / window.innerHeight - 0.5) * -40
              }deg) rotateY(${
                (mousePos.x / window.innerWidth - 0.5) * 40
              }deg) translateZ(10px)`,
              transformStyle: "preserve-3d",
              transition: "transform 0.1s ease-out",
            }}
          >
            <div className="animate-pulse-custom bg-[#050812]/95 border-2 border-red-500 p-4 md:p-5 backdrop-blur-md w-[85vw] sm:min-w-[300px] max-w-[350px] rounded-lg mb-2">
              <div
                className="flex items-center gap-3 border-b border-red-900/50 pb-3 mb-4"
                style={{ transform: "translateZ(15px)" }}
              >
                <img
                  src={`https://raw.githubusercontent.com/bgeneto/bandeiras-br/master/imagens/${hoveredState.sigla.toUpperCase()}.png`}
                  alt={hoveredState.sigla}
                  className="w-11 h-8 rounded shadow-md border border-slate-700"
                />
                <p className="font-bold text-red-50 text-xl uppercase tracking-widest drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]">
                  {hoveredState.name}
                </p>
              </div>
              <div
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2.5 text-[13px] uppercase font-mono"
                style={{ transform: "translateZ(10px)" }}
              >
                <span className="text-white font-bold">Arrematantes:</span>
                <span className="text-white font-black text-base">
                  {hoveredState.qtdArrematantes || 0}
                </span>
                <span className="text-purple-400 font-bold">Lotes:</span>
                <span className="text-purple-400 font-black text-base">
                  {hoveredState.lotes || 0}
                </span>
                <span className="text-yellow-400 font-bold">Itens:</span>
                <span className="text-yellow-400 font-black text-base">
                  {(hoveredState.qtdItens || 0).toLocaleString("pt-BR")}
                </span>
                <span className="text-rose-400 font-bold">$ Custo:</span>
                <span className="text-rose-400 font-black text-base">
                  R${" "}
                  {(hoveredState.valorCusto || 0).toLocaleString("pt-BR", {
                    maximumFractionDigits: 0,
                  })}
                </span>
                <span className="text-blue-400 font-bold">$ Vendido:</span>
                <span className="text-blue-400 font-black text-base">
                  R${" "}
                  {(hoveredState.valorVendido || 0).toLocaleString("pt-BR", {
                    maximumFractionDigits: 0,
                  })}
                </span>
                <span className="text-emerald-400 font-bold">$ Recup.:</span>
                <span className="text-emerald-400 font-black text-xl">
                  R${" "}
                  {(hoveredState.valorRecuperado || 0).toLocaleString("pt-BR", {
                    maximumFractionDigits: 0,
                  })}
                </span>
                <span className="text-emerald-400 font-bold">% Recup.:</span>
                <span className="text-emerald-400 font-black text-base">
                  {hoveredState.valorCusto > 0
                    ? (
                        (hoveredState.valorRecuperado /
                          hoveredState.valorCusto) *
                        100
                      ).toFixed(1)
                    : "0"}
                  %
                </span>
              </div>
            </div>
          </div>
          <div className="w-[4px] h-20 bg-gradient-to-t from-red-500 via-red-400 to-transparent shadow-[0_0_15px_rgba(239,68,68,1)] rounded-full" />
          <div
            className="relative flex items-center justify-center"
            style={{
              transform: "rotateX(60deg) scale(1.5)",
              marginTop: "-10px",
              transformStyle: "preserve-3d",
            }}
          >
            <div
              className="absolute w-3 h-3 bg-white rounded-full shadow-[0_0_12px_white] z-20 animate-pulse"
              style={{ transform: "translateZ(10px)" }}
            />
            <div className="absolute w-8 h-8 rounded-full border-2 border-red-500 animate-radar-ping" />
            <div className="absolute w-16 h-16 rounded-full border border-red-500 animate-radar-ping-delayed" />
          </div>
        </div>
      )}
    </div>
  );
};

const AggregateTableMap = ({ data, isLightMode }) => {
  const aggregated = useMemo(() => {
    const map = new Map();
    const totalLotes = data.length;
    data.forEach((row) => {
      const key = row.arrematante || "Desconhecido";
      if (!map.has(key))
        map.set(key, {
          arrematante: key,
          estado: row.estado,
          qtdLote: 0,
          qtdItens: 0,
          valorCusto: 0,
          valorVendido: 0,
          valorRecuperado: 0,
        });
      const item = map.get(key);
      item.qtdLote += 1;
      item.qtdItens += row.qtdItensLote;
      item.valorCusto += row.valorCusto;
      item.valorVendido += row.valorVendido;
      item.valorRecuperado += row.valorRecuperado;
    });
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        percLote: totalLotes > 0 ? (item.qtdLote / totalLotes) * 100 : 0,
      }))
      .sort((a, b) => b.qtdLote - a.qtdLote || b.qtdItens - a.qtdItens);
  }, [data]);

  const bgHeaderCols = isLightMode
    ? "bg-gray-100 border-gray-200 text-gray-500"
    : "bg-[#151925] border-[#2A3143] text-[#8B949E]";
  const textColorName = isLightMode ? "text-slate-600" : "text-slate-200";

  return (
    <div className="w-full h-full flex flex-col overflow-hidden relative rounded-b-lg">
      <div className="flex-1 overflow-auto custom-scrollbar">
        <div className="min-w-[750px] w-full flex flex-col">
          <div
            className={`flex ${bgHeaderCols} text-[8.5px] lg:text-[10px] font-bold uppercase tracking-widest border-b shrink-0 text-center transition-colors duration-300 sticky top-0 z-30`}
          >
            <div
              className={`w-[130px] md:w-[180px] shrink-0 text-left truncate py-2 px-3 sticky left-0 z-40 ${bgHeaderCols} border-r ${
                isLightMode ? "border-gray-200" : "border-[#2A3143]"
              }`}
            >
              Arrematantes
            </div>
            <div className="w-24 md:w-32 text-center truncate py-2 px-1">
              Estado
            </div>
            <div className="w-12 md:w-16 text-center py-2 px-1">Lotes</div>
            <div className="w-16 md:w-20 text-center py-2 px-1">Share</div>
            <div className="flex-[0.8] text-center py-2 px-1">Itens</div>
            <div className="flex-[1.2] text-center py-2 px-1">$ Custo</div>
            <div className="flex-[1.2] text-center py-2 px-1">$ Venda</div>
            <div className="flex-[1.2] text-center py-2 px-3">$ Recup.</div>
          </div>
          <div className="flex flex-col z-10 pb-2">
            {aggregated.map((row, idx) => {
              const rowBg =
                idx % 2 === 0
                  ? isLightMode
                    ? "bg-white"
                    : "bg-[#121620]"
                  : isLightMode
                  ? "bg-gray-50"
                  : "bg-[#151A26]";
              const hoverRowBg = isLightMode
                ? "hover:bg-gray-100 group-hover:bg-gray-100"
                : "hover:bg-[#1E2536] group-hover:bg-[#1E2536]";
              return (
                <div
                  key={row.arrematante}
                  className={`flex items-center text-[9px] lg:text-[11px] font-medium transition-colors group ${hoverRowBg} ${rowBg}`}
                >
                  <div
                    className={`w-[130px] md:w-[180px] shrink-0 text-left truncate py-2 px-3 pr-2 ${textColorName} font-bold tracking-tight sticky left-0 z-20 ${rowBg} ${hoverRowBg} transition-colors border-r ${
                      isLightMode ? "border-gray-200" : "border-[#2A3143]"
                    }`}
                    title={row.arrematante}
                    style={{
                      boxShadow: isLightMode
                        ? "2px 0 5px -2px rgba(0,0,0,0.05)"
                        : "2px 0 5px -2px rgba(0,0,0,0.4)",
                    }}
                  >
                    {row.arrematante}
                  </div>
                  <div
                    className={`w-24 md:w-32 text-center truncate py-2 px-1 ${
                      isLightMode ? "text-[#8800CC]" : "text-[#B900FF]"
                    } font-bold`}
                    title={ufMapReverse[row.estado] || row.estado}
                  >
                    {ufMapReverse[row.estado] || row.estado}
                  </div>
                  <div
                    className={`w-12 md:w-16 text-center py-2 px-1 ${
                      isLightMode ? "text-[#8800CC]" : "text-[#B900FF]"
                    } font-bold`}
                  >
                    {row.qtdLote}
                  </div>
                  <div className="w-16 md:w-20 flex items-center justify-center relative h-[22px] lg:h-[26px] py-1 px-1">
                    <div
                      className={`absolute left-2 right-2 top-1 bottom-1 rounded-full overflow-hidden border ${
                        isLightMode
                          ? "bg-gray-200 border-gray-300"
                          : "bg-[#0A0D14] border-[#2A3143]"
                      }`}
                    >
                      <div
                        className="h-full bg-gradient-to-r from-[#00E5FF] to-[#B900FF] rounded-full"
                        style={{ width: `${Math.min(row.percLote, 100)}%` }}
                      />
                    </div>
                    <span className="relative z-10 text-[7px] lg:text-[9px] text-white font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                      {row.percLote.toFixed(0)}%
                    </span>
                  </div>
                  <div
                    className={`flex-[0.8] text-center py-2 px-1 ${
                      isLightMode ? "text-[#8800CC]" : "text-[#B900FF]"
                    } font-mono`}
                  >
                    {formatNumber(row.qtdItens)}
                  </div>
                  <div
                    className={`flex-[1.2] text-center py-2 px-1 ${
                      isLightMode ? "text-[#C50042]" : "text-[#FF0033]"
                    } font-mono truncate`}
                    title={formatBRL(row.valorCusto)}
                  >
                    {formatBRL(row.valorCusto)}
                  </div>
                  <div
                    className={`flex-[1.2] text-center py-2 px-1 ${
                      isLightMode ? "text-[#007489]" : "text-[#00E5FF]"
                    } font-mono truncate`}
                    title={formatBRL(row.valorVendido)}
                  >
                    {formatBRL(row.valorVendido)}
                  </div>
                  <div
                    className={`flex-[1.2] text-center py-2 px-3 ${
                      isLightMode ? "text-[#008033]" : "text-[#00FF66]"
                    } font-mono font-bold truncate`}
                    title={formatBRL(row.valorRecuperado)}
                  >
                    {formatBRL(row.valorRecuperado)}
                  </div>
                </div>
              );
            })}
            {aggregated.length === 0 && (
              <div
                className={`text-center p-4 text-[11px] font-mono ${
                  isLightMode ? "text-gray-400" : "text-[#8B949E]"
                }`}
              >
                NO DATA FOUND_
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function PainelMapeamento({
  data,
  isLightMode,
  setIsLightMode,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) {
  const [arrematante, setArrematante] = useState("");
  const [estado, setEstado] = useState("");
  const [mes, setMes] = useState("");
  const [ano, setAno] = useState("");

  const filtered = useMemo(
    () =>
      data.filter(
        (r) =>
          (!arrematante || r.arrematante === arrematante) &&
          (!estado || r.estado === estado) &&
          (!ano || r.ano === ano) &&
          (!mes || r.mes === mes)
      ),
    [data, arrematante, estado, mes, ano]
  );
  const kpis = {
    recup: filtered.reduce((s, r) => s + (r.valorRecuperado || 0), 0),
    itens: filtered.reduce((s, r) => s + (r.qtdItensLote || 0), 0),
    lotes: filtered.length,
    custo: filtered.reduce((s, r) => s + (r.valorCusto || 0), 0),
    venda: filtered.reduce((s, r) => s + (r.valorVendido || 0), 0),
  };

  const opcoesAno = useMemo(
    () =>
      Array.from(
        new Set(
          data
            .filter(
              (r) =>
                (!mes || r.mes === mes) &&
                (!arrematante || r.arrematante === arrematante)
            )
            .map((d) => d.ano)
        )
      ).sort(),
    [data, mes, arrematante]
  );
  const opcoesMes = useMemo(
    () =>
      Array.from(
        new Set(
          data
            .filter(
              (r) =>
                (!ano || r.ano === ano) &&
                (!arrematante || r.arrematante === arrematante)
            )
            .map((d) => d.mes)
        )
      ).sort((a, b) => MONTH_NAMES.indexOf(a) - MONTH_NAMES.indexOf(b)),
    [data, ano, arrematante]
  );
  const opcoesArrematante = useMemo(
    () =>
      Array.from(
        new Set(
          data
            .filter((r) => (!ano || r.ano === ano) && (!mes || r.mes === mes))
            .map((d) => d.arrematante)
        )
      ).sort(),
    [data, ano, mes]
  );
  const opcoesEstado = useMemo(
    () =>
      Array.from(
        new Set(
          data
            .filter((r) => (!ano || r.ano === ano) && (!mes || r.mes === mes))
            .map((d) => d.estado)
        )
      ).sort(),
    [data, ano, mes]
  );

  const filters = (
    <div
      className={`flex flex-wrap items-center justify-center gap-1.5 md:gap-3 p-1.5 md:p-2 px-2 md:px-4 rounded-xl border transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer overflow-x-auto max-w-[90vw] md:max-w-none custom-scrollbar ${
        isLightMode
          ? "bg-white border-gray-200 shadow-sm hover:border-[#007489]"
          : "bg-[#0D1117] border-[#1A2332] shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:border-[#00E5FF]"
      }`}
    >
      <div className="flex items-center gap-1.5 md:gap-3">
        <Calendar
          size={16}
          className={isLightMode ? "text-[#007489]" : "text-[#00E5FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] cursor-pointer ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={ano}
          onChange={(e) => setAno(e.target.value)}
        >
          <option
            value=""
            className={isLightMode ? "bg-white" : "bg-[#121620]"}
          >
            Ano
          </option>
          {opcoesAno.map((opt) => (
            <option
              key={opt}
              value={opt}
              className={
                isLightMode
                  ? "bg-white text-gray-800"
                  : "bg-[#0D1117] text-white"
              }
            >
              {opt}
            </option>
          ))}
        </select>
      </div>
      <div
        className={`w-[1px] h-4 md:h-5 ${
          isLightMode ? "bg-gray-200" : "bg-[#2A3143]"
        }`}
      ></div>
      <div className="flex items-center gap-1.5 md:gap-3">
        <Calendar
          size={16}
          className={isLightMode ? "text-[#8800CC]" : "text-[#B900FF]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] capitalize cursor-pointer w-16 md:w-20 ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={mes}
          onChange={(e) => setMes(e.target.value)}
        >
          <option
            value=""
            className={isLightMode ? "bg-white" : "bg-[#121620]"}
          >
            Mês
          </option>
          {opcoesMes.map((opt) => (
            <option
              key={opt}
              value={opt}
              className={
                isLightMode
                  ? "bg-white text-gray-800"
                  : "bg-[#0D1117] text-white"
              }
            >
              {opt}
            </option>
          ))}
        </select>
      </div>
      <div
        className={`w-[1px] h-4 md:h-5 ${
          isLightMode ? "bg-gray-200" : "bg-[#2A3143]"
        }`}
      ></div>
      <div className="flex items-center gap-1.5 md:gap-3">
        <User
          size={16}
          className={isLightMode ? "text-[#D95306]" : "text-[#FF6600]"}
        />
        <select
          className={`bg-transparent border-none outline-none font-mono text-[10px] md:text-[12px] cursor-pointer max-w-[120px] md:max-w-[150px] truncate ${
            isLightMode ? "text-gray-800" : "text-white"
          }`}
          value={arrematante}
          onChange={(e) => setArrematante(e.target.value)}
        >
          <option
            value=""
            className={isLightMode ? "bg-white" : "bg-[#121620]"}
          >
            Arrematante
          </option>
          {opcoesArrematante.map((opt) => (
            <option
              key={opt}
              value={opt}
              className={
                isLightMode
                  ? "bg-white text-gray-800"
                  : "bg-[#0D1117] text-white"
              }
            >
              {opt}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-3 overflow-y-auto overflow-x-hidden">
      <PanelHeader
        title="Visão de Mapeamento"
        icon={MapPin}
        colorTheme="purple"
        isLightMode={isLightMode}
        setIsLightMode={setIsLightMode}
        onRefresh={() => {
          setArrematante("");
          setEstado("");
          setMes("");
          setAno("");
          onRefresh(true);
        }}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
        filters={filters}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shrink-0 mb-4 px-1 pb-1 w-full">
        <div className="col-span-1 sm:col-span-2 lg:col-span-2">
          <NeonDualKpiCard
            containerColorTheme="purple"
            item1={{
              title: "QTD. LOTES",
              value: kpis.lotes,
              icon: Layers,
              colorTheme: "purple",
            }}
            item2={{
              title: "QTD. ITENS",
              value: kpis.itens,
              icon: Package,
              colorTheme: "purple",
            }}
            isLightMode={isLightMode}
          />
        </div>
        <div className="col-span-1 lg:col-span-1">
          <NeonKpiCard
            title="$ CUSTO"
            value={kpis.custo}
            icon={DollarSign}
            colorTheme="red"
            isCurrency={true}
            isLightMode={isLightMode}
          />
        </div>
        <div className="col-span-1 lg:col-span-1">
          <NeonKpiCard
            title="$ VENDIDO"
            value={kpis.venda}
            icon={DollarSign}
            colorTheme="cyan"
            isCurrency={true}
            isLightMode={isLightMode}
          />
        </div>
        <div className="col-span-1 sm:col-span-2 lg:col-span-2">
          <NeonDualKpiCard
            containerColorTheme="green"
            item1={{
              title: "VALOR RECUPERADO",
              value: kpis.recup,
              icon: DollarSign,
              colorTheme: "green",
              isCurrency: true,
            }}
            item2={{
              title: "% RECUPERADO",
              value: kpis.custo > 0 ? (kpis.recup / kpis.custo) * 100 : 0,
              icon: Percent,
              colorTheme: "green",
              isPercentage: true,
            }}
            isLightMode={isLightMode}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 md:gap-4 lg:flex-1 lg:min-h-0 w-full pt-2">
        <div className="w-full min-h-[300px] max-h-[450px] lg:max-h-[600px] overflow-hidden lg:min-h-0 lg:flex-[2] flex flex-col">
          <MechPanel title="RANKING DE ARREMATANTES" isLightMode={isLightMode}>
            <AggregateTableMap data={filtered} isLightMode={isLightMode} />
          </MechPanel>
        </div>

        <div className="w-full min-h-[400px] lg:min-h-0 lg:flex-[2] flex flex-col relative">
          <MechPanel title="DISTRIBUIÇÃO REGIONAL 3D" isLightMode={isLightMode}>
            <div className="absolute top-4 right-4 z-20">
              <div
                className={`border rounded-full px-4 py-1.5 flex items-center shadow-2xl transition-all hover:border-cyan-400 ${
                  !isLightMode
                    ? "bg-[#050812]/90 border-cyan-900/50 backdrop-blur-md"
                    : "bg-white/95 border-slate-200"
                }`}
              >
                <MapPin
                  size={12}
                  className={
                    !isLightMode
                      ? "text-cyan-500 mr-2 shadow-[0_0_5px_cyan]"
                      : "text-[#8800CC] mr-2"
                  }
                />
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  className={`bg-transparent text-[11px] font-black focus:outline-none w-32 cursor-pointer uppercase ${
                    !isLightMode ? "text-cyan-100" : "text-slate-700"
                  }`}
                >
                  <option
                    value=""
                    className={!isLightMode ? "bg-[#0a0f1c]" : "bg-white"}
                  >
                    Todos Estados
                  </option>
                  {opcoesEstado.map((s) => (
                    <option
                      key={s}
                      value={s}
                      className={!isLightMode ? "bg-[#0a0f1c]" : "bg-white"}
                    >
                      {ufMapReverse[s] || s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Brazil3DMap data={filtered} isLightMode={isLightMode} />
          </MechPanel>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ABA 5: PAINEL DE FLUXO
// ==========================================
const PalletIcon = ({ active, isLightMode }) => (
  <svg
    viewBox="0 0 200 160"
    className={`w-full transition-all duration-700 h-16 sm:h-20 md:h-24 ${
      active
        ? "drop-shadow-[0_0_20px_rgba(6,182,212,0.6)]"
        : isLightMode
        ? "opacity-20 grayscale"
        : "opacity-40 grayscale"
    }`}
  >
    <rect x="20" y="140" width="160" height="8" rx="1" fill="#8B4513" />
    <rect x="30" y="148" width="15" height="12" fill="#5D2E0A" />
    <rect x="92.5" y="148" width="15" height="12" fill="#5D2E0A" />
    <rect x="155" y="148" width="15" height="12" fill="#5D2E0A" />
    <rect x="25" y="158" width="150" height="4" fill="#8B4513" />
    <rect
      x="40"
      y="45"
      width="55"
      height="45"
      rx="2"
      fill="#C19A6B"
      stroke="#8B4513"
      strokeWidth="0.5"
    />
    <rect
      x="105"
      y="45"
      width="55"
      height="45"
      rx="2"
      fill="#C19A6B"
      stroke="#8B4513"
      strokeWidth="0.5"
    />
    <rect
      x="35"
      y="40"
      width="60"
      height="50"
      rx="2"
      fill="#D2B48C"
      stroke="#A0522D"
      strokeWidth="0.5"
    />
    <rect
      x="105"
      y="40"
      width="60"
      height="50"
      rx="2"
      fill="#D2B48C"
      stroke="#A0522D"
      strokeWidth="0.5"
    />
    <rect
      x="35"
      y="90"
      width="60"
      height="50"
      rx="2"
      fill="#D2B48C"
      stroke="#A0522D"
      strokeWidth="0.5"
    />
    <rect
      x="105"
      y="90"
      width="60"
      height="50"
      rx="2"
      fill="#D2B48C"
      stroke="#A0522D"
      strokeWidth="0.5"
    />
  </svg>
);

const DataRowFluxo = ({
  label,
  value,
  active,
  highlight = "text-white",
  isLightMode,
  isLast = false,
}) => (
  <div
    className={`flex justify-between items-center p-1.5 sm:p-2.5 px-2 sm:px-3 gap-1 ${
      !isLast ? "border-b" : ""
    } ${isLightMode ? "border-slate-200" : "border-slate-700/10"}`}
  >
    <span
      className={`${
        active
          ? isLightMode
            ? "text-slate-500"
            : "text-slate-400"
          : "text-slate-600"
      } text-[7px] sm:text-[8px] uppercase tracking-tighter font-black`}
    >
      {label}
    </span>
    <span
      className={`text-[10px] sm:text-[12px] font-mono font-bold tracking-tighter ${
        active ? (isLightMode ? "text-cyan-600" : highlight) : "text-slate-500"
      }`}
    >
      {value}
    </span>
  </div>
);

const StepCard = ({ data, onHover, isLightMode }) => {
  const hasValue = data.lotes > 0 || data.itens > 0;
  const isDarkMode = !isLightMode;

  return (
    <div className="flex flex-col min-w-[200px] flex-shrink-0 lg:min-w-0 lg:flex-1 justify-start h-max relative">
      <div className="flex flex-col w-full relative h-max">
        <div
          onMouseEnter={() => onHover && onHover(data)}
          onMouseLeave={() => onHover && onHover(null)}
          className={`text-center px-2 py-3 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-tight border mb-4 h-14 md:h-16 flex items-center justify-center transition-all duration-300 leading-tight cursor-pointer z-10 hover:scale-105 hover:-translate-y-1 ${
            hasValue
              ? isDarkMode
                ? "bg-[#1e293b]/80 border-cyan-500 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(34,211,238,0.5)]"
                : "bg-cyan-100 border-cyan-400 text-cyan-700 shadow-sm hover:shadow-md hover:border-cyan-500"
              : isDarkMode
              ? "bg-[#161b22]/90 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300"
              : "bg-white border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-700"
          }`}
        >
          {data.status}
        </div>
        <div
          className={`mb-4 transition-all duration-500 flex justify-center ${
            hasValue ? "scale-105" : "opacity-80 grayscale"
          }`}
        >
          <PalletIcon active={hasValue} isLightMode={isLightMode} />
        </div>
        <div
          className={`w-full overflow-hidden rounded-2xl border transition-all duration-500 mb-4 ${
            hasValue
              ? isDarkMode
                ? "border-cyan-500/50 bg-[#162031]"
                : "border-cyan-200 bg-white"
              : isDarkMode
              ? "border-slate-800 bg-[#0d1117]"
              : "border-slate-100 bg-white shadow-sm"
          }`}
        >
          <div className="grid grid-cols-1 font-bold">
            <DataRowFluxo
              label="Lotes"
              value={formatNumber(data.lotes)}
              active={hasValue}
              isLightMode={isLightMode}
            />
            <DataRowFluxo
              label="Itens"
              value={formatNumber(data.itens)}
              active={hasValue}
              isLightMode={isLightMode}
            />
            <DataRowFluxo
              label="Custo"
              value={formatBRL(data.custo)}
              active={hasValue}
              highlight="text-emerald-400"
              isLightMode={isLightMode}
              isLast
            />
          </div>
        </div>
        <div
          className={`p-3 rounded-xl border text-[8px] leading-relaxed transition-all duration-500 h-32 overflow-hidden flex flex-col ${
            hasValue
              ? isDarkMode
                ? "bg-[#0f172a] border-cyan-500/20 text-slate-200"
                : "bg-cyan-50 border-cyan-100 text-slate-700"
              : isDarkMode
              ? "bg-[#0d1117] border-slate-800 text-slate-500"
              : "bg-slate-50 border-slate-100 text-slate-400"
          }`}
        >
          <div className="flex gap-1.5 items-center mb-2 border-b pb-1 opacity-60">
            <Info
              size={10}
              className={hasValue ? "text-cyan-500" : "text-slate-400"}
            />
            <span className="font-black text-[7px] uppercase tracking-[0.2em]">
              PROTOCOLO
            </span>
          </div>
          <div className="overflow-y-auto custom-scrollbar text-justify italic font-medium leading-tight">
            {data.desc}
          </div>
        </div>
      </div>
    </div>
  );
};

function PainelFluxo({
  data,
  procTotals,
  isLightMode,
  setIsLightMode,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) {
  const [hoveredStep, setHoveredStep] = useState(null);
  const flowTotals = useMemo(
    () =>
      data.reduce(
        (acc, curr) => ({
          lotes: acc.lotes + curr.lotes,
          itens: acc.itens + curr.itens,
          custo: acc.custo + curr.custo,
        }),
        { lotes: 0, itens: 0, custo: 0 }
      ),
    [data]
  );
  const combinedTotals = {
    lotes: flowTotals.lotes + procTotals.lotes,
    itens: flowTotals.itens + procTotals.itens,
    custo: flowTotals.custo + procTotals.custo,
  };
  const isDarkMode = !isLightMode;

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-3 overflow-y-auto overflow-x-hidden relative">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-cyan-500 shadow-[0_0_15px_cyan]"></div>
      </div>
      <PanelHeader
        title="Fluxo Operacional Ven Lot"
        icon={Rocket}
        colorTheme="green"
        isLightMode={isLightMode}
        setIsLightMode={setIsLightMode}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 shrink-0 mb-4 px-1 w-full z-10">
        <NeonTripleKpiCard
          containerColorTheme="cyan"
          item1={{
            title: "LOTES FLUXO",
            value: flowTotals.lotes,
            icon: Layers,
            colorTheme: "cyan",
          }}
          item2={{
            title: "ITENS FLUXO",
            value: flowTotals.itens,
            icon: Package,
            colorTheme: "cyan",
          }}
          item3={{
            title: "CUSTO FLUXO",
            value: flowTotals.custo,
            icon: DollarSign,
            colorTheme: "cyan",
            isCurrency: true,
          }}
          isLightMode={isLightMode}
        />
        <NeonTripleKpiCard
          containerColorTheme="orange"
          item1={{
            title: "LOTES PROCESSO",
            value: procTotals.lotes,
            icon: Layers,
            colorTheme: "orange",
          }}
          item2={{
            title: "ITENS PROCESSO",
            value: procTotals.itens,
            icon: Package,
            colorTheme: "orange",
          }}
          item3={{
            title: "CUSTO PROCESSO",
            value: procTotals.custo,
            icon: DollarSign,
            colorTheme: "orange",
            isCurrency: true,
          }}
          isLightMode={isLightMode}
        />
        <NeonTripleKpiCard
          containerColorTheme="lime"
          item1={{
            title: "TOTAL LOTES",
            value: combinedTotals.lotes,
            icon: Activity,
            colorTheme: "lime",
          }}
          item2={{
            title: "TOTAL ITENS",
            value: combinedTotals.itens,
            icon: Activity,
            colorTheme: "lime",
          }}
          item3={{
            title: "TOTAL CUSTO",
            value: combinedTotals.custo,
            icon: DollarSign,
            colorTheme: "lime",
            isCurrency: true,
          }}
          isLightMode={isLightMode}
        />
      </div>

      <div className="w-full h-16 relative z-0 overflow-visible my-4 shrink-0">
        <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
          <defs>
            <filter
              id="smoke-blur"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <g className="animate-rocket-move">
            <g filter="url(#smoke-blur)">
              {[...Array(30)].map((_, i) => {
                const size = 4 + Math.random() * 8 + i * 0.6;
                const yOff = (Math.random() - 0.5) * (i * 1.5);
                return (
                  <ellipse
                    key={`smoke-out-${i}`}
                    cx={-15 - i * 10}
                    cy={22 + yOff}
                    rx={size * 1.2}
                    ry={size}
                    fill={isLightMode ? "#cbd5e1" : "#1e293b"}
                    opacity={Math.max(0, 1 - i / 30)}
                  />
                );
              })}
              {[...Array(20)].map((_, i) => {
                const size = 3 + Math.random() * 5 + i * 0.4;
                const yOff = (Math.random() - 0.5) * (i * 0.8);
                return (
                  <ellipse
                    key={`smoke-in-${i}`}
                    cx={-15 - i * 12}
                    cy={22 + yOff}
                    rx={size * 1.1}
                    ry={size}
                    fill={isLightMode ? "#f8fafc" : "#475569"}
                    opacity={Math.max(0, 0.9 - i / 20)}
                  />
                );
              })}
            </g>
            <g transform="translate(0, 22) scale(0.8)">
              <path
                d="M -5 -8 C 5 -8 18 -4 22 0 C 18 4 5 8 -5 8 L -12 8 L -9 0 L -12 -8 Z"
                fill={isLightMode ? "#007489" : "#0A0D14"}
                stroke="#00E5FF"
                strokeWidth="2"
              />
              <circle cx="5" cy="0" r="3" fill="#00E5FF" />
              <path
                d="M -12 0 L -25 -4 L -20 0 L -25 4 Z"
                fill="#FF6600"
                className="animate-pulse"
              />
            </g>
          </g>
        </svg>
      </div>

      <div className="mt-auto flex items-start overflow-x-auto gap-4 pb-4 pt-2 px-1 z-10 custom-scrollbar relative shrink-0">
        {data.map((step, idx) => (
          <StepCard
            key={`card-${idx}`}
            data={step}
            onHover={setHoveredStep}
            isLightMode={isLightMode}
          />
        ))}
      </div>

      {hoveredStep && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300 pointer-events-none">
          <div
            className={`w-full max-w-4xl rounded-[2rem] p-4 md:p-8 flex flex-col md:flex-row gap-4 md:gap-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)] transform transition-all translate-y-0 max-h-[90vh] overflow-y-auto ${
              isDarkMode
                ? "bg-[#0A0F1C] border border-slate-800"
                : "bg-white border border-slate-200"
            }`}
          >
            <div
              className={`flex flex-col items-center justify-center p-6 md:p-8 rounded-2xl md:min-w-[280px] shadow-inner border border-transparent ${
                isDarkMode
                  ? "bg-[#111827] border-slate-800/50"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <div className="w-20 h-20 md:w-24 md:h-24 mb-4 md:mb-6">
                <PalletIcon active isLightMode={isLightMode} />
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="text-[9px] md:text-[10px] font-black tracking-[0.25em] uppercase text-cyan-500 mb-2 md:mb-3 opacity-80">
                  Status de Fase
                </span>
                <h2
                  className={`text-xl md:text-2xl font-black ${
                    isDarkMode ? "text-white" : "text-slate-800"
                  }`}
                >
                  {hoveredStep.status}
                </h2>
              </div>
            </div>
            <div className="flex flex-col gap-4 md:gap-6 flex-1">
              <div className="grid grid-cols-3 gap-2 md:gap-4">
                <div
                  className={`flex flex-col items-center justify-center py-4 md:py-6 rounded-2xl shadow-inner border border-transparent ${
                    isDarkMode
                      ? "bg-[#111827] border-slate-800/50"
                      : "bg-slate-50 border-slate-100"
                  }`}
                >
                  <span className="text-[9px] md:text-[10px] uppercase font-bold text-cyan-500 mb-1 md:mb-2 opacity-80 tracking-wider">
                    Lotes
                  </span>
                  <span
                    className={`text-xl md:text-3xl font-black ${
                      isDarkMode ? "text-white" : "text-slate-800"
                    }`}
                  >
                    {formatNumber(hoveredStep.lotes)}
                  </span>
                </div>
                <div
                  className={`flex flex-col items-center justify-center py-4 md:py-6 rounded-2xl shadow-inner border border-transparent ${
                    isDarkMode
                      ? "bg-[#111827] border-slate-800/50"
                      : "bg-slate-50 border-slate-100"
                  }`}
                >
                  <span className="text-[9px] md:text-[10px] uppercase font-bold text-cyan-500 mb-1 md:mb-2 opacity-80 tracking-wider">
                    Itens
                  </span>
                  <span
                    className={`text-xl md:text-3xl font-black ${
                      isDarkMode ? "text-white" : "text-slate-800"
                    }`}
                  >
                    {formatNumber(hoveredStep.itens)}
                  </span>
                </div>
                <div
                  className={`flex flex-col items-center justify-center py-4 md:py-6 rounded-2xl shadow-inner border border-transparent ${
                    isDarkMode
                      ? "bg-[#111827] border-slate-800/50"
                      : "bg-slate-50 border-slate-100"
                  }`}
                >
                  <span className="text-[9px] md:text-[10px] uppercase font-bold text-cyan-500 mb-1 md:mb-2 opacity-80 tracking-wider">
                    Custo
                  </span>
                  <span
                    className={`text-base md:text-2xl font-black ${
                      isDarkMode ? "text-white" : "text-slate-800"
                    }`}
                  >
                    {formatBRL(hoveredStep.custo)}
                  </span>
                </div>
              </div>
              <div
                className={`flex-1 flex flex-col p-4 md:p-6 rounded-2xl shadow-inner border border-transparent ${
                  isDarkMode
                    ? "bg-[#111827] border-slate-800/50"
                    : "bg-slate-50 border-slate-100"
                }`}
              >
                <div className="flex items-center gap-2 mb-3 md:mb-4">
                  <Maximize2 size={14} className="text-cyan-500" />
                  <span className="text-[10px] md:text-[11px] font-black tracking-[0.15em] uppercase text-cyan-500">
                    Detalhamento Operacional
                  </span>
                </div>
                <div
                  className={`pl-3 md:pl-4 border-l-[3px] border-cyan-500 text-[13px] md:text-[15px] font-medium italic leading-relaxed text-justify ${
                    isDarkMode ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  "{hoveredStep.desc}"
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// ABA 6: PAINEL DE ESTOQUE
// ==========================================
function PainelEstoque({
  data,
  isLightMode,
  setIsLightMode,
  onRefresh,
  isRefreshing,
  lastUpdated,
}) {
  const dynamicCategoriaData = useMemo(() => {
    if (!data || data.length === 0) return categoriaDataList;
    const map = {};
    let totalQtd = 0;
    data.forEach((row) => {
      const classifRaw =
        getVal(row, ["classificação", "classificacao", "categoria"]) || "";
      const classif = String(classifRaw).trim().toLowerCase();
      if (classif === "beauty") return;
      const marcaRaw = getVal(row, ["marca", "fornecedor"]);
      const marca = String(marcaRaw || "N/A").trim();
      const qtdRaw = getVal(row, ["qtd", "quantidade", "qtd itens"]);
      const qtd = parseBrazilianNumber(qtdRaw || 0);
      const custoRaw = getVal(row, ["custo", "valor custo", "valor total"]);
      const custo = parseBrazilianNumber(custoRaw || 0);
      if (!map[marca]) {
        map[marca] = { marca: marca, qtd: 0, custo: 0 };
      }
      map[marca].qtd += qtd;
      map[marca].custo += custo;
      totalQtd += qtd;
    });
    return Object.values(map)
      .sort((a, b) => b.qtd - a.qtd)
      .map((item) => ({
        ...item,
        share: totalQtd > 0 ? Math.round((item.qtd / totalQtd) * 100) : 0,
        custo: formatNumber(Math.round(item.custo)),
      }));
  }, [data]);

  const dynamicBeautyData = useMemo(() => {
    if (!data || data.length === 0) return beautyDataList;
    const map = {};
    let totalQtd = 0;
    data.forEach((row) => {
      const classifRaw =
        getVal(row, ["classificação", "classificacao", "categoria"]) || "";
      const classif = String(classifRaw).trim().toLowerCase();
      if (classif !== "beauty") return;
      const marcaRaw = getVal(row, ["marca", "fornecedor"]);
      const marca = String(marcaRaw || "N/A").trim();
      const qtdRaw = getVal(row, ["qtd", "quantidade", "qtd itens"]);
      const qtd = parseBrazilianNumber(qtdRaw || 0);
      const custoRaw = getVal(row, ["custo", "valor custo", "valor total"]);
      const custo = parseBrazilianNumber(custoRaw || 0);
      if (!map[marca]) {
        map[marca] = { marca: marca, qtd: 0, custo: 0 };
      }
      map[marca].qtd += qtd;
      map[marca].custo += custo;
      totalQtd += qtd;
    });
    return Object.values(map)
      .sort((a, b) => b.qtd - a.qtd)
      .map((item) => ({
        ...item,
        share: totalQtd > 0 ? Math.round((item.qtd / totalQtd) * 100) : 0,
        custo: formatNumber(Math.round(item.custo)),
      }));
  }, [data]);

  const kpisEstoque = useMemo(() => {
    let catQtd = 0,
      catCusto = 0;
    let beautyQtd = 0,
      beautyCusto = 0;
    let dynamicTable = [];
    if (data && data.length > 0) {
      data.forEach((row) => {
        const statusR = getVal(row, ["Status (R)", "Status (F)", "Status(R)"]);
        const catR = getVal(row, [
          "Categoria (R)",
          "Categoria (F)",
          "Categoria(R)",
        ]);
        if (statusR && catR) {
          const status = String(statusR).trim();
          const cat = String(catR).trim();
          const rua = String(
            getVal(row, ["Rua (R)", "Rua (F)", "Rua(R)"]) || ""
          ).trim();
          const qtd = parseBrazilianNumber(
            getVal(row, ["Qtd (R)", "Qtd (F)", "Qtd(R)"])
          );
          const custo = parseBrazilianNumber(
            getVal(row, ["Custo (R)", "Custo (F)", "Custo(R)"])
          );
          const meta = parseBrazilianNumber(
            getVal(row, ["Meta de venda (R)", "Meta de venda (F)", "Meta(R)"])
          );
          dynamicTable.push({
            status,
            cat,
            rua,
            qtd: qtd || null,
            custo: custo || null,
            meta: meta || null,
          });
          if (
            status.toLowerCase().includes("beauty") ||
            cat.toLowerCase().includes("beauty")
          ) {
            beautyQtd += qtd || 0;
            beautyCusto += custo || 0;
          } else if (status.toLowerCase().includes("categoria")) {
            catQtd += qtd || 0;
            catCusto += custo || 0;
          }
        }
      });
    }
    const finalTable =
      dynamicTable.length > 0 ? dynamicTable : ESTOQUE_VEN_LOT_DATA;
    if (dynamicTable.length === 0) {
      ESTOQUE_VEN_LOT_DATA.forEach((row) => {
        if (row.status === "Categoria") {
          catQtd += row.qtd || 0;
          catCusto += row.custo || 0;
        } else if (row.status === "Beauty") {
          beautyQtd += row.qtd || 0;
          beautyCusto += row.custo || 0;
        }
      });
    }
    return { catQtd, catCusto, beautyQtd, beautyCusto, tableData: finalTable };
  }, [data]);

  const getThemeColor = (colorHex) => {
    if (colorHex === "#00FFFF") return isLightMode ? LIGHT_CYAN : NEON_CYAN;
    if (colorHex === "#FF0055") return isLightMode ? LIGHT_PINK : NEON_PINK;
    if (colorHex === "#00FF00") return isLightMode ? LIGHT_GREEN : NEON_GREEN;
    if (colorHex === "#FFDD00") return isLightMode ? LIGHT_YELLOW : NEON_YELLOW;
    if (colorHex === "#0055FF") return isLightMode ? "#2563EB" : "#3B82F6";
    if (colorHex === "#FF00FF") return isLightMode ? "#C026D3" : "#B900FF";
    if (colorHex === "#FF7700") return isLightMode ? LIGHT_ORANGE : NEON_ORANGE;
    return colorHex;
  };

  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    value,
    fill,
  }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 1.6;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text
        x={x}
        y={y}
        fill={fill}
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
        style={{
          textShadow: isLightMode ? "none" : `0 0 8px ${fill}`,
          fontFamily: "monospace",
        }}
      >
        {`${value.toFixed(1)}%`}
      </text>
    );
  };

  const renderTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const bg = isLightMode
        ? "bg-white/95 border-gray-200 shadow-lg"
        : "bg-[#0A0D14]/90 border-[#00E5FF]/30 shadow-[0_0_15px_rgba(229,255,255,0.1)]";
      return (
        <div className={`${bg} border p-2 rounded-lg backdrop-blur-md z-50`}>
          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span
              style={{ color: payload[0].payload.fill || payload[0].color }}
              className="font-bold drop-shadow-sm uppercase"
            >
              {payload[0].name}:
            </span>
            <span
              className={`font-bold ${
                isLightMode ? "text-gray-800" : "text-white"
              }`}
            >
              {payload[0].value.toFixed(1)}%
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  const ShareBar = ({ percentage, color, isLightMode }) => (
    <div
      className={`relative w-16 md:w-20 h-4 md:h-5 rounded-full overflow-hidden flex items-center justify-start border ${
        isLightMode
          ? "border-gray-300 bg-gray-200"
          : "border-[#2A3143] bg-[#121620]"
      }`}
    >
      <div
        className="absolute top-0 left-0 h-full transition-all duration-1000 opacity-80"
        style={{
          width: `${percentage}%`,
          backgroundImage: `linear-gradient(90deg, #00E5FF, ${color})`,
        }}
      />
      <span
        className="absolute inset-0 flex items-center justify-center text-[9px] md:text-[10px] font-black text-white"
        style={{ textShadow: "1px 1px 2px rgba(0,0,0,0.8)" }}
      >
        {percentage > 0 ? `${percentage}%` : "-"}
      </span>
    </div>
  );

  const EstoqueTable1 = ({ dataTable }) => {
    const bgHeaderCols = isLightMode
      ? "bg-gray-100/80 border-gray-200 text-gray-500"
      : "bg-[#151925]/80 border-[#2A3143] text-[#8B949E]";
    const textColorBase = isLightMode ? "text-gray-700" : "text-gray-300";
    return (
      <div className="flex flex-col h-full overflow-hidden relative mt-[-10px]">
        <div
          className={`flex ${bgHeaderCols} text-[9px] md:text-[11px] font-bold uppercase tracking-widest border-b p-2 px-2 shrink-0 text-center z-10 relative`}
        >
          <div className="flex-[1.5] text-left pl-3 md:pl-4">CATEGORIA (R)</div>
          <div className="flex-1 text-center">RUA (R)</div>
          <div className="flex-1 text-center pr-2">QTD (R)</div>
          <div className="flex-1 text-center">CUSTO (R)</div>
          <div className="flex-1 text-center">META (R)</div>
        </div>
        <div
          className={`flex-1 overflow-y-auto custom-scrollbar rounded-b-lg ${
            isLightMode ? "light-scrollbar" : ""
          } z-10 relative`}
        >
          {dataTable.map((row, idx) => {
            const bgRowEven = isLightMode ? "bg-white/60" : "bg-transparent";
            const bgRowOdd = isLightMode ? "bg-gray-50/60" : "bg-[#151A26]/40";
            return (
              <div
                key={idx}
                className={`flex items-center text-[11px] md:text-[13px] py-2 px-2 font-medium transition-colors ${
                  isLightMode
                    ? "hover:bg-[#007489]/10"
                    : "hover:bg-[#00E5FF]/10"
                } ${idx % 2 === 0 ? bgRowEven : bgRowOdd}`}
              >
                <div
                  className={`flex-[1.5] text-left font-bold pl-3 md:pl-4 ${
                    row.status === "Categoria"
                      ? isLightMode
                        ? "text-[#8800CC]"
                        : "text-[#B900FF]"
                      : isLightMode
                      ? "text-[#C50042]"
                      : "text-[#FF0055]"
                  }`}
                >
                  {row.cat}
                </div>
                <div className={`flex-1 text-center ${textColorBase}`}>
                  {row.rua}
                </div>
                <div
                  className={`flex-1 text-center font-mono ${
                    isLightMode ? "text-[#007489]" : "text-cyan-400"
                  } pr-2`}
                >
                  {row.qtd !== null && row.qtd !== undefined
                    ? formatNumber(row.qtd)
                    : ""}
                </div>
                <div
                  className={`flex-1 text-center font-mono ${
                    isLightMode ? "text-[#008033]" : "text-green-400"
                  }`}
                >
                  {row.custo !== null && row.custo !== undefined
                    ? formatBRL(row.custo)
                    : ""}
                </div>
                <div
                  className={`flex-1 text-center font-mono ${
                    isLightMode ? "text-[#8800CC]" : "text-purple-400"
                  }`}
                >
                  {row.meta !== null && row.meta !== undefined
                    ? formatBRL(row.meta)
                    : ""}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const EstoqueTable2 = ({ dataTable, isBeauty }) => {
    const bgHeaderCols = isLightMode
      ? "bg-gray-100/80 border-gray-200 text-gray-500"
      : "bg-[#151925]/80 border-[#2A3143] text-[#8B949E]";
    const highlightColor = isBeauty
      ? isLightMode
        ? "text-[#C50042]"
        : "text-pink-500"
      : isLightMode
      ? "text-[#007489]"
      : "text-cyan-400";
    const shareColor = isBeauty
      ? isLightMode
        ? "#8800CC"
        : "#a855f7"
      : isLightMode
      ? "#8800CC"
      : "#8b5cf6";
    return (
      <div className="flex flex-col h-full overflow-hidden relative mt-[-10px]">
        <div
          className={`flex ${bgHeaderCols} text-[10px] md:text-[11px] font-bold uppercase tracking-widest border-b p-2 px-2 shrink-0 text-center z-10 relative`}
        >
          <div className="w-6 md:w-8 text-center">#</div>
          <div className="flex-[1.5] text-left">MARCA</div>
          <div className="flex-[0.8] text-center pr-2">QTD</div>
          <div className="flex-[1.2] text-center flex justify-center">
            SHARE
          </div>
          <div className="flex-1 text-center">CUSTO</div>
        </div>
        <div
          className={`flex-1 overflow-y-auto custom-scrollbar rounded-b-lg z-10 relative`}
        >
          {dataTable.map((row, idx) => {
            const bgRowEven = isLightMode ? "bg-white/60" : "bg-transparent";
            const bgRowOdd = isLightMode ? "bg-gray-50/60" : "bg-[#151A26]/40";
            return (
              <div
                key={idx}
                className={`flex items-center text-[11px] md:text-[13px] py-2 px-2 font-medium transition-colors ${
                  isLightMode ? "hover:bg-gray-100" : "hover:bg-[#1E2536]"
                } ${idx % 2 === 0 ? bgRowEven : bgRowOdd}`}
              >
                <div
                  className={`w-6 md:w-8 text-center font-black ${
                    isLightMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  {idx + 1}
                </div>
                <div
                  className={`flex-[1.5] text-left font-bold ${highlightColor}`}
                >
                  {row.marca}
                </div>
                <div
                  className={`flex-[0.8] text-center font-mono ${highlightColor} pr-2`}
                >
                  {row.qtd}
                </div>
                <div className="flex-[1.2] flex justify-center">
                  <ShareBar
                    percentage={row.share}
                    color={shareColor}
                    isLightMode={isLightMode}
                  />
                </div>
                <div
                  className={`flex-1 text-center font-mono ${
                    isLightMode ? "text-[#008033]" : "text-green-400"
                  }`}
                >
                  R$ {row.custo}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-3 overflow-y-auto overflow-x-hidden">
      <PanelHeader
        title="Visão de Estoque"
        icon={Database}
        colorTheme="blue"
        isLightMode={isLightMode}
        setIsLightMode={setIsLightMode}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
        filters={null}
      />

      <div className="flex flex-col lg:flex-row items-stretch gap-3 shrink-0 mb-4 px-1 pb-1 w-full">
        <div className="flex-[2] grid grid-cols-2 md:grid-cols-4 gap-3">
          <NeonKpiCard
            title="QTD ESTOQUE (CAT)"
            value={kpisEstoque.catQtd}
            icon={Package}
            colorTheme="pink"
            isLightMode={isLightMode}
          />
          <NeonKpiCard
            title="CUSTO ESTOQUE (CAT)"
            value={kpisEstoque.catCusto}
            icon={DollarSign}
            colorTheme="pink"
            isCurrency={true}
            isLightMode={isLightMode}
          />
          <NeonKpiCard
            title="QTD ESTOQUE (BEAUTY)"
            value={kpisEstoque.beautyQtd}
            icon={Package}
            colorTheme="cyan"
            isLightMode={isLightMode}
          />
          <NeonKpiCard
            title="CUSTO ESTOQUE (BEAUTY)"
            value={kpisEstoque.beautyCusto}
            icon={DollarSign}
            colorTheme="cyan"
            isCurrency={true}
            isLightMode={isLightMode}
          />
        </div>
        <div className="hidden lg:flex flex-col justify-center items-center px-1">
          <div className="w-[3px] min-h-[60px] h-full bg-gradient-to-b from-transparent via-lime-500 to-transparent shadow-[0_0_15px_rgba(132,204,22,0.6)] rounded-full"></div>
        </div>
        <div className="flex lg:hidden w-full justify-center py-1">
          <div className="h-[3px] w-[90%] bg-gradient-to-r from-transparent via-lime-500 to-transparent shadow-[0_0_15px_rgba(132,204,22,0.6)] rounded-full"></div>
        </div>
        <div className="flex-[1] grid grid-cols-2 gap-3">
          <NeonKpiCard
            title="QTD. TOTAL"
            value={kpisEstoque.catQtd + kpisEstoque.beautyQtd}
            icon={Activity}
            colorTheme="lime"
            isFeatured={true}
            isLightMode={isLightMode}
          />
          <NeonKpiCard
            title="CUSTO TOTAL"
            value={kpisEstoque.catCusto + kpisEstoque.beautyCusto}
            icon={DollarSign}
            colorTheme="lime"
            isFeatured={true}
            isCurrency={true}
            isLightMode={isLightMode}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 w-full shrink-0 mb-4">
        <div className="w-full lg:flex-1 h-[260px] flex flex-col">
          <MechPanel title="PERCENTUAL RUA" isLightMode={isLightMode}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 10, bottom: 10, left: 0, right: 0 }}>
                <Pie
                  data={dataRua}
                  innerRadius="50%"
                  outerRadius="75%"
                  paddingAngle={4}
                  cornerRadius={8}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  stroke="none"
                >
                  {dataRua.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getThemeColor(entry.color)}
                      style={
                        !isLightMode
                          ? {
                              filter: `drop-shadow(0 0 5px ${getThemeColor(
                                entry.color
                              )}80)`,
                            }
                          : {}
                      }
                    />
                  ))}
                </Pie>
                <Tooltip content={renderTooltip} />
                <Legend
                  layout="vertical"
                  verticalAlign="middle"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: "11px",
                    fontFamily: "monospace",
                    color: isLightMode ? "#6B7280" : "#8B949E",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </MechPanel>
        </div>
        <div className="w-full lg:flex-1 h-[260px] flex flex-col">
          <MechPanel title="PERCENTUAL GÊNERO" isLightMode={isLightMode}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 10, bottom: 10, left: 0, right: 0 }}>
                <Pie
                  data={dataGenero}
                  innerRadius="50%"
                  outerRadius="75%"
                  paddingAngle={4}
                  cornerRadius={8}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  stroke="none"
                >
                  {dataGenero.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getThemeColor(entry.color)}
                      style={
                        !isLightMode
                          ? {
                              filter: `drop-shadow(0 0 5px ${getThemeColor(
                                entry.color
                              )}80)`,
                            }
                          : {}
                      }
                    />
                  ))}
                </Pie>
                <Tooltip content={renderTooltip} />
                <Legend
                  layout="vertical"
                  verticalAlign="middle"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: "11px",
                    fontFamily: "monospace",
                    color: isLightMode ? "#6B7280" : "#8B949E",
                    textTransform: "capitalize",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </MechPanel>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 w-full flex-1 min-h-[300px]">
        <div className="w-full lg:flex-[1.2] flex flex-col min-h-[300px]">
          <MechPanel title="- ESTOQUE VEN LOT -" isLightMode={isLightMode}>
            <EstoqueTable1 dataTable={kpisEstoque.tableData} />
          </MechPanel>
        </div>
        <div className="w-full lg:flex-1 flex flex-col min-h-[300px]">
          <MechPanel title="- CATEGORIA -" isLightMode={isLightMode}>
            <EstoqueTable2 dataTable={dynamicCategoriaData} isBeauty={false} />
          </MechPanel>
        </div>
        <div className="w-full lg:flex-1 flex flex-col min-h-[300px]">
          <MechPanel title="- BEAUTY -" isLightMode={isLightMode}>
            <EstoqueTable2 dataTable={dynamicBeautyData} isBeauty={true} />
          </MechPanel>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ROOT APP
// ==========================================
export default function App() {
  const [activeTab, setActiveTab] = useState("entrada");
  const [isLightMode, setIsLightMode] = useState(false);

  const [globalData, setGlobalData] = useState({
    entrada: [],
    saida: [],
    comparativo: [],
    mapeamento: [],
    fluxo: [],
    fluxoProcTotals: { lotes: 0, itens: 0, custo: 0 },
    estoque: [],
  });

  const [isGlobalLoading, setIsGlobalLoading] = useState(true);
  const [globalError, setGlobalError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchAllData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setIsRefreshing(true);
    try {
      const promises = [
        fetch(CSV_URL_ENTRADA),
        fetch(CSV_URL_SAIDA),
        fetch(CSV_URL_COMPARATIVO),
        fetch(CSV_URL_FLUXO),
      ];
      if (CSV_URL_ESTOQUE) promises.push(fetch(CSV_URL_ESTOQUE));
      const responses = await Promise.all(promises);
      for (let i = 0; i < promises.length; i++)
        if (!responses[i].ok) throw new Error("Falha ao baixar planilhas.");
      const texts = await Promise.all(responses.map((r) => r.text()));
      const entrada = processEntradaData(texts[0]);
      const saida = processSaidaData(texts[1]);
      const comparativo = processComparativoData(texts[2]);
      const mapeamento = processMapeamentoData(texts[1]);
      const { flowData, procTotals } = processFluxoData(texts[3]);
      let estoque = [];
      if (CSV_URL_ESTOQUE && texts[4]) estoque = processEstoqueData(texts[4]);

      setGlobalData({
        entrada,
        saida,
        comparativo,
        mapeamento,
        fluxo: flowData,
        fluxoProcTotals: procTotals,
        estoque,
      });
      setLastUpdated(new Date());
      setGlobalError(null);
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsGlobalLoading(false);
      if (isManualRefresh) setTimeout(() => setIsRefreshing(false), 800);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
    const intervalId = setInterval(() => {
      fetchAllData(true);
    }, 3600000);
    return () => clearInterval(intervalId);
  }, [fetchAllData]);

  const themeBg = isLightMode
    ? "bg-[#F3F4F6] text-gray-800"
    : "bg-[#0A0D14] text-white";

  if (isGlobalLoading) {
    const bgLoad = isLightMode
      ? "bg-[#F3F4F6] text-[#007489]"
      : "bg-[#090B10] text-[#00E5FF]";
    return (
      <div
        className={`h-screen w-screen flex flex-col items-center justify-center font-mono ${bgLoad}`}
      >
        <Zap
          className={`w-16 h-16 animate-pulse mb-6 ${
            !isLightMode ? "drop-shadow-[0_0_20px_rgba(0,229,255,0.6)]" : ""
          }`}
        />
        <h2 className="text-xl md:text-2xl font-bold tracking-[0.2em] mb-2 animate-bounce text-center px-4 uppercase">
          Inicializando Matriz de Dados...
        </h2>
        <p className="text-sm tracking-widest opacity-70">
          Sincronizando todas as bases de uma vez
        </p>
      </div>
    );
  }

  if (globalError) {
    const bgLoad = isLightMode
      ? "bg-[#F3F4F6] text-[#C50042]"
      : "bg-[#090B10] text-[#FF0055]";
    return (
      <div
        className={`h-screen w-screen flex flex-col items-center justify-center font-mono p-6 ${bgLoad}`}
      >
        <AlertTriangle
          className={`w-20 h-20 mb-6 ${
            !isLightMode ? "drop-shadow-[0_0_20px_rgba(255,0,85,0.6)]" : ""
          }`}
        />
        <h2 className="text-2xl font-bold tracking-[0.1em] mb-2">
          FALHA DE COMUNICAÇÃO GLOBAL
        </h2>
        <p
          className={`p-4 rounded-lg border text-center ${
            isLightMode
              ? "bg-red-50 border-red-200"
              : "bg-[#FF0055]/10 border-[#FF0055]/30"
          }`}
        >
          {globalError}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`h-screen w-full flex flex-col overflow-hidden transition-colors duration-500 font-sans ${themeBg}`}
    >
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: ${
          isLightMode ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)"
        }; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: ${
          isLightMode ? "#CBD5E1" : "#1A2332"
        }; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: ${
          isLightMode ? "#007489" : "#00E5FF"
        }; }
        .scrollbar-hidden::-webkit-scrollbar { display: none; }
        .scrollbar-hidden { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes float3d { 0%, 100% { text-shadow: 0 0 10px ${
          isLightMode ? "rgba(0,116,137,0.2)" : "rgba(0,229,255,0.5)"
        }; } 50% { text-shadow: 0 0 20px ${
        isLightMode ? "rgba(136,0,204,0.3)" : "rgba(185,0,255,0.8)"
      }; } }
        .animate-neon-title { animation: float3d 4s ease-in-out infinite; }
        @keyframes rocket-move { 0% { transform: translateX(-10%); } 100% { transform: translateX(120%); } }
        .animate-rocket-move { animation: rocket-move 15s linear infinite; }
        @keyframes radar-ping-3d { 0% { transform: scale(0.5); opacity: 1; } 100% { transform: scale(3); opacity: 0; } }
        .animate-radar-ping { animation: radar-ping-3d 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .animate-radar-ping-delayed { animation: radar-ping-3d 2s cubic-bezier(0, 0, 0.2, 1) 1s infinite; }
        @keyframes pulse-custom { 0% { transform: scale(1); box-shadow: 0 0 40px rgba(239,68,68,0.7); } 50% { transform: scale(1.02); box-shadow: 0 0 60px rgba(239,68,68,0.9); } 100% { transform: scale(1); box-shadow: 0 0 40px rgba(239,68,68,0.7); } }
        .animate-pulse-custom { animation: pulse-custom 2s ease-in-out infinite; }
      `}</style>
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={isLightMode ? LIGHT_CYAN : NEON_CYAN}
              stopOpacity={0.9}
            />
            <stop
              offset="100%"
              stopColor={isLightMode ? LIGHT_CYAN : NEON_CYAN}
              stopOpacity={isLightMode ? 0.6 : 0.4}
            />
          </linearGradient>
          <linearGradient id="pinkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={isLightMode ? LIGHT_PINK : NEON_PINK}
              stopOpacity={0.9}
            />
            <stop
              offset="100%"
              stopColor={isLightMode ? LIGHT_PINK : NEON_PINK}
              stopOpacity={isLightMode ? 0.6 : 0.4}
            />
          </linearGradient>
          <linearGradient id="orangeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
              stopOpacity={0.9}
            />
            <stop
              offset="100%"
              stopColor={isLightMode ? LIGHT_ORANGE : NEON_ORANGE}
              stopOpacity={isLightMode ? 0.6 : 0.4}
            />
          </linearGradient>
          <filter id="glowDark">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <div
        className={`w-full flex flex-col md:flex-row justify-between items-center px-3 sm:px-4 md:px-6 py-2 md:py-3 border-b shrink-0 z-50 transition-colors duration-300 gap-3 md:gap-4 ${
          isLightMode
            ? "bg-white border-gray-200 shadow-sm"
            : "bg-[#0D1117] border-[#1A2332] shadow-[0_5px_15px_rgba(0,0,0,0.5)]"
        }`}
      >
        <div className="flex items-center overflow-x-auto scrollbar-hidden w-full md:max-w-[65%]">
          <div
            className={`flex p-1.5 rounded-xl border gap-2 shadow-inner w-max ${
              isLightMode
                ? "bg-gray-100 border-gray-200"
                : "bg-[#0A0D14] border-[#1A2332]"
            }`}
          >
            {TABS_CONFIG.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 md:px-4 py-2 rounded-lg text-xs font-black uppercase transition-all duration-300 flex items-center gap-2 whitespace-nowrap ${
                    isActive
                      ? isLightMode
                        ? "text-white"
                        : "text-[#0A0D14]"
                      : isLightMode
                      ? "text-gray-500 hover:bg-gray-200"
                      : "text-[#8B949E] hover:bg-[#121620] hover:text-white"
                  }`}
                  style={
                    isActive
                      ? {
                          backgroundColor: isLightMode
                            ? tab.lightHex
                            : tab.colorHex,
                          boxShadow: isLightMode
                            ? `0 4px 0 ${tab.lightHex}90`
                            : `0 4px 0 rgba(255,255,255,0.2), 0 0 15px ${tab.colorHex}`,
                          transform: "translateY(-2px)",
                        }
                      : {}
                  }
                >
                  <tab.icon size={16} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-center md:justify-end gap-4 shrink-0 ml-auto">
          <div className="hidden xl:block w-[2px] h-12 bg-gradient-to-b from-transparent via-lime-500 to-transparent shadow-[0_0_12px_rgba(132,204,22,0.8)] opacity-80 mx-2"></div>

          <div
            className={`p-2 rounded-lg border shadow-sm ${
              isLightMode
                ? "bg-[#007489]/10 border-[#007489]/30"
                : "bg-[#00E5FF]/10 border-[#00E5FF]/30 shadow-[0_0_15px_rgba(0,229,255,0.2)]"
            }`}
          >
            <LayoutDashboard
              className={isLightMode ? "text-[#007489]" : "text-[#00E5FF]"}
              size={20}
            />
          </div>
          <h1
            className={`text-base md:text-xl font-black uppercase tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-r animate-neon-title ${
              isLightMode
                ? "from-[#007489] to-[#8800CC]"
                : "from-[#00E5FF] to-[#B900FF]"
            }`}
          >
            PAINEL VEN LOT
          </h1>
        </div>
      </div>

      <div className="flex-1 w-full relative overflow-hidden flex flex-col">
        {activeTab === "entrada" && (
          <PainelEntrada
            data={globalData.entrada}
            isLightMode={isLightMode}
            setIsLightMode={setIsLightMode}
            onRefresh={fetchAllData}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}
        {activeTab === "saida" && (
          <PainelSaida
            data={globalData.saida}
            isLightMode={isLightMode}
            setIsLightMode={setIsLightMode}
            onRefresh={fetchAllData}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}
        {activeTab === "comparativo" && (
          <PainelComparativo
            data={globalData.comparativo}
            isLightMode={isLightMode}
            setIsLightMode={setIsLightMode}
            onRefresh={fetchAllData}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}
        {activeTab === "mapeamento" && (
          <PainelMapeamento
            data={globalData.mapeamento}
            isLightMode={isLightMode}
            setIsLightMode={setIsLightMode}
            onRefresh={fetchAllData}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}
        {activeTab === "fluxo" && (
          <PainelFluxo
            data={globalData.fluxo}
            procTotals={globalData.fluxoProcTotals}
            isLightMode={isLightMode}
            setIsLightMode={setIsLightMode}
            onRefresh={fetchAllData}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}
        {activeTab === "estoque" && (
          <PainelEstoque
            data={globalData.estoque}
            isLightMode={isLightMode}
            setIsLightMode={setIsLightMode}
            onRefresh={fetchAllData}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
          />
        )}
      </div>
    </div>
  );
}
