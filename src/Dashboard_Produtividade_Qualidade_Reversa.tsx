import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  AlertTriangle,
  Clock,
  Cpu,
  Moon,
  RefreshCcw,
  Sun,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";

// --- ÍCONES NATIVOS (À PROVA DE FALHAS) ---
const IconPieChart = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
    <path d="M22 12A10 10 0 0 0 12 2v10z" />
  </svg>
);

const IconBarChart = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 20V10" />
    <path d="M12 20V4" />
    <path d="M6 20v-4" />
  </svg>
);

const IconMaximize = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

const IconArrowUp = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </svg>
);

const IconArrowDown = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <polyline points="19 12 12 19 5 12" />
  </svg>
);

const IconShieldCheck = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconActivity = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const IconTable = ({ size = 24, className = "", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <line x1="3" x2="21" y1="9" y2="9" />
    <line x1="3" x2="21" y1="15" y2="15" />
    <line x1="9" x2="9" y1="9" y2="21" />
    <line x1="15" x2="15" y1="9" y2="21" />
  </svg>
);

// --- 1. CONFIGURAÇÕES GLOBAIS ---
const tableHours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

const CSV_URL_PRIMARY =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTedQXNt9wt6eAmqppfxsotNgqTSftMy6eblOqIEdy79h9jL5SnHPeXdrJ8i1ulU05P57rUB-vQkpx3/pub?gid=614357233&single=true&output=csv";

const CSV_URL_WEEKLY =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTedQXNt9wt6eAmqppfxsotNgqTSftMy6eblOqIEdy79h9jL5SnHPeXdrJ8i1ulU05P57rUB-vQkpx3/pub?gid=1396701324&single=true&output=csv";

const CSV_URL_MENSAL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTedQXNt9wt6eAmqppfxsotNgqTSftMy6eblOqIEdy79h9jL5SnHPeXdrJ8i1ulU05P57rUB-vQkpx3/pub?gid=55476231&single=true&output=csv";

// --- PALETA DE CORES PARA TRATATIVAS (Neon dinâmico) ---
const TRATATIVA_COLORS = [
  "#06b6d4", // Cyan
  "#8b5cf6", // Purple
  "#f43f5e", // Rose
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#3b82f6", // Blue
  "#ec4899", // Pink
  "#84cc16", // Lime
  "#f97316", // Orange
  "#6366f1", // Indigo
];

// --- 2. UTILITÁRIOS E PARSERS ---

function parseNumberBRL(val) {
  if (val === undefined || val === null || val === "") return 0;
  if (typeof val === "number") return val;
  let str = val
    .toString()
    .trim()
    .toLowerCase()
    .replace("h", "")
    .replace(/\s/g, "");
  if (str.includes(".") && str.includes(",")) {
    str = str.replace(/\./g, "").replace(",", ".");
  } else if (str.includes(",")) {
    str = str.replace(",", ".");
  } else if (str.includes(".")) {
    const parts = str.split(".");
    if (parts.length > 1 && parts[parts.length - 1].length === 3)
      str = str.replace(/\./g, "");
  }
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

function parseNumber(val) {
  return parseNumberBRL(val);
}

function parseLine(line, separator) {
  const result = [];
  let cell = "";
  let inQuotes = false;
  if (!line) return result;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') inQuotes = !inQuotes;
    else if (char === separator && !inQuotes) {
      result.push(cell.trim().replace(/^"|"$|'/g, ""));
      cell = "";
    } else cell += char;
  }
  result.push(cell.trim().replace(/^"|"$|'/g, ""));
  return result;
}

function getMonthNumber(monthName) {
  if (!monthName) return -1;
  if (!isNaN(parseInt(monthName))) return parseInt(monthName);
  const normalized = monthName
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const map = {
    janeiro: 1,
    jan: 1,
    fevereiro: 2,
    fev: 2,
    marco: 3,
    mar: 3,
    abril: 4,
    abr: 4,
    maio: 5,
    mai: 5,
    junho: 6,
    jun: 6,
    julho: 7,
    jul: 7,
    agosto: 8,
    ago: 8,
    setembro: 9,
    set: 9,
    outubro: 10,
    out: 10,
    novembro: 11,
    nov: 11,
    dezembro: 12,
    dez: 12,
  };
  return map[normalized] || -1;
}

function getMonthName(monthValue) {
  if (!monthValue) return "";
  const num = parseInt(monthValue);
  if (isNaN(num))
    return (
      monthValue.charAt(0).toUpperCase() + monthValue.slice(1).toLowerCase()
    );
  const map = {
    1: "Janeiro",
    2: "Fevereiro",
    3: "Março",
    4: "Abril",
    5: "Maio",
    6: "Junho",
    7: "Julho",
    8: "Agosto",
    9: "Setembro",
    10: "Outubro",
    11: "Novembro",
    12: "Dezembro",
  };
  return map[num] || monthValue;
}

// -- Parser Diário --
function parseQualidadeCSV(text) {
  const cleanText = text.replace(/^\uFEFF/, "").trim();
  const lines = cleanText
    .split(/\r\n|\n|\r/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2)
    return { rawRows: [], debug: { error: `Sem linhas suficientes` } };
  const sample = lines.slice(0, 10).join("\n");
  const separator =
    (sample.match(/;/g) || []).length > (sample.match(/,/g) || []).length
      ? ";"
      : ",";

  let headerIndex = -1,
    colMap = {
      name: -1,
      date: -1,
      hour: -1,
      prod: -1,
      meta: -1,
      dia: -1,
      mes_t: -1,
      ano: -1,
      status: -1,
    };
  for (let i = 0; i < Math.min(lines.length, 25); i++) {
    const rawCols = parseLine(lines[i], separator);
    const cols = rawCols.map((c) =>
      c
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
    );
    const nameIdx = cols.findIndex(
      (c) => c === "colaborador" || c.includes("colaborador") || c === "nome"
    );
    if (nameIdx !== -1) {
      headerIndex = i;
      colMap.name = nameIdx;
      colMap.date = cols.findIndex((c) => c === "date" || c === "data");
      colMap.dia = cols.findIndex((c) => c === "dia");
      colMap.mes_t = cols.findIndex(
        (c) => c === "mes_t" || c === "mes" || c === "mês"
      );
      colMap.ano = cols.findIndex((c) => c === "ano" || c === "year");

      let hIdx = cols.findIndex(
        (c) => c === "hora" || c === "horario" || c === "horário"
      );
      if (hIdx === -1)
        hIdx = cols.findIndex(
          (c) =>
            c.includes("hora") &&
            !c.includes("hora_p") &&
            !c.includes("hora_q") &&
            !c.includes("média")
        );
      colMap.hour = hIdx;

      let metaIdx = cols.findIndex(
        (c) =>
          c === "média_hora" ||
          c === "media_hora" ||
          c === "média" ||
          c === "media"
      );
      if (metaIdx === -1)
        metaIdx = cols.findIndex(
          (c) =>
            (c.includes("media") || c.includes("média")) && !c.includes("dia")
        );
      if (metaIdx === -1)
        metaIdx = cols.findIndex((c) => c === "meta" || c === "meta_hora");
      if (metaIdx === -1) metaIdx = cols.findIndex((c) => c.includes("meta"));
      colMap.meta = metaIdx;

      let prodIdx = cols.findIndex(
        (c) =>
          c === "qtd" || c === "quantidade" || c === "prod" || c === "produção"
      );
      if (prodIdx === -1) prodIdx = cols.findIndex((c) => c.includes("qtd"));
      colMap.prod = prodIdx;

      colMap.status = cols.findIndex(
        (c) => c === "status" || c === "situação" || c === "situacao"
      );
      colMap.hora_quebrada = cols.findIndex(
        (c) =>
          c === "hora_quebrada" || c === "h_quebrada" || c === "horas_quebradas"
      );
      break;
    }
  }

  const rows = [];
  const startIdx = headerIndex !== -1 ? headerIndex + 1 : 1;
  for (let i = startIdx; i < lines.length; i++) {
    const rawCols = parseLine(lines[i], separator);
    const getCol = (idx) => rawCols[idx] || "";
    const nome = getCol(colMap.name).trim().toUpperCase();
    if (nome.length < 2 || nome === "COLABORADOR" || nome.includes("DATA"))
      continue;

    let ano = 0,
      mes_n = 0,
      dia = 0;

    if (colMap.date !== -1) {
      let dateRaw = getCol(colMap.date).trim().split(" ")[0];
      if (dateRaw.includes("/")) {
        const parts = dateRaw.split("/");
        if (parts.length >= 3) {
          dia = parseInt(parts[0], 10);
          mes_n = parseInt(parts[1], 10);
          ano = parseInt(parts[2], 10);
        }
      } else if (dateRaw.includes("-")) {
        const parts = dateRaw.split("-");
        if (parts.length >= 3) {
          if (parts[0].length === 4) {
            ano = parseInt(parts[0], 10);
            mes_n = parseInt(parts[1], 10);
            dia = parseInt(parts[2], 10);
          } else {
            dia = parseInt(parts[0], 10);
            mes_n = parseInt(parts[1], 10);
            ano = parseInt(parts[2], 10);
          }
        }
      }
    }

    if (!ano || isNaN(ano)) ano = parseInt(getCol(colMap.ano), 10);
    if (!dia || isNaN(dia)) dia = parseInt(getCol(colMap.dia), 10);
    if (!mes_n || isNaN(mes_n))
      mes_n = getMonthNumber(getCol(colMap.mes_t).trim());

    if (isNaN(ano) || ano < 2000) ano = new Date().getFullYear();
    if (isNaN(dia) || dia < 1 || dia > 31) dia = 1;
    if (isNaN(mes_n) || mes_n < 1 || mes_n > 12) mes_n = 1;

    const hrStr = getCol(colMap.hour);
    const hrMatch = hrStr ? hrStr.match(/\d+/) : null;
    let hr = hrMatch ? parseInt(hrMatch[0], 10) : 12;

    rows.push({
      nome,
      hr,
      prodValue: parseNumber(getCol(colMap.prod)),
      metaValue: parseNumber(getCol(colMap.meta)),
      ano,
      mes_n,
      mes_t: mes_n,
      dia,
      statusSheet: colMap.status !== -1 ? getCol(colMap.status).trim() : "",
      hora_quebrada:
        colMap.hora_quebrada !== -1
          ? parseNumber(getCol(colMap.hora_quebrada))
          : 0,
    });
  }
  return { rawRows: rows, debug: { ...colMap, foundLines: rows.length } };
}

// -- Parser Semanal --
function parseWeeklyCSV(text) {
  const lines = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r\n|\n|\r/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const separator =
    (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length
      ? ";"
      : ",";
  const headers = parseLine(lines[0], separator).map((h) =>
    h
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
  );

  return lines
    .slice(1)
    .map((line) => {
      const values = parseLine(line, separator);
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = values[i] || "";
      });
      const getVal = (...keys) => {
        const found = Object.keys(obj).find((header) =>
          keys.some((k) => header.includes(k))
        );
        return found ? obj[found] : "0";
      };

      const semana = getVal("semana", "escopo");
      if (!semana || semana === "0") return null;

      let mes = getVal("mes", "mês", "month") || "GERAL";
      if (mes === "0") mes = "GERAL";

      return {
        ano: parseInt(getVal("ano", "year")) || new Date().getFullYear(),
        mes: getMonthNumber(mes),
        semana,
        capacidade: parseNumber(getVal("capacidade", "cap")),
        hora_quebrada: parseNumber(getVal("hora_quebrada", "h_quebrada")),
        hora_dinamica: parseNumber(getVal("hora", "hr", "horas")),
        producao: parseNumber(getVal("producao", "prod", "qtd", "realizado")),
      };
    })
    .filter(Boolean);
}

// -- Parser Mensal --
function parseMensalCSV(text) {
  const lines = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r\n|\n|\r/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const sample = lines.slice(0, 5).join("\n");
  const separator =
    (sample.match(/;/g) || []).length > (sample.match(/,/g) || []).length
      ? ";"
      : ",";
  const headers = parseLine(lines[0], separator);

  return lines
    .slice(1)
    .map((line) => {
      const values = parseLine(line, separator);
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = values[i] || "";
      });

      const getCol = (target) => {
        const found = Object.keys(obj).find(
          (h) => h.toLowerCase().trim() === target.toLowerCase()
        );
        return found ? obj[found] : "";
      };

      const colaborador = (
        getCol("colaborador") ||
        getCol("nome") ||
        ""
      ).toUpperCase();
      if (!colaborador || colaborador.length < 2) return null;

      const dataRaw = getCol("date") || getCol("data") || getCol("dia");
      let dia = parseInt(dataRaw);
      let mes = getMonthNumber(
        getCol("mes") || getCol("mês_t") || getCol("mes_t") || getCol("mês_n")
      );
      let ano = parseInt(getCol("ano"));

      if (dataRaw && dataRaw.includes("/")) {
        const parts = dataRaw.split("/");
        if (parts.length >= 3) {
          dia = parseInt(parts[0]);
          if (!mes || mes === -1) mes = parseInt(parts[1]);
          if (!ano || isNaN(ano)) ano = parseInt(parts[2]);
        }
      }

      let tratativaRaw =
        getCol("tratativa") || getCol("motivo") || getCol("tipo");

      return {
        colaborador,
        status: (getCol("status") || getCol("situacao")).toUpperCase(),
        tempoCasa: getCol("periodo") || getCol("tempo"),
        hora_quebrada: parseNumber(
          getCol("hora_quebrada") ||
            getCol("h_quebrada") ||
            getCol("horas_quebradas")
        ),
        hora_dinamica: parseNumber(getCol("horas") || getCol("hora")),
        producao: parseNumber(getCol("qtd")),
        semana: getCol("semana_n"),
        tratativa: tratativaRaw ? tratativaRaw.toUpperCase().trim() : "N/A",
        dia: isNaN(dia) ? 1 : dia,
        mes: !mes || mes === -1 ? new Date().getMonth() + 1 : mes,
        ano: !ano || isNaN(ano) ? new Date().getFullYear() : ano,
      };
    })
    .filter(Boolean);
}

// -- Parser Análise (Usa a mesma lógica que o diário principal mas extrai campos completos) --
function parseAnaliseCSV(text) {
  const lines = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r\n|\n|\r/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const separator =
    (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length
      ? ";"
      : ",";
  const headers = parseLine(lines[0], separator);

  return lines
    .slice(1)
    .map((line) => {
      const values = parseLine(line, separator);
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = values[i] || "";
      });

      const getCol = (target) => {
        const found = Object.keys(obj).find(
          (h) => h.toLowerCase().trim() === target.toLowerCase()
        );
        return found ? obj[found] : "";
      };

      const colaborador = (
        getCol("colaborador") ||
        getCol("nome") ||
        ""
      ).toUpperCase();
      if (!colaborador || colaborador.length < 2) return null;

      const dataRaw = getCol("date") || getCol("data") || getCol("dia");
      let dia = parseInt(dataRaw);
      let mes = getMonthNumber(
        getCol("mês_t") || getCol("mês_t") || getCol("mes_n") || getCol("mes")
      );
      let ano = parseInt(getCol("ano") || getCol("year"));

      if (dataRaw && dataRaw.includes("/")) {
        const parts = dataRaw.split("/");
        if (parts.length >= 3) {
          dia = parseInt(parts[0]);
          if (!mes || mes === -1) mes = parseInt(parts[1]);
          if (!ano || isNaN(ano)) ano = parseInt(parts[2]);
        }
      }

      let tratativaRaw =
        getCol("tratativa") || getCol("motivo") || getCol("tipo");

      let horaRaw = getCol("hora") || getCol("hora_p") || getCol("hora_q");
      let hrMatch = horaRaw ? horaRaw.toString().match(/\d+/) : null;
      let hr = hrMatch ? parseInt(hrMatch[0], 10) : null;

      return {
        colaborador,
        status: (getCol("status") || getCol("situacao")).toUpperCase(),
        producao: parseNumber(
          getCol("qtd") ||
            getCol("producao") ||
            getCol("prod") ||
            getCol("quantidade")
        ),
        semanaAno: getCol("semana_n") || getCol("semana"),
        semanaMes: getCol("semana_t"),
        tratativa: tratativaRaw ? tratativaRaw.toUpperCase().trim() : "N/A",
        hora: hr,
        dia: isNaN(dia) ? 1 : dia,
        mes: !mes || mes === -1 ? new Date().getMonth() + 1 : mes,
        ano: !ano || isNaN(ano) ? new Date().getFullYear() : ano,
      };
    })
    .filter(Boolean);
}

// --- 3. COMPONENTES DE INTERFACE ---

function GlassCard({ children, className = "", isDark, accentColor = "blue" }) {
  const borderClassesDark = {
    blue: "border-l-blue-500 border-white/5",
    emerald: "border-l-emerald-500 border-white/5",
    red: "border-l-red-500 border-white/5",
    cyan: "border-l-cyan-400 border-white/5",
    purple: "border-l-purple-500 border-white/5",
    amber: "border-l-amber-500 border-white/5",
    pink: "border-l-pink-500 border-white/5",
  };
  const borderClassesLight = {
    blue: "border-l-blue-500 border-stone-200",
    emerald: "border-l-emerald-500 border-stone-200",
    red: "border-l-red-500 border-stone-200",
    cyan: "border-l-cyan-400 border-stone-200",
    purple: "border-l-purple-500 border-stone-200",
    amber: "border-l-amber-500 border-stone-200",
    pink: "border-l-pink-500 border-stone-200",
  };

  const bg = isDark
    ? "bg-[#1c1917]/90 backdrop-blur-xl"
    : "bg-white/95 backdrop-blur-md shadow-xl";
  const borderClass = isDark
    ? borderClassesDark[accentColor] || borderClassesDark.blue
    : borderClassesLight[accentColor] || borderClassesLight.blue;

  return (
    <div
      className={`rounded-[2rem] border ${bg} ${className} transition-all duration-300 overflow-hidden`}
    >
      {children}
    </div>
  );
}

function StatusBadge({ label, isDark }) {
  const upperLabel = String(label || "-").toUpperCase();
  const isVeterano = upperLabel.includes("VETERANO");
  const style = isVeterano
    ? isDark
      ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/30"
      : "bg-indigo-100 text-indigo-700"
    : isDark
    ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
    : "bg-cyan-100 text-cyan-700";
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${style}`}
    >
      {upperLabel}
    </span>
  );
}

function StatusBadgeMensal({ status, isDark }) {
  const s = String(status || "-").toUpperCase();
  let colors = isDark
    ? "bg-stone-500/20 text-stone-400 border-stone-500/30"
    : "bg-stone-100 text-stone-600 border-stone-200";
  if (s.includes("NOVATO"))
    colors = isDark
      ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30"
      : "bg-cyan-100 text-cyan-700 border-cyan-300";
  else if (s.includes("VETERANO"))
    colors = isDark
      ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
      : "bg-indigo-100 text-indigo-700 border-indigo-300";
  else if (s.includes("APOIO"))
    colors = isDark
      ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
      : "bg-amber-100 text-amber-700 border-amber-300";

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${colors}`}
    >
      {s}
    </span>
  );
}

function StatusArrow3D({ status, size = 14 }) {
  let color = "text-red-500",
    animClass = "animate-pulse",
    transformClass = "rotate-180";
  if (status === "dentro") {
    color = "text-emerald-400";
    animClass = "animate-bounce";
    transformClass = "";
  } else if (status === "atencao") {
    color = "text-yellow-400";
    animClass = "animate-spin";
    transformClass = "";
  }

  return (
    <div
      className={`flex items-center justify-center transition-all duration-700 ${animClass}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className={`${color} drop-shadow-[0_0_8px_currentColor] transform ${transformClass}`}
      >
        <path d="M12 2L3 11H8V22H16V11H21L12 2Z" fill="currentColor" />
      </svg>
    </div>
  );
}

function PowerBattery3D({
  percentage,
  label,
  topLabel,
  bottomLabel,
  capValue,
  prodValue,
  isDark,
}) {
  const fillPercent = Math.min(100, Math.max(0, percentage));
  return (
    <div
      className={`flex flex-col items-center justify-between p-3 sm:p-4 rounded-[1.5rem] ${
        isDark ? "bg-[#111113] border-white/5" : "bg-white border-stone-200"
      } border shadow-xl min-w-[120px] max-w-[140px] flex-shrink-0 group hover:scale-105 transition-transform duration-300`}
    >
      <div className="text-center mb-2">
        <p className="text-[9px] font-black uppercase text-stone-500 tracking-widest mb-1">
          {label}
        </p>
        <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest leading-tight">
          {topLabel}
          <br />
          <span className="text-[14px]">
            {Number(capValue).toLocaleString("pt-BR")}
          </span>
        </p>
      </div>
      <div className="relative w-12 h-28 my-1 flex flex-col items-center">
        <div className="w-4 h-2 bg-stone-700 rounded-t-sm" />
        <div className="w-full flex-1 bg-stone-900 rounded-[1.2rem] border-[3px] border-stone-800 overflow-hidden relative shadow-[inset_0_0_15px_rgba(0,0,0,0.9)]">
          <div
            className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-cyan-600 to-cyan-400 transition-all duration-1000 ease-in-out"
            style={{ height: `${fillPercent}%` }}
          >
            <div className="absolute left-0 w-full h-[4px] bg-white blur-[1px] battery-scan shadow-[0_0_15px_rgba(255,255,255,1)]" />
            <div className="absolute top-0 left-0 w-full h-[4px] bg-white shadow-[0_0_12px_3px_rgba(255,255,255,0.9)]" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center z-10 mix-blend-screen pointer-events-none">
            <span className="text-white text-[12px] font-black opacity-90 drop-shadow-md">
              {Math.round(fillPercent)}%
            </span>
          </div>
        </div>
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[140%] bg-cyan-500/20 blur-[15px] transition-all duration-1000 pointer-events-none"
          style={{ height: `${fillPercent}%` }}
        />
      </div>
      <div className="text-center mt-2 z-10">
        <p className="text-[10px] font-black uppercase text-cyan-400 tracking-widest leading-tight">
          {bottomLabel}
          <br />
          <span className="text-[14px]">
            {Number(prodValue).toLocaleString("pt-BR")}
          </span>
        </p>
      </div>
    </div>
  );
}

function HourlyCellGroup({ data }) {
  if (!data || data.status === "vazio") {
    return (
      <div className="flex items-center justify-center gap-1 opacity-10 py-0.5">
        <span className="w-5 text-center text-[10px]">-</span>
        <span className="w-5 text-center text-[10px]">-</span>
        <span className="w-4 text-center text-[8px] uppercase">-</span>
      </div>
    );
  }
  const displayProd = Number.isInteger(data.prod)
    ? data.prod
    : data.prod.toFixed(1);
  const displayMeta = Number.isInteger(data.meta)
    ? data.meta
    : data.meta.toFixed(1);
  let prodColor = "bg-emerald-800 text-emerald-50 border-emerald-700/50",
    metaColor = "bg-emerald-500 text-emerald-50 border-emerald-400/50";
  if (data.status === "atencao") {
    prodColor = "bg-yellow-700 text-yellow-50 border-yellow-600/50";
    metaColor = "bg-yellow-500 text-yellow-50 border-yellow-400/50";
  } else if (data.status === "fora") {
    prodColor = "bg-red-800 text-red-50 border-red-700/50";
    metaColor = "bg-red-500 text-red-50 border-red-400/50";
  }

  return (
    <div className="flex items-center justify-center gap-1 py-0.5 px-0.5 group-hover:scale-105 transition-transform">
      <div
        className={`min-w-[20px] px-1 py-[1px] rounded text-center font-black text-[10px] shadow-sm border ${prodColor}`}
      >
        {displayProd}
      </div>
      <div
        className={`min-w-[20px] px-1 py-[1px] rounded text-center font-bold text-[10px] shadow-sm border ${metaColor}`}
      >
        {displayMeta}
      </div>
      <div className="w-4 flex justify-center">
        <StatusArrow3D status={data.status} size={14} />
      </div>
    </div>
  );
}

function KPICard({ title, value, subtitle, icon: Icon, accentColor, isDark }) {
  const accentColors = {
    emerald: "border-l-emerald-500 text-emerald-400 bg-emerald-500/10",
    fuchsia: "border-l-fuchsia-500 text-fuchsia-400 bg-fuchsia-500/10",
    lime: "border-l-lime-400 text-lime-400 bg-lime-400/10",
    red: "border-l-red-500 text-red-500 bg-red-500/10",
    rose: "border-l-rose-500 text-rose-500 bg-rose-500/10",
    purple: "border-l-purple-500 text-purple-400 bg-purple-500/10",
    cyan: "border-l-cyan-400 text-cyan-400 bg-cyan-400/10",
    blue: "border-l-blue-500 text-blue-400 bg-blue-500/10",
    pink: "border-l-pink-500 text-pink-400 bg-pink-500/10",
  };
  const selectedTheme = accentColors[accentColor] || accentColors.emerald;
  const [borderColor, iconTextColor, iconBgColor] = selectedTheme.split(" ");
  const cardBg = isDark
    ? "bg-[#161616] border-[#2a2a2a]"
    : "bg-white border-stone-200";
  const formattedValue =
    typeof value === "number" && value > 1000
      ? value.toLocaleString("pt-BR")
      : value;

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-between p-3 px-4 rounded-2xl border ${cardBg} ${borderColor} border-l-[4px] shadow-lg min-w-[140px] flex-1 transition-colors duration-300`}
    >
      <div className="flex flex-col justify-center min-w-0">
        <p
          className={`text-[9px] font-black uppercase tracking-widest mb-0.5 truncate ${
            isDark ? "text-[#888]" : "text-stone-500"
          }`}
        >
          {title}
        </p>
        <div className="flex items-baseline gap-2">
          <h3
            className={`text-xl font-black ${
              isDark ? "text-white" : "text-stone-900"
            } truncate leading-none`}
          >
            {formattedValue}
          </h3>
          {subtitle && (
            <span
              className={`text-[10px] font-bold leading-none mb-0.5 uppercase ${iconTextColor} opacity-80`}
            >
              {subtitle}
            </span>
          )}
        </div>
      </div>
      <div
        className={`p-2 rounded-full ${iconBgColor} ${iconTextColor} flex-shrink-0`}
      >
        <Icon size={16} />
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  className = "",
  isDark,
  accentColor = "cyan",
}) {
  const colorClass = isDark
    ? `border-${accentColor}-900/50 hover:border-${accentColor}-700 focus:border-${accentColor}-500 text-${accentColor}-400`
    : `border-${accentColor}-200 hover:border-${accentColor}-400 focus:border-${accentColor}-500 text-${accentColor}-700`;

  // Garante que a opção atual seja exibida no Dropdown, mesmo se ainda não constar nos dados base!
  const displayOptions = [...options];
  if (
    value &&
    value !== "TODOS" &&
    value !== "TODAS" &&
    !options.some((o) => String(o.value) === String(value))
  ) {
    let displayLabel = String(value);
    if (label === "MÊS") {
      const map = {
        1: "JANEIRO",
        2: "FEVEREIRO",
        3: "MARÇO",
        4: "ABRIL",
        5: "MAIO",
        6: "JUNHO",
        7: "JULHO",
        8: "AGOSTO",
        9: "SETEMBRO",
        10: "OUTUBRO",
        11: "NOVEMBRO",
        12: "DEZEMBRO",
      };
      displayLabel = map[Number(value)] || displayLabel;
    }
    displayOptions.push({ label: displayLabel, value: value });
    if (label === "ANO" || label === "MÊS" || label === "DIA") {
      displayOptions.sort((a, b) => Number(b.value) - Number(a.value));
    }
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label
        className={`text-[8px] font-black uppercase tracking-widest ml-1 ${
          isDark ? "text-stone-400" : "text-stone-600"
        }`}
      >
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none border-2 text-[10px] font-black px-3 py-1.5 rounded-lg outline-none cursor-pointer transition-colors uppercase ${
            isDark
              ? "bg-[#1a1a1c] text-stone-200"
              : "bg-stone-50 text-stone-800"
          } ${colorClass}`}
        >
          {displayOptions.length === 0 && <option value="">-</option>}
          {displayOptions.map((opt, i) => (
            <option key={i} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
          <svg width="8" height="5" viewBox="0 0 10 6" fill="none">
            <path
              d="M1 1L5 5L9 1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

// --- GRÁFICOS CUSTOMIZADOS ---

function DonutChart3D({ data, isDark, colorPalette }) {
  const defaultColors = {
    NOVATO: "#06b6d4",
    VETERANO: "#8b5cf6",
    APOIO: "#f59e0b",
    OUTRO: "#6b7280",
  };
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  if (total === 0)
    return (
      <div className="flex-1 flex items-center justify-center text-stone-500 text-xs">
        Sem Dados
      </div>
    );

  let cumulative = 0;
  const slices = Object.entries(data)
    .map(([key, val]) => {
      const percent = (val / total) * 100;
      const startPercent = cumulative;
      const offset = 100 - cumulative + 25;
      cumulative += percent;
      const c = colorPalette
        ? colorPalette[key] || "#6b7280"
        : defaultColors[key] || defaultColors.OUTRO;
      return { key, percent, startPercent, offset, color: c, val };
    })
    .filter((s) => s.percent > 0);

  // Algoritmo de Prevenção de Colisão (Espaçamento Automático das Legendas)
  let leftLabels = [];
  let rightLabels = [];

  slices.forEach((slice) => {
    const angle = -90 + (slice.startPercent + slice.percent / 2) * 3.6;
    const rad = (angle * Math.PI) / 180;
    const isRight = Math.cos(rad) >= 0;

    const x1 = 21 + Math.cos(rad) * 16.5;
    const y1 = 21 + Math.sin(rad) * 16.5;
    const x2 = 21 + Math.cos(rad) * 28;
    const targetY = 21 + Math.sin(rad) * 28;

    const labelObj = {
      ...slice,
      rad,
      isRight,
      x1,
      y1,
      x2,
      targetY,
      actualY: targetY,
    };
    if (isRight) rightLabels.push(labelObj);
    else leftLabels.push(labelObj);
  });

  rightLabels.sort((a, b) => a.targetY - b.targetY);
  leftLabels.sort((a, b) => a.targetY - b.targetY);

  const MIN_DIST = 6;
  for (let i = 1; i < rightLabels.length; i++) {
    if (rightLabels[i].actualY - rightLabels[i - 1].actualY < MIN_DIST) {
      rightLabels[i].actualY = rightLabels[i - 1].actualY + MIN_DIST;
    }
  }
  for (let i = 1; i < leftLabels.length; i++) {
    if (leftLabels[i].actualY - leftLabels[i - 1].actualY < MIN_DIST) {
      leftLabels[i].actualY = leftLabels[i - 1].actualY + MIN_DIST;
    }
  }

  const allLabels = [...rightLabels, ...leftLabels];

  return (
    <div className="flex flex-col items-center justify-center h-full w-full relative">
      <div className="relative w-full max-w-[280px] aspect-square flex-shrink-0">
        <svg
          viewBox="-45 -35 132 112"
          className="w-full h-full overflow-visible drop-shadow-[0_0_20px_rgba(0,0,0,0.5)]"
        >
          <circle
            cx="21"
            cy="21.5"
            r="15.915"
            fill="transparent"
            stroke="rgba(0,0,0,0.5)"
            strokeWidth="6"
          />
          <circle
            cx="21"
            cy="21"
            r="15.915"
            fill="transparent"
            stroke={isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}
            strokeWidth="5"
          />
          {allLabels.map((label) => {
            const x3 = label.x2 + (label.isRight ? 6 : -6);
            return (
              <g key={label.key}>
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="transparent"
                  stroke={label.color}
                  strokeWidth="5"
                  strokeDasharray={`${label.percent} ${100 - label.percent}`}
                  strokeDashoffset={label.offset}
                  className="transition-all duration-1000 ease-out cursor-pointer drop-shadow-[0_0_5px_currentColor]"
                />
                {label.percent > 1.5 && (
                  <>
                    <polyline
                      points={`${label.x1},${label.y1} ${label.x2},${label.actualY} ${x3},${label.actualY}`}
                      fill="none"
                      stroke={label.color}
                      strokeWidth="0.5"
                      className="opacity-80"
                    />
                    <text
                      x={x3 + (label.isRight ? 1 : -1)}
                      y={label.actualY + 1.2}
                      fontSize="4.5"
                      fill={label.color}
                      textAnchor={label.isRight ? "start" : "end"}
                      fontWeight="900"
                      className="uppercase tracking-widest drop-shadow-md"
                    >
                      {label.key} {Math.round(label.percent)}%
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none flex-col">
          <span
            className={`text-[10px] font-black uppercase tracking-widest opacity-70 ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            TOTAL
          </span>
          <span
            className={`text-[16px] font-black ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            {total.toLocaleString("pt-BR")}
          </span>
        </div>
      </div>
    </div>
  );
}

function MensalBarChart({ data, isDark, expanded = false }) {
  const maxProd = Math.max(...data.map((d) => d.prod), 1);
  const formatVal = (val) =>
    val >= 1000
      ? (val / 1000).toFixed(1).replace(".0", "") + "k"
      : val.toString();

  return (
    <div className="flex flex-col h-full w-full">
      <div
        className={`flex items-end justify-between flex-1 ${
          expanded ? "gap-1 sm:gap-3 md:gap-4" : "gap-0.5 sm:gap-1"
        } pt-8 pb-2 px-1 sm:px-2 w-full mt-2`}
      >
        {data.map((d) => {
          const height = (d.prod / maxProd) * 100;
          return (
            <div
              key={d.day}
              className="flex flex-col items-center flex-1 group h-full justify-end relative"
            >
              <div
                className={`w-full relative rounded-t-[3px] transition-all duration-300 border-t-[2px] border-r-[1px] ${
                  isDark
                    ? "border-emerald-200 group-hover:border-cyan-200"
                    : "border-emerald-400 group-hover:border-cyan-400"
                }`}
                style={{
                  height: `${height}%`,
                  minHeight: height > 0 ? "4px" : "0",
                  background:
                    "linear-gradient(to top, rgba(16,185,129,0.2) 0%, rgba(52,211,153,0.8) 60%, rgba(110,231,183,1) 100%)",
                  boxShadow: `inset -2px 0 5px rgba(0,0,0,0.2), inset 2px 0 5px rgba(255,255,255,0.4), 0 0 ${
                    expanded ? "20px" : "10px"
                  } rgba(52,211,153,0.8)`,
                }}
              >
                {/* Label Numérica Acima da Barra (Viva e Esmeralda Neon) */}
                <span
                  className={`${
                    expanded
                      ? "text-[10px] sm:text-xs -top-5 sm:-top-7"
                      : "text-[7px] -top-4"
                  } font-black text-[#a7f3d0] absolute w-full left-0 text-center transition-all opacity-100 group-hover:text-white drop-shadow-[0_0_8px_rgba(52,211,153,1)]`}
                >
                  {d.prod > 0
                    ? expanded
                      ? d.prod.toLocaleString("pt-BR")
                      : formatVal(d.prod)
                    : ""}
                </span>

                {!expanded && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 text-[#a7f3d0] text-[9px] font-black px-1.5 py-0.5 rounded z-10 whitespace-nowrap pointer-events-none shadow-[0_0_10px_rgba(52,211,153,0.5)] border border-emerald-500/50 sm:hidden">
                    {d.prod.toLocaleString("pt-BR")}
                  </div>
                )}
              </div>

              <span
                className={`${
                  expanded ? "text-[10px] mt-2 sm:mt-3" : "text-[7px] mt-1.5"
                } font-black transition-opacity opacity-90 group-hover:opacity-100 text-white drop-shadow-md`}
              >
                {d.day}
              </span>
            </div>
          );
        })}
      </div>
      <div
        className={`flex justify-center gap-4 ${
          expanded ? "mt-4 pb-2" : "mt-2 pb-1"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-full bg-[#6ee7b7] shadow-[0_0_12px_#34d399] ${
              expanded ? "w-3 h-3" : "w-2.5 h-2.5"
            }`}
          ></span>
          <span
            className={`${
              expanded ? "text-[12px]" : "text-[10px]"
            } font-black uppercase tracking-widest text-[#6ee7b7] drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]`}
          >
            Produção
          </span>
        </div>
      </div>
    </div>
  );
}

// --- Funções de Validação de Cache (Congelamento) ---
const getLatestDayStats = (data) => {
  if (!data || !data.length) return { score: 0, prod: 0 };
  const maxA = Math.max(...data.map((r) => r.ano));
  const maxM = Math.max(
    ...data.filter((r) => r.ano === maxA).map((r) => r.mes_t || r.mes)
  );
  const maxD = Math.max(
    ...data
      .filter((r) => r.ano === maxA && (r.mes_t || r.mes) === maxM)
      .map((r) => r.dia)
  );
  const score = maxA * 10000 + maxM * 100 + maxD;
  const prod = data
    .filter(
      (r) => r.ano === maxA && (r.mes_t || r.mes) === maxM && r.dia === maxD
    )
    .reduce((sum, r) => sum + (r.prodValue || r.producao || 0), 0);
  return { score, prod };
};

const getLatestWeekStats = (data) => {
  if (!data || !data.length) return { score: 0, prod: 0 };
  const maxA = Math.max(...data.map((r) => r.ano));
  const maxM = Math.max(
    ...data.filter((r) => r.ano === maxA).map((r) => r.mes)
  );
  const score = maxA * 100 + maxM;
  const prod = data
    .filter((r) => r.ano === maxA && r.mes === maxM)
    .reduce((sum, r) => sum + (r.producao || 0), 0);
  return { score, prod };
};

// --- 4. VIEWS ---

function DailyView({ isDark, refreshTrigger, setIsSyncing, onSyncComplete }) {
  const [rawRows, setRawRows] = useState([]);
  const [loading, setLoading] = useState(true);

  // Inicialização forçada com o dia ATUAL
  const today = new Date();
  const [filters, setFilters] = useState({
    ano: today.getFullYear(),
    mes: today.getMonth() + 1,
    dia: today.getDate(),
    colaborador: "TODOS",
  });

  const fetchData = useCallback(async () => {
    setIsSyncing(true);
    try {
      let response = await fetch(`${CSV_URL_PRIMARY}&t=${Date.now()}`, {
        cache: "no-store",
      });
      let text = await response.text();
      let parsed = parseQualidadeCSV(text);

      setRawRows((prev) => {
        if (!parsed.rawRows || parsed.rawRows.length === 0) return prev;
        if (prev.length === 0) return parsed.rawRows;

        const pStats = getLatestDayStats(prev);
        const nStats = getLatestDayStats(parsed.rawRows);

        if (nStats.score < pStats.score) return prev;
        if (nStats.score === pStats.score && nStats.prod < pStats.prod)
          return prev;

        return parsed.rawRows;
      });

      setLoading(false);
    } catch (err) {
      setLoading(false);
    } finally {
      setIsSyncing(false);
      onSyncComplete();
    }
  }, [setIsSyncing, onSyncComplete]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshTrigger]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "ano") {
        const rowsAno = rawRows.filter((r) => r.ano === next.ano);
        if (rowsAno.length > 0) {
          next.mes = Math.max(...rowsAno.map((r) => r.mes_t));
          const rowsMes = rowsAno.filter((r) => r.mes_t === next.mes);
          next.dia = Math.max(...rowsMes.map((r) => r.dia));
        }
      } else if (key === "mes") {
        const rowsMes = rawRows.filter(
          (r) => r.ano === next.ano && r.mes_t === next.mes
        );
        if (rowsMes.length > 0) {
          next.dia = Math.max(...rowsMes.map((r) => r.dia));
        }
      }
      return next;
    });
  };

  const filterOptions = useMemo(() => {
    if (!rawRows.length)
      return { anos: [], meses: [], dias: [], colaboradores: [] };
    const baseM = rawRows.filter((r) => !filters.ano || r.ano === filters.ano);
    const baseD = baseM.filter((r) => !filters.mes || r.mes_t === filters.mes);
    const baseC = baseD.filter((r) => !filters.dia || r.dia === filters.dia);

    return {
      anos: [...new Set(rawRows.map((r) => r.ano))].sort((a, b) => b - a),
      meses: [...new Set(baseM.map((d) => d.mes_t))].sort((a, b) => a - b),
      dias: [...new Set(baseD.map((d) => d.dia))].sort((a, b) => b - a),
      colaboradores: [...new Set(baseC.map((d) => d.nome))].sort(),
    };
  }, [rawRows, filters.ano, filters.mes, filters.dia]);

  const processedData = useMemo(() => {
    if (!rawRows.length || !filters.ano || !filters.mes || !filters.dia)
      return [];

    const isToday =
      filters.ano === today.getFullYear() &&
      filters.mes === today.getMonth() + 1 &&
      filters.dia === today.getDate();

    const filtered = rawRows.filter(
      (r) =>
        r.ano === filters.ano &&
        r.mes_t === filters.mes &&
        r.dia === filters.dia &&
        (filters.colaborador === "TODOS" || r.nome === filters.colaborador)
    );
    const grouped = {};
    filtered.forEach((row) => {
      if (!grouped[row.nome]) {
        grouped[row.nome] = {
          nome: row.nome,
          statusSheet: row.statusSheet,
          hourly: {},
          hasData: false,
          totalProdSafe: 0,
          totalMetaSafe: 0,
          activeHours: 0,
          hora_quebrada: 0,
        };
        tableHours.forEach(
          (h) =>
            (grouped[row.nome].hourly[h] = {
              prod: 0,
              meta: 0,
              status: "vazio",
            })
        );
      }
      if (row.statusSheet && !grouped[row.nome].statusSheet)
        grouped[row.nome].statusSheet = row.statusSheet;

      if (row.hora_quebrada > 0) {
        grouped[row.nome].hora_quebrada = Math.max(
          grouped[row.nome].hora_quebrada,
          row.hora_quebrada
        );
      }

      if (tableHours.includes(row.hr)) {
        grouped[row.nome].hourly[row.hr].prod += row.prodValue;
        grouped[row.nome].hourly[row.hr].meta = Math.max(
          grouped[row.nome].hourly[row.hr].meta,
          row.metaValue
        );
        grouped[row.nome].hourly[row.hr].status = "pendente";
      } else {
        grouped[row.nome].totalProdSafe += row.prodValue;
        grouped[row.nome].totalMetaSafe += row.metaValue;
      }
      grouped[row.nome].hasData = true;
    });

    return Object.values(grouped)
      .filter((i) => i.hasData)
      .map((item) => {
        let totalProd = item.totalProdSafe,
          countedHours = 0;
        tableHours.forEach((h) => {
          const hd = item.hourly[h];
          if (hd.status !== "vazio") {
            hd.status =
              hd.meta - hd.prod <= 0
                ? "dentro"
                : hd.meta - hd.prod <= 1
                ? "atencao"
                : "fora";
            totalProd += hd.prod;
            countedHours += h === 17 ? 0.8 : 1;
          }
        });

        // ESTRITAMENTE DA PLANILHA PARA DIAS PASSADOS
        let activeHours = 0;
        if (isToday) {
          activeHours = countedHours;
        } else {
          activeHours = item.hora_quebrada;
        }

        const targetGlobal = 7 * activeHours;
        return {
          ...item,
          totalProd,
          activeHours,
          media: activeHours > 0 ? totalProd / activeHours : 0,
          falta:
            activeHours > 0 && totalProd < targetGlobal
              ? targetGlobal - totalProd
              : "-",
          statusGeral: item.statusSheet
            ? item.statusSheet.toUpperCase()
            : totalProd >= targetGlobal && targetGlobal > 0
            ? "VETERANO"
            : "APOIO",
        };
      })
      .sort((a, b) => b.totalProd - a.totalProd);
  }, [rawRows, filters]);

  const stats = useMemo(() => {
    if (processedData.length === 0) return null;
    let totalP = 0,
      totalH = 0;
    processedData.forEach((i) => {
      totalP += i.totalProd;
      totalH += i.activeHours;
    });
    const totalMetaEsperada = totalH * 7;
    const totalFalta =
      totalH > 0 && totalP < totalMetaEsperada ? totalMetaEsperada - totalP : 0;
    const bestHour = tableHours
      .map((h) => ({
        h,
        v: processedData.reduce(
          (acc, curr) => acc + (curr.hourly[h]?.prod || 0),
          0
        ),
      }))
      .reduce((max, curr) => (curr.v > max.v ? curr : max), { h: 0, v: 0 });
    return {
      totalProd: Math.round(totalP),
      totalHoras: Number(totalH.toFixed(2)),
      mediaGeral: totalH > 0 ? totalP / totalH : 0,
      totalFalta: Math.round(totalFalta),
      percFalta:
        totalMetaEsperada > 0
          ? ((totalFalta / totalMetaEsperada) * 100).toFixed(1)
          : 0,
      operadores: processedData.length,
      bestHour,
      metaHora: 7,
    };
  }, [processedData]);

  if (loading && rawRows.length === 0)
    return (
      <div
        className={`flex-1 flex flex-col items-center justify-center ${
          isDark ? "text-cyan-500" : "text-blue-600"
        }`}
      >
        <Zap className="w-12 h-12 animate-pulse mb-4" />
        <p className="font-black tracking-[0.3em] uppercase animate-bounce">
          Sincronizando Sistema Diário...
        </p>
      </div>
    );

  return (
    <div className="flex flex-col h-full overflow-hidden animate-in fade-in duration-700 slide-in-from-bottom-4">
      <div className="flex-none mb-3">
        <div
          className={`inline-flex flex-col md:flex-row items-center gap-3 p-2.5 rounded-2xl border ${
            isDark
              ? "bg-[#111113] border-white/10 shadow-lg"
              : "bg-white border-stone-200 shadow-md"
          }`}
        >
          <FilterSelect
            label="ANO"
            value={filters.ano || ""}
            options={filterOptions.anos.map((a) => ({ label: a, value: a }))}
            onChange={(v) => handleFilterChange("ano", Number(v))}
            isDark={isDark}
            className="w-full md:w-32"
          />
          <FilterSelect
            label="MÊS"
            value={filters.mes || ""}
            options={filterOptions.meses.map((m) => ({
              label: getMonthName(m).toUpperCase(),
              value: m,
            }))}
            onChange={(v) => handleFilterChange("mes", Number(v))}
            isDark={isDark}
            className="w-full md:w-40"
          />
          <FilterSelect
            label="DIA"
            value={filters.dia || ""}
            options={filterOptions.dias.map((d) => ({ label: d, value: d }))}
            onChange={(v) => handleFilterChange("dia", Number(v))}
            isDark={isDark}
            className="w-full md:w-32"
          />
          <FilterSelect
            label="COLABORADOR"
            value={filters.colaborador}
            options={[
              { label: "TODOS", value: "TODOS" },
              ...filterOptions.colaboradores.map((c) => ({
                label: c,
                value: c,
              })),
            ]}
            onChange={(v) => handleFilterChange("colaborador", v)}
            isDark={isDark}
            className="w-full md:w-48"
          />
        </div>
      </div>
      {stats && (
        <div className="flex-none flex flex-wrap gap-3 mb-3">
          <KPICard
            title="Produção"
            value={stats.totalProd}
            icon={TrendingUp}
            accentColor="emerald"
            isDark={isDark}
          />
          <KPICard
            title="Total Horas"
            value={stats.totalHoras}
            icon={Clock}
            accentColor="purple"
            isDark={isDark}
          />
          <KPICard
            title="Melhor Hora"
            value={stats.bestHour.v}
            subtitle={`Pico: ${stats.bestHour.h}h`}
            icon={Zap}
            accentColor="fuchsia"
            isDark={isDark}
          />
          <KPICard
            title="Média"
            value={`${Number(stats.mediaGeral).toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} un/h`}
            icon={IconBarChart}
            accentColor="lime"
            isDark={isDark}
          />
          <KPICard
            title="Total Falta"
            value={stats.totalFalta}
            icon={AlertTriangle}
            accentColor="red"
            isDark={isDark}
          />
          <KPICard
            title="% Falta"
            value={`${stats.percFalta}%`}
            icon={TrendingDown}
            accentColor="rose"
            isDark={isDark}
          />
        </div>
      )}
      <GlassCard
        isDark={isDark}
        className="shrink min-h-0 flex flex-col overflow-hidden shadow-2xl relative !border-none"
        accentColor="cyan"
      >
        {processedData.length === 0 ? (
          <div className="flex-1 flex justify-center items-center">
            <Users className="w-10 h-10 opacity-20 mb-3" />
            <p className="ml-2 font-black uppercase text-stone-500 opacity-50 tracking-widest text-[10px]">
              NENHUM DADO ENCONTRADO PARA A DATA
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-auto scrollbar-custom w-full">
            <table className="w-full text-left border-collapse whitespace-nowrap min-w-max">
              <thead className="sticky top-0 z-30 bg-inherit">
                <tr
                  className={`${
                    isDark ? "bg-[#1c1917]" : "bg-stone-100"
                  } border-b ${
                    isDark ? "border-white/10" : "border-stone-200"
                  }`}
                >
                  <th
                    rowSpan={2}
                    className="px-2 py-1.5 text-[10px] font-black uppercase text-indigo-400 sticky left-0 z-[40] bg-inherit border-neon-b"
                  >
                    Colaborador
                  </th>
                  <th
                    rowSpan={2}
                    className="px-2 py-1.5 text-[10px] font-black uppercase text-center border-x border-white/5 text-stone-400 border-neon-b"
                  >
                    STATUS
                  </th>
                  {tableHours.map((hr) => (
                    <th
                      key={hr}
                      colSpan={3}
                      className={`py-1 px-1 text-[10px] font-black uppercase text-center border-r border-white/5 border-neon-b ${
                        hr < 8 || hr > 17 ? "text-fuchsia-400" : "text-cyan-400"
                      }`}
                    >
                      {hr}H
                    </th>
                  ))}
                  <th
                    rowSpan={2}
                    className="px-2 py-1.5 text-[10px] font-black uppercase text-center border-l border-white/5 text-indigo-400 border-neon-b"
                  >
                    Hora
                  </th>
                  <th
                    rowSpan={2}
                    className="px-2 py-1.5 text-[10px] font-black uppercase text-center border-x border-white/5 text-emerald-400 border-neon-b"
                  >
                    Produção
                  </th>
                  <th
                    rowSpan={2}
                    className="px-2 py-1.5 text-[10px] font-black uppercase text-center border-r border-white/5 text-red-400 border-neon-b"
                  >
                    Falta
                  </th>
                  <th
                    rowSpan={2}
                    className="px-2 py-1.5 text-[10px] font-black uppercase text-center border-r border-white/5 text-blue-400 border-neon-b"
                  >
                    Média
                  </th>
                  <th
                    rowSpan={2}
                    className="w-6 px-1 py-1.5 border-neon-b"
                  ></th>
                </tr>
                <tr
                  className={`${
                    isDark ? "bg-[#1c1917]" : "bg-stone-100"
                  } border-b ${
                    isDark ? "border-white/10" : "border-stone-200"
                  }`}
                >
                  {tableHours.map((hr) => (
                    <React.Fragment key={`sub-${hr}`}>
                      <th
                        className={`px-0.5 py-1 text-[8px] font-black uppercase text-center ${
                          hr < 8 || hr > 17
                            ? "text-fuchsia-400"
                            : "text-cyan-400"
                        }`}
                      >
                        Prod
                      </th>
                      <th
                        className={`px-0.5 py-1 text-[8px] font-black uppercase text-center ${
                          hr < 8 || hr > 17
                            ? "text-fuchsia-400"
                            : "text-cyan-400"
                        }`}
                      >
                        Meta
                      </th>
                      <th
                        className={`px-0.5 py-1 text-[8px] font-black uppercase text-center border-r border-white/5 ${
                          hr < 8 || hr > 17
                            ? "text-fuchsia-400"
                            : "text-cyan-400"
                        }`}
                      >
                        Status
                      </th>
                    </React.Fragment>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {processedData.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`group ${
                      isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                    }`}
                  >
                    <td className="px-2 py-1.5 sticky left-0 z-10 bg-inherit shadow-[4px_0_10px_rgba(0,0,0,0.1)]">
                      <p
                        className={`text-[10px] font-black uppercase ${
                          isDark ? "text-indigo-400" : "text-indigo-600"
                        }`}
                      >
                        {row.nome.split(" ")[0]} {row.nome.split(" ").pop()}
                      </p>
                    </td>
                    <td className="px-2 py-1.5 text-center border-x border-white/5">
                      <StatusBadge label={row.statusGeral} isDark={isDark} />
                    </td>
                    {tableHours.map((hr) => (
                      <td
                        key={hr}
                        colSpan={3}
                        className="p-0 border-r border-white/5 group-hover:bg-white/[0.01]"
                      >
                        <HourlyCellGroup data={row.hourly[hr]} />
                      </td>
                    ))}
                    <td className="px-2 py-1.5 text-center font-black text-[13px] border-l border-white/5 text-indigo-400">
                      {row.activeHours % 1 !== 0
                        ? row.activeHours.toFixed(1)
                        : row.activeHours}
                    </td>
                    <td className="px-2 py-1.5 text-center font-black text-[13px] border-x border-white/5 text-emerald-400">
                      {Math.round(row.totalProd)}
                    </td>
                    <td className="px-2 py-1.5 text-center font-black text-[13px] border-r border-white/5 text-red-400">
                      {row.falta !== "-" ? Math.round(row.falta) : "-"}
                    </td>
                    <td className="px-2 py-1.5 text-center font-black text-[13px] border-r border-white/5 text-blue-400">
                      {row.media.toLocaleString("pt-BR", {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}
                    </td>
                    <td className="px-1 py-1.5 text-center border-r border-white/5">
                      <div className="flex justify-center">
                        <StatusArrow3D
                          status={
                            7 - Math.round(row.media) <= 0
                              ? "dentro"
                              : 7 - Math.round(row.media) <= 1
                              ? "atencao"
                              : "fora"
                          }
                          size={26}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

function WeeklyView({ isDark, refreshTrigger, setIsSyncing, onSyncComplete }) {
  const [rawRows, setRawRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const [filters, setFilters] = useState({
    ano: today.getFullYear(),
    mes: today.getMonth() + 1,
  });

  useEffect(() => {
    const fetchWeekly = async () => {
      setIsSyncing(true);
      try {
        const response = await fetch(`${CSV_URL_WEEKLY}&t=${Date.now()}`, {
          cache: "no-store",
        });
        const text = await response.text();
        const parsed = parseWeeklyCSV(text);
        setRawRows((prev) => {
          if (!parsed || parsed.length === 0) return prev;
          if (prev.length === 0) return parsed;

          const pStats = getLatestWeekStats(prev);
          const nStats = getLatestWeekStats(parsed);
          if (nStats.score < pStats.score) return prev;
          if (nStats.score === pStats.score && nStats.prod < pStats.prod)
            return prev;

          return parsed;
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
        setIsSyncing(false);
        onSyncComplete();
      }
    };
    fetchWeekly();
  }, [refreshTrigger, setIsSyncing, onSyncComplete]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "ano") {
        const rowsAno = rawRows.filter((r) => r.ano === next.ano);
        if (rowsAno.length > 0) {
          next.mes = Math.max(...rowsAno.map((r) => r.mes));
        }
      }
      return next;
    });
  };

  const filterOptions = useMemo(
    () => ({
      anos: [...new Set(rawRows.map((r) => r.ano))].sort((a, b) => b - a),
      meses: [
        ...new Set(
          rawRows
            .filter((d) => !filters.ano || d.ano === filters.ano)
            .map((d) => d.mes)
        ),
      ].sort((a, b) => a - b),
    }),
    [rawRows, filters.ano]
  );

  const processedData = useMemo(() => {
    if (!rawRows || !rawRows.length) return null;
    const filtered = rawRows.filter(
      (r) =>
        (!filters.ano || r.ano === filters.ano) &&
        (!filters.mes || r.mes === filters.mes)
    );
    const rows = filtered.map((r) => {
      const horasToUse =
        r.hora_quebrada > 0 ? r.hora_quebrada : r.hora_dinamica;
      return {
        ...r,
        horas: horasToUse,
        falta: Math.max(0, r.capacidade - r.producao),
        percFalta:
          r.capacidade > 0
            ? (Math.max(0, r.capacidade - r.producao) / r.capacidade) * 100
            : 0,
        media: horasToUse > 0 ? r.producao / horasToUse : 0,
      };
    });
    const totalProd = rows.reduce((a, b) => a + b.producao, 0),
      totalCap = rows.reduce((a, b) => a + b.capacidade, 0),
      totalHoras = rows.reduce((a, b) => a + b.horas, 0),
      totalFalta = Math.max(0, totalCap - totalProd);
    return {
      rows,
      totalProd,
      totalCap,
      totalHoras,
      mediaGeral: totalHoras > 0 ? totalProd / totalHoras : 0,
      totalFalta,
      percFaltaTotal: totalCap > 0 ? (totalFalta / totalCap) * 100 : 0,
    };
  }, [rawRows, filters]);

  if (loading && rawRows.length === 0)
    return (
      <div
        className={`flex-1 flex flex-col items-center justify-center ${
          isDark ? "text-purple-500" : "text-purple-600"
        }`}
      >
        <Cpu className="w-12 h-12 animate-pulse mb-4" />
        <p className="font-black tracking-[0.3em] uppercase animate-bounce">
          Sincronizando Sistema Semanal...
        </p>
      </div>
    );

  return (
    <div className="flex flex-col h-full overflow-hidden animate-in fade-in duration-700 slide-in-from-right-4">
      <div className="flex-none mb-3">
        <div
          className={`inline-flex flex-col md:flex-row items-center gap-3 p-2.5 rounded-2xl border ${
            isDark
              ? "bg-[#111113] border-white/10 shadow-lg"
              : "bg-white border-stone-200 shadow-md"
          }`}
        >
          <FilterSelect
            label="ANO"
            value={filters.ano || ""}
            options={filterOptions.anos.map((a) => ({ label: a, value: a }))}
            onChange={(v) => handleFilterChange("ano", Number(v))}
            isDark={isDark}
            accentColor="purple"
            className="w-full md:w-32"
          />
          <FilterSelect
            label="MÊS"
            value={filters.mes || ""}
            options={filterOptions.meses.map((m) => ({
              label: getMonthName(m).toUpperCase(),
              value: m,
            }))}
            onChange={(v) => handleFilterChange("mes", Number(v))}
            isDark={isDark}
            accentColor="purple"
            className="w-full md:w-40"
          />
        </div>
      </div>
      {processedData && (
        <div className="flex-none flex flex-wrap gap-3 mb-3">
          <KPICard
            title="Total Produzido"
            value={processedData.totalProd}
            icon={TrendingUp}
            accentColor="emerald"
            isDark={isDark}
          />
          <KPICard
            title="Capacidade Total"
            value={processedData.totalCap}
            icon={Target}
            accentColor="blue"
            isDark={isDark}
          />
          <KPICard
            title="Total Horas"
            value={Number(processedData.totalHoras.toFixed(2))}
            icon={Clock}
            accentColor="purple"
            isDark={isDark}
          />
          <KPICard
            title="Média"
            value={`${Number(processedData.mediaGeral).toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} un/h`}
            icon={IconBarChart}
            accentColor="lime"
            isDark={isDark}
          />
          <KPICard
            title="Total Falta"
            value={processedData.totalFalta}
            icon={AlertTriangle}
            accentColor="red"
            isDark={isDark}
          />
          <KPICard
            title="% Falta"
            value={`${processedData.percFaltaTotal.toFixed(1)}%`}
            icon={TrendingDown}
            accentColor="rose"
            isDark={isDark}
          />
        </div>
      )}
      <div className="flex-1 min-h-0 flex flex-col xl:flex-row gap-3">
        <GlassCard
          isDark={isDark}
          className="flex-1 w-full xl:w-[55%] min-h-0 flex flex-col overflow-hidden shadow-2xl relative !border-none"
          accentColor="purple"
        >
          {processedData && processedData.rows.length === 0 ? (
            <div className="flex-1 flex justify-center items-center">
              <Users className="w-10 h-10 opacity-20 mb-3" />
              <p className="ml-2 font-black uppercase text-stone-500 opacity-50 tracking-widest text-[10px]">
                NENHUM DADO ENCONTRADO PARA A DATA
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-auto scrollbar-custom w-full">
              <table className="w-full text-left border-collapse whitespace-nowrap min-w-max">
                <thead className="sticky top-0 z-30 bg-inherit shadow-2xl">
                  <tr
                    className={`${
                      isDark ? "bg-[#1c1917]" : "bg-stone-100"
                    } border-b ${
                      isDark ? "border-white/10" : "border-stone-200"
                    }`}
                  >
                    <th className="p-4 sticky left-0 z-[40] text-[11px] font-black uppercase text-center border-r border-white/5 text-purple-400 border-neon-b bg-inherit">
                      ESCOPO SEMANA
                    </th>
                    <th className="px-4 py-3 text-[11px] font-black uppercase text-center border-r border-white/5 text-blue-400 border-neon-b bg-inherit">
                      CAPACIDADE
                    </th>
                    <th className="px-4 py-3 text-[11px] font-black uppercase text-center border-r border-white/5 text-purple-500 border-neon-b bg-inherit">
                      HORAS
                    </th>
                    <th className="px-4 py-3 text-[11px] font-black uppercase text-center border-r border-white/5 text-emerald-400 border-neon-b bg-inherit">
                      PRODUÇÃO
                    </th>
                    <th className="px-4 py-3 text-[11px] font-black uppercase text-center border-r border-white/5 text-red-500 border-neon-b bg-inherit">
                      FALTA
                    </th>
                    <th className="px-4 py-3 text-[11px] font-black uppercase text-center border-r border-white/5 text-red-500 border-neon-b bg-inherit">
                      % FALTA
                    </th>
                    <th className="px-4 py-3 text-[11px] font-black uppercase text-center text-emerald-400 border-neon-b bg-inherit">
                      MÉDIA
                    </th>
                    <th className="w-8 px-2 py-3 border-neon-b bg-inherit"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {processedData?.rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`group ${
                        isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                      }`}
                    >
                      <td className="p-4 font-black text-[12px] sticky left-0 z-10 text-center text-purple-400 bg-inherit border-white/5">
                        {String(row.semana)}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[14px] text-blue-400">
                        {row.capacidade.toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[14px] text-purple-500">
                        {row.horas % 1 !== 0 ? row.horas.toFixed(2) : row.horas}
                      </td>
                      <td className="px-4 py-3 text-center font-black text-[14px] text-emerald-400">
                        {row.producao.toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-center font-black text-[14px] text-red-500">
                        {row.falta.toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-center font-black text-[14px] text-red-500">
                        {row.percFalta.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-center font-black text-[14px] text-emerald-400 border-r border-white/5">
                        {row.media.toLocaleString("pt-BR", {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        })}
                      </td>
                      <td className="px-2 py-3 text-center">
                        <div className="flex justify-center items-center">
                          <StatusArrow3D
                            status={
                              7 - Math.round(row.media) <= 0
                                ? "dentro"
                                : 7 - Math.round(row.media) <= 1
                                ? "atencao"
                                : "fora"
                            }
                            size={24}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
        {processedData && processedData.rows.length > 0 && (
          <div
            className={`flex-none w-full xl:w-[45%] min-h-0 flex flex-col overflow-hidden rounded-[2rem] border ${
              isDark
                ? "bg-[#1c1917]/90 border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                : "bg-white/95 border-cyan-300 shadow-xl"
            } backdrop-blur-xl`}
          >
            <h4
              className={`text-[10px] font-black uppercase flex justify-center py-4 border-b ${
                isDark
                  ? "text-cyan-400 border-white/10"
                  : "text-blue-600 border-stone-200"
              }`}
            >
              CAPACIDADE vs PRODUÇÃO (QTD)
            </h4>
            <div className="flex-1 flex overflow-x-auto items-center justify-center gap-4 px-4 py-4 scrollbar-custom">
              {processedData.rows.map((w, idx) => (
                <PowerBattery3D
                  key={idx}
                  percentage={
                    w.capacidade > 0 ? (w.producao / w.capacidade) * 100 : 0
                  }
                  label={String(w.semana)}
                  topLabel="CAPACIDADE"
                  bottomLabel="PRODUÇÃO"
                  capValue={w.capacidade}
                  prodValue={w.producao}
                  isDark={isDark}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MensalView({ isDark, refreshTrigger, setIsSyncing, onSyncComplete }) {
  const [rawRows, setRawRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const [filters, setFilters] = useState({
    ano: today.getFullYear(),
    mes: today.getMonth() + 1,
    colaborador: "TODOS",
    status: "TODOS",
    semana: "TODAS",
  });
  const [isChartExpanded, setIsChartExpanded] = useState(false);
  const META_HORA = 7;

  useEffect(() => {
    const fetchMensal = async () => {
      setIsSyncing(true);
      try {
        const response = await fetch(`${CSV_URL_MENSAL}&t=${Date.now()}`, {
          cache: "no-store",
        });
        const parsed = parseMensalCSV(await response.text());
        setRawRows((prev) => {
          if (!parsed || parsed.length === 0) return prev;
          if (prev.length === 0) return parsed;

          const pStats = getLatestDayStats(prev);
          const nStats = getLatestDayStats(parsed);

          if (nStats.score < pStats.score) return prev;
          if (nStats.score === pStats.score && nStats.prod < pStats.prod)
            return prev;

          return parsed;
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
        setIsSyncing(false);
        onSyncComplete();
      }
    };
    fetchMensal();
  }, [refreshTrigger, setIsSyncing, onSyncComplete]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "ano") {
        const rowsAno = rawRows.filter((r) => r.ano === next.ano);
        if (rowsAno.length > 0) {
          next.mes = Math.max(...rowsAno.map((r) => r.mes));
        }
      }
      return next;
    });
  };

  const filterOptions = useMemo(() => {
    if (!rawRows || !rawRows.length)
      return { anos: [], meses: [], cols: [], status: [], semanas: [] };
    const baseM = rawRows.filter((r) => !filters.ano || r.ano === filters.ano);
    const baseC = baseM.filter((r) => !filters.mes || r.mes === filters.mes);

    return {
      anos: [...new Set(rawRows.map((r) => r.ano))].sort((a, b) => b - a),
      meses: [...new Set(baseM.map((r) => r.mes))].sort((a, b) => a - b),
      cols: [...new Set(baseC.map((r) => r.colaborador))]
        .filter(Boolean)
        .sort(),
      status: [...new Set(baseC.map((r) => r.status))].filter(Boolean).sort(),
      semanas: [...new Set(baseC.map((r) => r.semana))].filter(Boolean).sort(),
    };
  }, [rawRows, filters.ano, filters.mes]);

  const processedData = useMemo(() => {
    if (!rawRows || rawRows.length === 0) return null;
    const filtered = rawRows.filter(
      (r) =>
        r.ano === filters.ano &&
        r.mes === filters.mes &&
        (filters.colaborador === "TODOS" ||
          r.colaborador === filters.colaborador) &&
        (filters.status === "TODOS" || r.status === filters.status) &&
        (filters.semana === "TODAS" || String(r.semana) === filters.semana)
    );

    let totalProducao = 0;
    const tableGroup = {};
    const donutMap = { NOVATO: 0, VETERANO: 0, APOIO: 0 };
    const barMap = {};
    for (let i = 1; i <= 31; i++) barMap[i] = 0;

    filtered.forEach((r) => {
      totalProducao += r.producao;

      if (!tableGroup[r.colaborador]) {
        tableGroup[r.colaborador] = {
          colaborador: r.colaborador,
          status: r.status,
          tempoCasa: r.tempoCasa,
          producao: 0,
          dailyHours: {},
        };
      }

      tableGroup[r.colaborador].producao += r.producao;
      if (r.status) tableGroup[r.colaborador].status = r.status;
      if (r.tempoCasa) tableGroup[r.colaborador].tempoCasa = r.tempoCasa;

      const dateKey = `${r.ano}-${r.mes}-${r.dia}`;
      const isTodayRow =
        r.ano === today.getFullYear() &&
        r.mes === today.getMonth() + 1 &&
        r.dia === today.getDate();

      let horasToUse = 0;
      if (isTodayRow) {
        horasToUse = r.hora_dinamica > 0 ? r.hora_dinamica : r.hora_quebrada;
      } else {
        horasToUse = r.hora_quebrada;
      }

      tableGroup[r.colaborador].dailyHours[dateKey] = Math.max(
        tableGroup[r.colaborador].dailyHours[dateKey] || 0,
        horasToUse
      );

      if (r.dia >= 1 && r.dia <= 31) barMap[r.dia] += r.producao;
    });

    const tableData = [];
    let sumFalta = 0;
    let sumCapacidade = 0;
    let totalHorasGlobal = 0;

    Object.values(tableGroup).forEach((g) => {
      const sumHorasColab = Object.values(g.dailyHours).reduce(
        (a, b) => a + b,
        0
      );
      g.horas = sumHorasColab;
      totalHorasGlobal += sumHorasColab;

      const mediaValue = sumHorasColab > 0 ? g.producao / sumHorasColab : 0;
      g.media = mediaValue;

      const capValue = sumHorasColab * META_HORA;
      g.capacidadeIndividual = capValue;
      sumCapacidade += capValue;

      if (mediaValue >= META_HORA) {
        g.falta = 0;
      } else {
        g.falta = Math.max(0, capValue - g.producao);
      }
      g.percFalta = capValue > 0 ? (g.falta / capValue) * 100 : 0;

      tableData.push(g);
      sumFalta += g.falta;

      let s = "OUTRO";
      if (g.status.includes("NOVATO")) s = "NOVATO";
      else if (g.status.includes("VETERANO")) s = "VETERANO";
      else if (g.status.includes("APOIO")) s = "APOIO";
      donutMap[s] = (donutMap[s] || 0) + g.producao;
    });

    tableData.sort((a, b) => b.producao - a.producao);

    const percFaltaTotal =
      sumCapacidade > 0 ? (sumFalta / sumCapacidade) * 100 : 0;
    const mediaGeral =
      totalHorasGlobal > 0 ? totalProducao / totalHorasGlobal : 0;

    const barData = Object.keys(barMap).map((day) => ({
      day: parseInt(day),
      prod: barMap[day],
    }));

    return {
      tableData,
      donutMap,
      barData,
      totalProducao,
      totalFalta: sumFalta,
      totalCapacidade: sumCapacidade,
      percFaltaTotal,
      mediaGeral,
      totalHoras: totalHorasGlobal,
    };
  }, [rawRows, filters]);

  if (loading && rawRows.length === 0)
    return (
      <div
        className={`flex-1 flex flex-col items-center justify-center ${
          isDark ? "text-cyan-500" : "text-blue-600"
        }`}
      >
        <IconBarChart className="w-12 h-12 animate-pulse mb-4" />
        <p className="font-black tracking-[0.3em] uppercase animate-bounce">
          Sincronizando Sistema Mensal...
        </p>
      </div>
    );

  return (
    <div className="flex flex-col h-full overflow-hidden animate-in fade-in duration-700 slide-in-from-right-4 relative">
      <div className="flex-none mb-3">
        <div
          className={`inline-flex flex-wrap items-center gap-3 p-2.5 rounded-2xl border ${
            isDark
              ? "bg-[#111113] border-white/10 shadow-lg"
              : "bg-white border-stone-200 shadow-md"
          }`}
        >
          <FilterSelect
            label="ANO"
            value={filters.ano || ""}
            options={filterOptions.anos.map((a) => ({ label: a, value: a }))}
            onChange={(v) => handleFilterChange("ano", Number(v))}
            isDark={isDark}
            accentColor="cyan"
            className="w-24"
          />
          <FilterSelect
            label="MÊS"
            value={filters.mes || ""}
            options={filterOptions.meses.map((m) => ({
              label: getMonthName(m).toUpperCase(),
              value: m,
            }))}
            onChange={(v) => handleFilterChange("mes", Number(v))}
            isDark={isDark}
            accentColor="cyan"
            className="w-32"
          />
          <FilterSelect
            label="COLABORADOR"
            value={filters.colaborador}
            options={[
              { label: "TODOS", value: "TODOS" },
              ...filterOptions.cols.map((c) => ({ label: c, value: c })),
            ]}
            onChange={(v) => setFilters((f) => ({ ...f, colaborador: v }))}
            isDark={isDark}
            accentColor="cyan"
            className="w-48"
          />
          <FilterSelect
            label="STATUS"
            value={filters.status}
            options={[
              { label: "TODOS", value: "TODOS" },
              ...filterOptions.status.map((s) => ({ label: s, value: s })),
            ]}
            onChange={(v) => setFilters((f) => ({ ...f, status: v }))}
            isDark={isDark}
            accentColor="cyan"
            className="w-32"
          />
          <FilterSelect
            label="SEMANA"
            value={filters.semana}
            options={[
              { label: "TODAS", value: "TODAS" },
              ...filterOptions.semanas.map((s) => ({
                label: String(s),
                value: String(s),
              })),
            ]}
            onChange={(v) => setFilters((f) => ({ ...f, semana: v }))}
            isDark={isDark}
            accentColor="cyan"
            className="w-32"
          />
        </div>
      </div>

      {processedData && (
        <div className="flex-none flex flex-wrap gap-3 mb-3">
          <KPICard
            title="Total Produzido"
            value={Math.round(processedData.totalProducao).toLocaleString(
              "pt-BR"
            )}
            icon={TrendingUp}
            accentColor="emerald"
            isDark={isDark}
          />
          <KPICard
            title="Capacidade"
            value={Math.round(processedData.totalCapacidade).toLocaleString(
              "pt-BR"
            )}
            icon={Target}
            accentColor="blue"
            isDark={isDark}
          />
          <KPICard
            title="Total Horas"
            value={Number(processedData.totalHoras.toFixed(2))}
            icon={Clock}
            accentColor="purple"
            isDark={isDark}
          />
          <KPICard
            title="Média"
            value={`${Number(processedData.mediaGeral).toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} un/h`}
            icon={IconBarChart}
            accentColor="lime"
            isDark={isDark}
          />
          <KPICard
            title="Total Falta"
            value={Math.round(processedData.totalFalta).toLocaleString("pt-BR")}
            icon={AlertTriangle}
            accentColor="red"
            isDark={isDark}
          />
          <KPICard
            title="% Falta"
            value={`${Math.round(processedData.percFaltaTotal)}%`}
            icon={TrendingDown}
            accentColor="rose"
            isDark={isDark}
          />
        </div>
      )}

      {processedData && (
        <div className="flex-1 min-h-0 flex flex-col xl:flex-row gap-3">
          <div className="flex flex-col gap-3 w-full xl:w-[35%] 2xl:w-[28%] min-h-0">
            <GlassCard
              isDark={isDark}
              accentColor="cyan"
              className="flex-[0.8] flex flex-col p-4 !border-none"
            >
              <h3
                className={`text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 mb-2 ${
                  isDark ? "text-cyan-400" : "text-blue-600"
                }`}
              >
                <IconPieChart className="w-3 h-3" /> STATUS DISTRIBUIÇÃO
              </h3>
              <div className="flex-1 min-h-0 flex items-center justify-center relative">
                <DonutChart3D data={processedData.donutMap} isDark={isDark} />
              </div>
            </GlassCard>

            <GlassCard
              isDark={isDark}
              accentColor="emerald"
              className="flex-[1.2] flex flex-col p-4 !border-none relative"
            >
              <div className="flex justify-between items-center mb-0">
                <h3
                  className={`text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 ${
                    isDark ? "text-emerald-400" : "text-emerald-600"
                  }`}
                >
                  <IconBarChart className="w-3 h-3" /> FLUXO DIÁRIO PRODUÇÃO
                </h3>
                <button
                  onClick={() => setIsChartExpanded(true)}
                  className={`p-1.5 rounded-lg transition-colors bg-emerald-500/10 hover:bg-emerald-500/20 ${
                    isDark ? "text-emerald-400" : "text-emerald-600"
                  }`}
                >
                  <IconMaximize className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <MensalBarChart data={processedData.barData} isDark={isDark} />
              </div>
            </GlassCard>
          </div>

          <GlassCard
            isDark={isDark}
            accentColor="purple"
            className="flex-1 w-full min-h-0 flex flex-col overflow-hidden shadow-2xl relative !border-none"
          >
            <h3
              className={`text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 py-3 border-b ${
                isDark
                  ? "text-purple-400 border-white/5"
                  : "text-purple-700 border-stone-200"
              }`}
            >
              DADOS GERAIS
            </h3>
            {processedData.tableData.length === 0 ? (
              <div className="flex-1 flex justify-center items-center">
                <Users className="w-10 h-10 opacity-20 mb-3" />
                <p className="ml-2 font-black uppercase text-stone-500 opacity-50 tracking-widest text-[10px]">
                  NENHUM DADO ENCONTRADO PARA A DATA
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-auto scrollbar-custom w-full">
                <table className="w-full text-left border-collapse whitespace-nowrap min-w-max">
                  <thead className="sticky top-0 z-30 bg-inherit shadow-md">
                    <tr
                      className={`${
                        isDark ? "bg-[#1c1917]" : "bg-stone-100"
                      } border-b ${
                        isDark ? "border-white/10" : "border-stone-200"
                      }`}
                    >
                      <th className="px-4 py-3 text-[10px] font-black uppercase text-left border-r border-white/5 text-purple-400 border-neon-b sticky left-0 z-40 bg-inherit">
                        COLABORADOR
                      </th>
                      <th className="px-3 py-3 text-[10px] font-black uppercase text-center border-r border-white/5 text-stone-400 border-neon-b bg-inherit">
                        STATUS
                      </th>
                      <th className="px-3 py-3 text-[10px] font-black uppercase text-center border-r border-white/5 text-stone-400 border-neon-b bg-inherit">
                        TEMPO CASA
                      </th>
                      <th className="px-3 py-3 text-[10px] font-black uppercase text-center border-r border-white/5 text-purple-500 border-neon-b bg-inherit">
                        HORAS
                      </th>
                      <th className="px-3 py-3 text-[10px] font-black uppercase text-center border-r border-white/5 text-emerald-400 border-neon-b bg-inherit">
                        PRODUÇÃO
                      </th>
                      <th className="px-3 py-3 text-[10px] font-black uppercase text-center border-r border-white/5 text-red-500 border-neon-b bg-inherit">
                        FALTA
                      </th>
                      <th className="px-3 py-3 text-[10px] font-black uppercase text-center border-r border-white/5 text-red-500 border-neon-b bg-inherit">
                        % FALTA
                      </th>
                      <th className="px-3 py-3 text-[10px] font-black uppercase text-center text-emerald-400 border-neon-b bg-inherit">
                        MÉDIA
                      </th>
                      <th className="w-8 px-2 py-3 border-neon-b bg-inherit"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {processedData.tableData.map((row, idx) => {
                      const diffMedia = META_HORA - row.media;
                      const mediaStatus =
                        diffMedia <= 0
                          ? "dentro"
                          : diffMedia <= 1
                          ? "atencao"
                          : "fora";

                      return (
                        <tr
                          key={idx}
                          className={`group transition-colors ${
                            isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                          }`}
                        >
                          <td
                            className={`px-4 py-3 text-left font-black text-[11px] border-r border-white/5 truncate max-w-[200px] sticky left-0 z-10 ${
                              isDark
                                ? "text-indigo-300 bg-[#1c1917] group-hover:bg-[#2a2a2a]"
                                : "text-indigo-700 bg-white group-hover:bg-stone-50"
                            }`}
                          >
                            {row.colaborador}
                          </td>
                          <td className="px-3 py-3 text-center border-r border-white/5">
                            <StatusBadgeMensal
                              status={row.status}
                              isDark={isDark}
                            />
                          </td>
                          <td
                            className={`px-3 py-3 text-center text-[10px] font-bold border-r border-white/5 ${
                              isDark ? "text-stone-400" : "text-stone-600"
                            }`}
                          >
                            {row.tempoCasa || "-"}
                          </td>
                          <td className="px-3 py-3 text-center text-[13px] font-black text-purple-500 border-r border-white/5">
                            {row.horas.toLocaleString("pt-BR", {
                              minimumFractionDigits: 1,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-3 py-3 text-center text-[13px] font-black text-emerald-400 border-r border-white/5">
                            {Math.round(row.producao).toLocaleString("pt-BR")}
                          </td>
                          <td className="px-3 py-3 text-center text-[13px] font-black text-red-500 border-r border-white/5">
                            {row.falta > 0
                              ? Math.round(row.falta).toLocaleString("pt-BR")
                              : "0"}
                          </td>
                          <td className="px-3 py-3 text-center text-[13px] font-black text-red-500 border-r border-white/5">
                            {Math.round(row.percFalta)}%
                          </td>
                          <td className="px-3 py-3 text-center text-[13px] font-black border-r border-white/5">
                            <span
                              className={
                                row.media >= META_HORA
                                  ? "text-emerald-400"
                                  : "text-red-500"
                              }
                            >
                              {row.media.toLocaleString("pt-BR", {
                                minimumFractionDigits: 1,
                                maximumFractionDigits: 1,
                              })}
                            </span>
                          </td>
                          <td className="px-2 py-3 text-center">
                            <div className="flex justify-center items-center">
                              <StatusArrow3D status={mediaStatus} size={26} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Modal Gráfico Expandido */}
      {isChartExpanded && processedData && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-300">
          <GlassCard
            isDark={isDark}
            accentColor="emerald"
            className="w-full h-full max-w-6xl max-h-[800px] flex flex-col p-6 !border-none relative shadow-[0_0_50px_rgba(52,211,153,0.15)]"
          >
            <button
              onClick={() => setIsChartExpanded(false)}
              className={`absolute top-6 right-6 p-2 rounded-full transition-colors z-10 ${
                isDark
                  ? "bg-white/10 hover:bg-white/20"
                  : "bg-black/5 hover:bg-black/10"
              }`}
            >
              <X
                className={`w-6 h-6 ${
                  isDark ? "text-stone-200" : "text-stone-800"
                }`}
              />
            </button>
            <h3
              className={`text-lg font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 mb-8 ${
                isDark ? "text-emerald-400" : "text-emerald-600"
              }`}
            >
              <IconBarChart className="w-7 h-7" /> FLUXO DIÁRIO PRODUÇÃO
              (MENSAL)
            </h3>
            <div className="flex-1 min-h-0 w-full mt-4 px-2 sm:px-8">
              <MensalBarChart
                data={processedData.barData}
                isDark={isDark}
                expanded={true}
              />
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

// --- NOVA ABA: ANÁLISE ---
function AnaliseView({ isDark, refreshTrigger, setIsSyncing, onSyncComplete }) {
  const [rawRows, setRawRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const [filters, setFilters] = useState({
    ano: today.getFullYear(),
    mes: today.getMonth() + 1,
    dia: today.getDate(),
    hora: "TODAS",
    colaborador: "TODOS",
    status: "TODOS",
    semanaAno: "TODAS",
    semanaMes: "TODAS",
  });

  useEffect(() => {
    const fetchAnalise = async () => {
      setIsSyncing(true);
      try {
        const response = await fetch(`${CSV_URL_PRIMARY}&t=${Date.now()}`, {
          cache: "no-store",
        });
        const parsed = parseAnaliseCSV(await response.text());
        setRawRows((prev) => {
          if (!parsed || parsed.length === 0) return prev;
          if (prev.length === 0) return parsed;

          const pStats = getLatestDayStats(prev);
          const nStats = getLatestDayStats(parsed);

          if (nStats.score < pStats.score) return prev;
          if (nStats.score === pStats.score && nStats.prod < pStats.prod)
            return prev;

          return parsed;
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
        setIsSyncing(false);
        onSyncComplete();
      }
    };
    fetchAnalise();
  }, [refreshTrigger, setIsSyncing, onSyncComplete]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "ano") {
        const rowsAno = rawRows.filter((r) => r.ano === next.ano);
        if (rowsAno.length > 0) {
          next.mes = Math.max(...rowsAno.map((r) => r.mes));
          const rowsMes = rowsAno.filter((r) => r.mes === next.mes);
          const diasList = rowsMes.map((r) => r.dia).filter(Boolean);
          next.dia = diasList.length > 0 ? Math.max(...diasList) : null;
          next.hora = "TODAS";
          next.semanaAno = "TODAS";
          next.semanaMes = "TODAS";
        }
      } else if (key === "mes") {
        const rowsMes = rawRows.filter(
          (r) => r.ano === next.ano && r.mes === next.mes
        );
        if (rowsMes.length > 0) {
          const diasList = rowsMes.map((r) => r.dia).filter(Boolean);
          next.dia = diasList.length > 0 ? Math.max(...diasList) : null;
          next.hora = "TODAS";
          next.semanaAno = "TODAS";
          next.semanaMes = "TODAS";
        }
      } else if (key === "dia" && value !== null) {
        next.hora = "TODAS";
        next.semanaMes = "TODAS";
        next.semanaAno = "TODAS";
      } else if (
        (key === "semanaMes" || key === "semanaAno") &&
        value !== "TODAS"
      ) {
        next.dia = null;
        next.hora = "TODAS";
        if (key === "semanaMes") next.semanaAno = "TODAS";
        if (key === "semanaAno") next.semanaMes = "TODAS";
      }
      return next;
    });
  };

  const filterOptions = useMemo(() => {
    if (!rawRows || !rawRows.length)
      return {
        anos: [],
        meses: [],
        dias: [],
        horas: [],
        cols: [],
        status: [],
        semanasAno: [],
        semanasMes: [],
      };
    const baseM = rawRows.filter((r) => !filters.ano || r.ano === filters.ano);
    const baseD = baseM.filter((r) => !filters.mes || r.mes === filters.mes);

    // As horas (e outros) só devem aparecer para a combinação exata de dia/semana selecionada
    const baseForHoras = baseD.filter(
      (r) =>
        (!filters.dia || String(r.dia) === String(filters.dia)) &&
        (filters.semanaAno === "TODAS" ||
          String(r.semanaAno) === filters.semanaAno) &&
        (filters.semanaMes === "TODAS" ||
          String(r.semanaMes) === filters.semanaMes)
    );

    return {
      anos: [...new Set(rawRows.map((r) => r.ano))].sort((a, b) => b - a),
      meses: [...new Set(baseM.map((r) => r.mes))].sort((a, b) => a - b),
      dias: [...new Set(baseD.map((r) => r.dia))]
        .filter(Boolean)
        .sort((a, b) => b - a),
      horas: [...new Set(baseForHoras.map((r) => r.hora))]
        .filter((h) => h !== null)
        .sort((a, b) => a - b),
      cols: [...new Set(baseForHoras.map((r) => r.colaborador))]
        .filter(Boolean)
        .sort(),
      status: [...new Set(baseForHoras.map((r) => r.status))]
        .filter(Boolean)
        .sort(),
      semanasAno: [...new Set(baseForHoras.map((r) => r.semanaAno))]
        .filter(Boolean)
        .sort((a, b) => parseInt(a) - parseInt(b)),
      semanasMes: [...new Set(baseForHoras.map((r) => r.semanaMes))]
        .filter(Boolean)
        .sort(),
    };
  }, [
    rawRows,
    filters.ano,
    filters.mes,
    filters.dia,
    filters.semanaAno,
    filters.semanaMes,
  ]);

  const processedData = useMemo(() => {
    if (!rawRows || rawRows.length === 0) return null;
    const filtered = rawRows.filter(
      (r) =>
        r.ano === filters.ano &&
        r.mes === filters.mes &&
        (!filters.dia || String(r.dia) === String(filters.dia)) &&
        (filters.hora === "TODAS" || String(r.hora) === filters.hora) &&
        (filters.semanaAno === "TODAS" ||
          String(r.semanaAno) === filters.semanaAno) &&
        (filters.semanaMes === "TODAS" ||
          String(r.semanaMes) === filters.semanaMes) &&
        (filters.colaborador === "TODOS" ||
          r.colaborador === filters.colaborador) &&
        (filters.status === "TODOS" || r.status === filters.status)
    );

    const tratativasSet = new Set();
    const colabMap = {};
    const donutMap = {};
    let totalGeralTudo = 0;

    filtered.forEach((r) => {
      const tratativa = r.tratativa || "N/A";
      tratativasSet.add(tratativa);

      if (!colabMap[r.colaborador]) {
        colabMap[r.colaborador] = {
          colaborador: r.colaborador,
          totalGeral: 0,
          tratativas: {},
        };
      }

      colabMap[r.colaborador].tratativas[tratativa] =
        (colabMap[r.colaborador].tratativas[tratativa] || 0) + r.producao;
      colabMap[r.colaborador].totalGeral += r.producao;

      donutMap[tratativa] = (donutMap[tratativa] || 0) + r.producao;
      totalGeralTudo += r.producao;
    });

    const tratativas = Array.from(tratativasSet).sort();
    const tableData = Object.values(colabMap).sort(
      (a, b) => b.totalGeral - a.totalGeral
    );

    const tratativaColors = {};
    tratativas.forEach((t, i) => {
      tratativaColors[t] = TRATATIVA_COLORS[i % TRATATIVA_COLORS.length];
    });

    return { tableData, tratativas, donutMap, totalGeralTudo, tratativaColors };
  }, [rawRows, filters]);

  if (loading && rawRows.length === 0)
    return (
      <div
        className={`flex-1 flex flex-col items-center justify-center ${
          isDark ? "text-pink-500" : "text-pink-600"
        }`}
      >
        <IconPieChart className="w-12 h-12 animate-pulse mb-4" />
        <p className="font-black tracking-[0.3em] uppercase animate-bounce">
          Sincronizando Análise...
        </p>
      </div>
    );

  return (
    <div className="flex flex-col h-full overflow-hidden animate-in fade-in duration-700 slide-in-from-right-4 relative">
      {/* Filtros */}
      <div className="flex-none mb-3">
        <div
          className={`inline-flex flex-wrap items-center gap-2 p-2.5 rounded-2xl border ${
            isDark
              ? "bg-[#111113] border-white/10 shadow-lg"
              : "bg-white border-stone-200 shadow-md"
          }`}
        >
          <FilterSelect
            label="ANO"
            value={filters.ano || ""}
            options={filterOptions.anos.map((a) => ({ label: a, value: a }))}
            onChange={(v) => handleFilterChange("ano", Number(v))}
            isDark={isDark}
            accentColor="pink"
            className="w-20"
          />
          <FilterSelect
            label="MÊS"
            value={filters.mes || ""}
            options={filterOptions.meses.map((m) => ({
              label: getMonthName(m).toUpperCase(),
              value: m,
            }))}
            onChange={(v) => handleFilterChange("mes", Number(v))}
            isDark={isDark}
            accentColor="pink"
            className="w-28"
          />
          <FilterSelect
            label="DIA"
            value={filters.dia || ""}
            options={[
              { label: "TODOS", value: "" },
              ...filterOptions.dias.map((d) => ({ label: d, value: d })),
            ]}
            onChange={(v) => handleFilterChange("dia", v ? Number(v) : null)}
            isDark={isDark}
            accentColor="pink"
            className="w-20"
          />
          <FilterSelect
            label="HORA"
            value={filters.hora}
            options={[
              { label: "TODAS", value: "TODAS" },
              ...filterOptions.horas.map((h) => ({
                label: `${h}H`,
                value: String(h),
              })),
            ]}
            onChange={(v) => handleFilterChange("hora", v)}
            isDark={isDark}
            accentColor="pink"
            className="w-24"
          />
          <FilterSelect
            label="SEMANA ANO"
            value={filters.semanaAno}
            options={[
              { label: "TODAS", value: "TODAS" },
              ...filterOptions.semanasAno.map((s) => ({
                label: String(s),
                value: String(s),
              })),
            ]}
            onChange={(v) => handleFilterChange("semanaAno", v)}
            isDark={isDark}
            accentColor="pink"
            className="w-28"
          />
          <FilterSelect
            label="SEMANA MÊS"
            value={filters.semanaMes}
            options={[
              { label: "TODAS", value: "TODAS" },
              ...filterOptions.semanasMes.map((s) => ({
                label: String(s),
                value: String(s),
              })),
            ]}
            onChange={(v) => handleFilterChange("semanaMes", v)}
            isDark={isDark}
            accentColor="pink"
            className="w-32"
          />
          <FilterSelect
            label="COLABORADOR"
            value={filters.colaborador}
            options={[
              { label: "TODOS", value: "TODOS" },
              ...filterOptions.cols.map((c) => ({ label: c, value: c })),
            ]}
            onChange={(v) => handleFilterChange("colaborador", v)}
            isDark={isDark}
            accentColor="pink"
            className="w-40"
          />
          <FilterSelect
            label="STATUS"
            value={filters.status}
            options={[
              { label: "TODOS", value: "TODOS" },
              ...filterOptions.status.map((s) => ({ label: s, value: s })),
            ]}
            onChange={(v) => handleFilterChange("status", v)}
            isDark={isDark}
            accentColor="pink"
            className="w-28"
          />
        </div>
      </div>

      {processedData && (
        <div className="flex-1 min-h-0 flex flex-col xl:flex-row gap-3">
          {/* Gráfico de Rosca Analítico */}
          <div className="flex-none w-full xl:w-[40%] 2xl:w-[30%] flex flex-col gap-3 min-h-0">
            <GlassCard
              isDark={isDark}
              accentColor="pink"
              className="flex-1 flex flex-col p-4 !border-none relative"
            >
              <h3
                className={`text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 mb-2 ${
                  isDark ? "text-pink-400" : "text-pink-600"
                }`}
              >
                <IconPieChart className="w-3 h-3" /> PERCENTUAL POR TRATATIVA
              </h3>
              <div className="flex-1 min-h-0 relative flex items-center justify-center">
                <DonutChart3D
                  data={processedData.donutMap}
                  isDark={isDark}
                  colorPalette={processedData.tratativaColors}
                />
              </div>
            </GlassCard>
          </div>

          {/* Pivot Table */}
          <GlassCard
            isDark={isDark}
            accentColor="cyan"
            className="flex-1 w-full min-h-0 flex flex-col overflow-hidden shadow-2xl relative !border-none"
          >
            <h3
              className={`text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 py-3 border-b ${
                isDark
                  ? "text-cyan-400 border-white/5"
                  : "text-cyan-700 border-stone-200"
              }`}
            >
              <IconTable className="w-3 h-3" /> VOLUMETRIA DE TRATATIVAS
            </h3>
            {processedData.tableData.length === 0 ? (
              <div className="flex-1 flex justify-center items-center">
                <Users className="w-10 h-10 opacity-20 mb-3" />
                <p className="ml-2 font-black uppercase text-stone-500 opacity-50 tracking-widest text-[10px]">
                  NENHUM DADO ENCONTRADO PARA A DATA
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-auto scrollbar-custom w-full relative">
                <table className="w-full text-left border-collapse whitespace-nowrap min-w-max">
                  <thead className="sticky top-0 z-30 bg-inherit shadow-md">
                    <tr
                      className={`${
                        isDark ? "bg-[#1c1917]" : "bg-stone-100"
                      } border-b ${
                        isDark ? "border-white/10" : "border-stone-200"
                      }`}
                    >
                      <th className="px-4 py-3 text-[10px] font-black uppercase text-left border-r border-white/5 text-stone-400 border-neon-b sticky left-0 z-40 bg-inherit">
                        COLABORADOR
                      </th>
                      {processedData.tratativas.map((t) => (
                        <th
                          key={t}
                          className="px-3 py-3 text-[10px] font-black uppercase text-center border-r border-white/5 border-neon-b bg-inherit"
                          style={{ color: processedData.tratativaColors[t] }}
                        >
                          {t}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-[10px] font-black uppercase text-center text-stone-400 border-l border-white/5 border-neon-b bg-inherit sticky right-0 z-40 shadow-[-4px_0_10px_rgba(0,0,0,0.1)]">
                        TOTAL GERAL
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {processedData.tableData.map((row, idx) => (
                      <tr
                        key={idx}
                        className={`group transition-colors ${
                          isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
                        }`}
                      >
                        <td
                          className={`px-4 py-2 text-left font-black text-[11px] border-r border-white/5 truncate max-w-[200px] sticky left-0 z-10 ${
                            isDark
                              ? "text-stone-300 bg-[#1c1917] group-hover:bg-[#2a2a2a]"
                              : "text-stone-700 bg-white group-hover:bg-stone-50"
                          }`}
                        >
                          {row.colaborador}
                        </td>
                        {processedData.tratativas.map((t) => {
                          const val = row.tratativas[t];
                          return (
                            <td
                              key={t}
                              className={`px-3 py-2 text-center text-[12px] font-bold border-r border-white/5`}
                              style={{
                                color: val
                                  ? processedData.tratativaColors[t]
                                  : isDark
                                  ? "#444"
                                  : "#ccc",
                              }}
                            >
                              {val ? (
                                val.toLocaleString("pt-BR")
                              ) : (
                                <span className="opacity-20">-</span>
                              )}
                            </td>
                          );
                        })}
                        <td
                          className={`px-4 py-2 text-center text-[13px] font-black border-l border-white/5 sticky right-0 z-10 ${
                            isDark
                              ? "text-stone-300 bg-[#1c1917] group-hover:bg-[#2a2a2a]"
                              : "text-stone-700 bg-white group-hover:bg-stone-50"
                          }`}
                        >
                          {row.totalGeral.toLocaleString("pt-BR")}
                        </td>
                      </tr>
                    ))}
                    {/* Rodapé de Totais */}
                    {processedData.tableData.length > 0 && (
                      <tr
                        className={`sticky bottom-0 z-30 font-black text-[13px] ${
                          isDark
                            ? "bg-[#27272a] text-white border-t border-white/20"
                            : "bg-stone-200 text-stone-900 border-t border-stone-300"
                        }`}
                      >
                        <td className="px-4 py-3 text-left sticky left-0 z-40 bg-inherit border-r border-white/10 uppercase tracking-widest text-[10px]">
                          TOTAIS
                        </td>
                        {processedData.tratativas.map((t) => (
                          <td
                            key={t}
                            className="px-3 py-3 text-center border-r border-white/10 text-white"
                          >
                            {processedData.donutMap[t].toLocaleString("pt-BR")}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-center sticky right-0 z-40 bg-inherit border-l border-white/10">
                          {processedData.totalGeralTudo.toLocaleString("pt-BR")}
                        </td>
                      </tr>
                    )}
                    {processedData.tableData.length === 0 && (
                      <tr>
                        <td
                          colSpan={processedData.tratativas.length + 2}
                          className="py-8 text-center text-[10px] font-black uppercase opacity-50 tracking-widest text-stone-500"
                        >
                          Nenhum dado encontrado
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}

// --- 5. COMPONENTE PRINCIPAL ---

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState("DIARIO");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isGlobalSyncing, setIsGlobalSyncing] = useState(false);

  useEffect(() => {
    const interval = setInterval(
      () => setRefreshTrigger((prev) => prev + 1),
      10000
    );
    const handleVisibility = () => {
      if (document.visibilityState === "visible")
        setRefreshTrigger((prev) => prev + 1);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const handleSyncComplete = useCallback(() => setLastUpdated(new Date()), []);
  const border = isDark ? "border-white/10" : "border-stone-200";

  return (
    <div
      className={`h-screen w-screen overflow-hidden ${
        isDark ? "bg-[#09090b] text-stone-200" : "bg-white text-stone-800"
      } font-sans transition-colors duration-500 antialiased flex flex-col relative`}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        * { scrollbar-width: thin; scrollbar-color: transparent transparent; transition: scrollbar-color 0.3s; }
        *:hover { scrollbar-color: rgba(100,100,100,0.5) transparent; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: transparent; border-radius: 10px; }
        *:hover::-webkit-scrollbar-thumb { background: rgba(100,100,100,0.5); }
        .cyber-header-glow { text-shadow: 0 0 10px rgba(0,242,255,0.5), 0 0 20px rgba(0,242,255,0.3); }
        .scrollbar-custom::-webkit-scrollbar { width: 6px; height: 10px; }
        .scrollbar-custom::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-custom::-webkit-scrollbar-thumb { background: rgba(100,100,100,0.2); border-radius: 10px; }
        .scrollbar-custom::-webkit-scrollbar-thumb:hover { background: rgba(0,242,255,0.3); }
        .border-neon-b { border-bottom: 2px solid currentColor !important; box-shadow: inset 0 -12px 15px -12px currentColor, 0 4px 6px -4px currentColor !important; }
        @keyframes scan { 0% { top: 110%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: -10%; opacity: 0; } }
        .battery-scan { animation: scan 2.5s ease-in-out infinite; }
      `,
        }}
      />

      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className={`absolute inset-0 opacity-[0.03] ${
            isDark
              ? "bg-[radial-gradient(#00f2ff_1px,transparent_1px)]"
              : "bg-[radial-gradient(#000_1px,transparent_1px)]"
          }`}
          style={{ backgroundSize: "40px 40px" }}
        />
      </div>

      <nav
        className={`h-16 flex-none sticky top-0 z-[100] border-b ${border} ${
          isDark ? "bg-[#09090b]/90" : "bg-white/90"
        } backdrop-blur-xl px-4 flex justify-between items-center shadow-xl`}
      >
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-600 to-cyan-500 p-2 rounded-xl text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <IconShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-black text-lg tracking-tighter uppercase leading-none cyber-header-glow">
              Qualidade{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                Reversa
              </span>
            </h1>
            <p className="text-[9px] font-bold opacity-50 uppercase tracking-widest mt-0.5">
              Monitoramento Hora a Hora (V.6.0)
            </p>
          </div>
        </div>

        <div
          className={`hidden md:flex p-1 rounded-2xl border ${border} ${
            isDark ? "bg-white/5" : "bg-stone-100"
          } shadow-inner mx-auto`}
        >
          <button
            onClick={() => setActiveTab("DIARIO")}
            className={`flex items-center gap-2 px-6 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === "DIARIO"
                ? "bg-gradient-to-r from-cyan-600 to-cyan-400 text-white shadow-lg"
                : "text-stone-500 hover:text-white"
            }`}
          >
            <IconActivity className="w-3 h-3" /> DIÁRIO
          </button>
          <button
            onClick={() => setActiveTab("SEMANAL")}
            className={`flex items-center gap-2 px-6 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === "SEMANAL"
                ? "bg-gradient-to-r from-blue-600 to-blue-400 text-white shadow-lg"
                : "text-stone-500 hover:text-white"
            }`}
          >
            <Cpu className="w-3 h-3" /> SEMANAL
          </button>
          <button
            onClick={() => setActiveTab("MENSAL")}
            className={`flex items-center gap-2 px-6 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === "MENSAL"
                ? "bg-gradient-to-r from-purple-600 to-purple-400 text-white shadow-lg"
                : "text-stone-500 hover:text-white"
            }`}
          >
            <IconBarChart className="w-3 h-3" /> MENSAL
          </button>
          <button
            onClick={() => setActiveTab("ANALISE")}
            className={`flex items-center gap-2 px-6 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === "ANALISE"
                ? "bg-gradient-to-r from-pink-600 to-pink-400 text-white shadow-lg"
                : "text-stone-500 hover:text-white"
            }`}
          >
            <IconPieChart className="w-3 h-3" /> ANÁLISE
          </button>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5">
            <div
              className={`w-1.5 h-1.5 rounded-full ${
                isGlobalSyncing
                  ? "bg-cyan-400 animate-pulse"
                  : "bg-emerald-500 shadow-[0_0_8px_#10b981]"
              }`}
            />
            <span
              className={`text-[9px] font-black uppercase tracking-widest ${
                isGlobalSyncing ? "text-cyan-400" : "text-emerald-500"
              }`}
            >
              {isGlobalSyncing ? "Sincronizando..." : "Active Core"}
            </span>
          </div>
          <div className="flex items-center gap-4 mt-1">
            <button
              onClick={() => setRefreshTrigger((p) => p + 1)}
              disabled={isGlobalSyncing}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all ${
                isDark
                  ? "bg-white/5 border-white/10 hover:bg-white/10 text-stone-300"
                  : "bg-stone-100 border-stone-300 hover:bg-stone-200 text-stone-800"
              } text-[9px] font-bold uppercase tracking-widest`}
            >
              <RefreshCcw
                className={`w-3 h-3 text-cyan-500 ${
                  isGlobalSyncing ? "animate-spin" : ""
                }`}
              />{" "}
              Atualizar
            </button>
            <span className="text-[9px] font-bold opacity-70 uppercase tracking-widest hidden sm:block">
              Última Att: {lastUpdated.toLocaleTimeString()}
            </span>
            <button
              onClick={() => setIsDark(!isDark)}
              className={`p-2 rounded-xl border transition-all ${
                isDark
                  ? "bg-[#161618] border-white/10 text-stone-300 hover:bg-white/10"
                  : "bg-stone-200 border-stone-300 text-stone-800"
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 p-3 z-10 flex flex-col gap-3 overflow-hidden relative">
        {activeTab === "DIARIO" && (
          <DailyView
            isDark={isDark}
            refreshTrigger={refreshTrigger}
            setIsSyncing={setIsGlobalSyncing}
            onSyncComplete={handleSyncComplete}
          />
        )}
        {activeTab === "SEMANAL" && (
          <WeeklyView
            isDark={isDark}
            refreshTrigger={refreshTrigger}
            setIsSyncing={setIsGlobalSyncing}
            onSyncComplete={handleSyncComplete}
          />
        )}
        {activeTab === "MENSAL" && (
          <MensalView
            isDark={isDark}
            refreshTrigger={refreshTrigger}
            setIsSyncing={setIsGlobalSyncing}
            onSyncComplete={handleSyncComplete}
          />
        )}
        {activeTab === "ANALISE" && (
          <AnaliseView
            isDark={isDark}
            refreshTrigger={refreshTrigger}
            setIsSyncing={setIsGlobalSyncing}
            onSyncComplete={handleSyncComplete}
          />
        )}
      </main>

      <footer
        className={`flex-none py-1.5 px-4 border-t ${
          isDark ? "border-white/5 bg-black/20" : "border-stone-200 bg-white"
        } flex justify-between items-center z-10`}
      >
        <div className="flex items-center gap-2">
          <Zap className="w-3 h-3 text-cyan-500" />
          <span className="text-[8px] font-black uppercase tracking-tighter opacity-40">
            Active Core Analytics System
          </span>
        </div>
        <p className="text-[8px] font-bold opacity-30">
          © 2026 - LOGÍSTICA REVERSA BANCADA
        </p>
      </footer>
    </div>
  );
}
