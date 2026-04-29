import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from "recharts";
import {
  Smartphone,
  Phone,
  AlertCircle,
  FileText,
  Truck,
  Box,
  Tag,
  DollarSign,
  RefreshCcw,
  ArrowDown,
  Database,
  Filter,
  Settings,
  Bell,
  Hourglass,
  CheckCircle,
  ClipboardEdit,
  X,
  Sun,
  Moon,
  Search,
  Package,
  Activity,
  MapPin,
  ShoppingBag,
  ChevronDown,
  List,
  Grid,
  Check,
  LayoutDashboard,
} from "lucide-react";

// ============================================================================
// CONSTANTES GLOBAIS E URLs
// ============================================================================
const FLUXO_MAIN_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRZsc2jqSSmlDCkByv7rDmohbjXN3OsIBmwhIUd6VcUec3Zf9bpMFozgKv8OCd3rnGvpwG2yQ3T-LJM/pub?gid=1913200257&single=true&output=csv";
const FLUXO_AJUSTES_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRZsc2jqSSmlDCkByv7rDmohbjXN3OsIBmwhIUd6VcUec3Zf9bpMFozgKv8OCd3rnGvpwG2yQ3T-LJM/pub?gid=54080078&single=true&output=csv";
const ESTOQUE_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRRNbWns_1KK6Jtoftz4xHcjqXpygwM5cFD9dy_xmiMj3roBkAPrTbHfvXWcY-DSU4TFp-L-lK0h7QM/pub?gid=0&single=true&output=csv";

const MESES_ABREV = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];
const PIE_COLORS = [
  "#4cd6e3",
  "#8b5cf6",
  "#f43f5e",
  "#10b981",
  "#f59e0b",
  "#3b82f6",
];
const PIE_COLORS_LIGHT = [
  "#0284c7",
  "#7c3aed",
  "#e11d48",
  "#059669",
  "#d97706",
  "#2563eb",
];

// Constantes do Cockpit
const AGINGS_COCKPIT = [
  "Maior que 60 dias",
  "Até 60 dias",
  "Até 30 dias",
  "Até 20 dias",
  "Até 10 dias",
  "Até 5 dias",
];

const BASE_STATUSES_COCKPIT = [
  "Sem Contato",
  "Notificar",
  "Em Contato",
  "Pendente Migo",
  "Gerar Migo",
  "Solicitação Fiscal",
  "Emissão Fiscal",
  "Coleta Pendente",
];

const BASE_DIVISIONS_COCKPIT = [
  "Apparel",
  "Shoes e Accessories",
  "Sports",
  "Home e Beauty",
];

// ============================================================================
// UTILITÁRIOS GLOBAIS
// ============================================================================
const hexToRgba = (hex, alpha) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const parseCurrency = (val) => {
  if (typeof val === "number") return val;
  if (!val) return 0;
  const strVal = String(val);
  let cleaned = strVal.replace(/[R$\s.]/g, "").replace(",", ".");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

const formatBRL = (value) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    value
  );
const fmtBRL = (val) =>
  val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtBRLNoDecimal = (val) =>
  val.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
const fmtNum = (val) => val.toLocaleString("pt-BR");
const fmtCompactBRL = (val) =>
  val >= 1000 ? `R$${(val / 1000).toFixed(0)}k` : `R$${val}`;

// Parse específico para o Painel Fluxo
function parseCSVFluxo(str) {
  if (!str || typeof str !== "string") return [];
  const firstLine = str.split("\n")[0] || "";
  const delimiter =
    (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length
      ? ";"
      : ",";
  const rawLines = str.split(/\r?\n/);
  const lines = [];
  let buffer = "";
  let inQuotes = false;

  rawLines.forEach((line) => {
    const quotesCount = (line.match(/"/g) || []).length;
    if (inQuotes) {
      buffer += "\n" + line;
      if (quotesCount % 2 !== 0) {
        inQuotes = false;
        lines.push(buffer);
        buffer = "";
      }
    } else {
      if (quotesCount % 2 !== 0) {
        inQuotes = true;
        buffer = line;
      } else {
        lines.push(line);
      }
    }
  });

  return lines
    .filter((l) => l.trim() !== "")
    .map((line) => {
      const row = [];
      let inString = false;
      let val = "";
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];
        if (char === '"') {
          if (inString && nextChar === '"') {
            val += '"';
            i++;
          } else {
            inString = !inString;
          }
        } else if (char === delimiter && !inString) {
          row.push(val);
          val = "";
        } else {
          val += char;
        }
      }
      row.push(val);
      return row;
    });
}

// Parse específico para o Painel Estoque
const parseCSVEstoque = (text) => {
  const lines = text.split("\n").filter((l) => l.trim() !== "");
  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  return lines.slice(1).map((line) => {
    const values = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
    const entry = {};
    headers.forEach((h, i) => {
      let val = values[i] ? values[i].trim().replace(/"/g, "") : "";
      if (val.includes("R$") || (val.includes(",") && val.includes(".")))
        val = val.replace("R$", "").trim().replace(/\./g, "").replace(",", ".");
      else if (val.includes(",")) val = val.replace(",", ".");
      const isDate =
        val.includes("/") || val.includes(":") || val.includes("-");
      if (!isNaN(parseFloat(val)) && isFinite(val) && val !== "" && !isDate)
        val = parseFloat(val);
      entry[h] = val;
    });
    return entry;
  });
};

const findCol = (keywords, list) => {
  const lowerCols = list.map((c) => c.toLowerCase());
  for (let key of keywords) {
    const found = list.find((c) => c.toLowerCase().includes(key));
    if (found) return found;
  }
  return null;
};

// ==========================================
// UTILITÁRIOS ESPECÍFICOS DO COCKPIT
// ==========================================
const normalizeCockpit = (str) => {
  if (!str) return "";
  return str
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u00A0]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
};

const getColumnKeyCockpit = (row, possibleNames) => {
  const keys = Object.keys(row);
  for (let name of possibleNames) {
    const found = keys.find((k) => normalizeCockpit(k) === normalizeCockpit(name));
    if (found) return found;
  }
  for (let name of possibleNames) {
    const found = keys.find((k) => normalizeCockpit(k).includes(normalizeCockpit(name)));
    if (found) return found;
  }
  return null;
};

const parseNumberCockpit = (val) => {
  if (!val) return 0;
  let str = val.toString().trim();
  if (str.includes("R$") || str.includes(",")) {
    str = str.replace(/\./g, "");
    str = str.replace(/[^\d,-]/g, "");
    str = str.replace(",", ".");
    return parseFloat(str) || 0;
  }
  if (/^-?\d{1,3}(\.\d{3})+$/.test(str)) {
    return parseFloat(str.replace(/\./g, "")) || 0;
  }
  return parseFloat(str.replace(/[^\d.-]/g, "")) || 0;
};

const getRowStyleCockpit = (aging, isDark) => {
  switch (aging) {
    case "Maior que 60 dias":
      return { text: isDark ? "text-[#e06666]" : "text-red-700", dataText: isDark ? "text-[#e06666]" : "text-red-700", bg: isDark ? "bg-[#2A1E20]" : "bg-red-50", hover: isDark ? "hover:bg-[#342426]" : "hover:bg-red-100" };
    case "Até 60 dias":
      return { text: isDark ? "text-[#ea9999]" : "text-red-600", dataText: isDark ? "text-[#ea9999]" : "text-red-600", bg: isDark ? "bg-[#2A2325]" : "bg-red-50/50", hover: isDark ? "hover:bg-[#34292C]" : "hover:bg-red-100/50" };
    case "Até 30 dias":
      return { text: isDark ? "text-[#f6b26b]" : "text-orange-600", dataText: isDark ? "text-[#f6b26b]" : "text-orange-600", bg: isDark ? "bg-[#2C2720]" : "bg-orange-50", hover: isDark ? "hover:bg-[#362F26]" : "hover:bg-orange-100" };
    case "Até 20 dias":
      return { text: isDark ? "text-[#ffd966]" : "text-yellow-600", dataText: isDark ? "text-[#ffd966]" : "text-yellow-600", bg: isDark ? "bg-[#2D2A20]" : "bg-yellow-50", hover: isDark ? "hover:bg-[#373326]" : "hover:bg-yellow-100" };
    case "Até 10 dias":
      return { text: isDark ? "text-gray-300" : "text-slate-600", dataText: isDark ? "text-gray-400" : "text-slate-700", bg: isDark ? "bg-[#212A35]" : "bg-slate-50", hover: isDark ? "hover:bg-[#2A3441]" : "hover:bg-slate-100" };
    case "Até 5 dias":
      return { text: isDark ? "text-gray-400" : "text-slate-500", dataText: isDark ? "text-gray-500" : "text-slate-600", bg: isDark ? "bg-[#1C222B]" : "bg-slate-100", hover: isDark ? "hover:bg-[#252C36]" : "hover:bg-slate-200" };
    default:
      return { text: isDark ? "text-gray-400" : "text-slate-500", dataText: isDark ? "text-gray-500" : "text-slate-600", bg: isDark ? "bg-[#161B22]" : "bg-white", hover: isDark ? "hover:bg-[#1C222B]" : "hover:bg-slate-50" };
  }
};

// ============================================================================
// COMPONENTES COMPARTILHADOS E GLOBAIS
// ============================================================================

const GlobalTabSwitcher = ({ globalTab, setGlobalTab, isDark }) => {
  const getBtnClass = (tabName) => {
    const isActive = globalTab === tabName;
    if (isActive) {
      return isDark
        ? "bg-[#4cd6e3]/10 text-[#4cd6e3] border-[#4cd6e3] shadow-[0_0_15px_rgba(76,214,227,0.3)]"
        : "bg-[#0284c7]/10 text-[#0284c7] border-[#0284c7] shadow-[0_0_10px_rgba(2,132,199,0.2)]";
    }
    return isDark
      ? "bg-transparent text-[#8a99b5] border-[#1e2b46] hover:border-[#8a99b5] hover:text-[#e2e8f0]"
      : "bg-transparent text-[#64748b] border-[#cbd5e1] hover:border-[#94a3b8] hover:text-[#1e293b]";
  };

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        onClick={() => setGlobalTab("FLUXO")}
        className={`px-5 py-1.5 text-[10px] font-extrabold uppercase tracking-widest rounded-full transition-all border-2 ${getBtnClass("FLUXO")}`}
      >
        Fluxo
      </button>
      <button
        onClick={() => setGlobalTab("ESTOQUE")}
        className={`px-5 py-1.5 text-[10px] font-extrabold uppercase tracking-widest rounded-full transition-all border-2 ${getBtnClass("ESTOQUE")}`}
      >
        Estoque
      </button>
    </div>
  );
};

const SearchableSelect = ({
  label,
  options,
  value,
  onChange,
  colorHex,
  isDark,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const filteredOptions = (options || []).filter((opt) =>
    String(opt).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleOption = (option) => {
    if (option === "Todos" || option === "Todas") {
      onChange([]);
    } else {
      let newValue = [...value];
      if (newValue.includes(option)) {
        newValue = newValue.filter((item) => item !== option);
      } else {
        newValue.push(option);
      }
      onChange(newValue);
    }
  };

  const isSelected = (option) => {
    if ((option === "Todos" || option === "Todas") && value.length === 0)
      return true;
    return value.includes(option);
  };

  const getDisplayValue = () => {
    if (value.length === 0) return "Todos";
    if (value.length === 1) return value[0];
    return `${value.length} Selecionados`;
  };

  const labelColor = isDark
    ? colorHex
    : colorHex === "#4cd6e3"
    ? "#0284c7"
    : colorHex;
  const buttonBg = hexToRgba(labelColor, isDark ? 0.15 : 0.1);
  const dropdownBg = isDark ? "#121a2b" : "#ffffff";
  const itemHoverBg = hexToRgba(labelColor, isDark ? 0.25 : 0.15);

  return (
    <div
      className="flex flex-col gap-0.5 min-w-[130px] xl:min-w-[150px] relative no-print"
      ref={wrapperRef}
    >
      <label
        className="text-[7.5px] font-black uppercase tracking-widest flex items-center gap-1.5 mb-0.5"
        style={{ color: labelColor }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: labelColor }}
        ></span>
        {label}
      </label>

      <button
        onClick={() => {
          setIsOpen(!isOpen);
          setSearchTerm("");
        }}
        className={`w-full text-[9px] font-semibold py-1.5 px-2.5 pr-6 rounded-md border transition-colors shadow-sm cursor-pointer flex items-center justify-between outline-none ${
          isOpen ? "ring-1" : ""
        }`}
        style={{
          backgroundColor: buttonBg,
          borderColor: hexToRgba(labelColor, 0.4),
          color: isDark ? "#e2e8f0" : "#1e293b",
          "--tw-ring-color": hexToRgba(labelColor, 0.5),
        }}
      >
        <span className="truncate" title={getDisplayValue()}>
          {getDisplayValue()}
        </span>
        <ArrowDown
          size={10}
          className={`absolute right-2 top-1/2 -translate-y-1/2 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          style={{ color: labelColor }}
        />
      </button>

      {isOpen && (
        <div
          className="absolute top-[100%] mt-1 left-0 w-[220px] max-h-[250px] flex flex-col rounded-lg shadow-xl z-50 overflow-hidden border"
          style={{
            backgroundColor: dropdownBg,
            borderColor: hexToRgba(labelColor, 0.3),
          }}
        >
          <div
            className="p-2 border-b"
            style={{
              borderColor: hexToRgba(labelColor, 0.2),
              backgroundColor: hexToRgba(labelColor, 0.05),
            }}
          >
            <div className="relative flex items-center">
              <Search
                size={10}
                className="absolute left-2"
                style={{ color: labelColor }}
              />
              <input
                autoFocus
                type="text"
                placeholder="Pesquisar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-[10px] pl-6 pr-2 py-1 outline-none font-medium"
                style={{ color: isDark ? "#e2e8f0" : "#1e293b" }}
              />
            </div>
          </div>
          <div className="overflow-y-auto custom-scrollbar flex-1 py-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt}
                  className="px-3 py-2 text-[9px] font-medium cursor-pointer transition-colors flex justify-between items-center"
                  style={{
                    backgroundColor: isSelected(opt)
                      ? itemHoverBg
                      : "transparent",
                    color: isDark ? "#e2e8f0" : "#1e293b",
                  }}
                  onMouseEnter={(e) =>
                    (e.target.style.backgroundColor = itemHoverBg)
                  }
                  onMouseLeave={(e) =>
                    (e.target.style.backgroundColor = isSelected(opt)
                      ? itemHoverBg
                      : "transparent")
                  }
                  onClick={() => toggleOption(opt)}
                >
                  <span>{opt}</span>
                  {isSelected(opt) && (
                    <Check size={10} style={{ color: labelColor }} />
                  )}
                </div>
              ))
            ) : (
              <div
                className="px-3 py-3 text-center text-[9px] opacity-50"
                style={{ color: isDark ? "#e2e8f0" : "#1e293b" }}
              >
                Nenhum resultado
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  if (percent < 0.05) return null;
  return (
    <text
      x={x}
      y={y}
      fill="#ffffff"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={15}
      fontWeight="900"
      style={{ textShadow: "0px 2px 4px rgba(0,0,0,0.8)" }}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const ModernKpiCard = ({
  title,
  value,
  subValue,
  subLabel,
  icon: Icon,
  colorHex,
  isDark,
}) => {
  return (
    <div
      className={`${
        isDark ? "bg-[#121a2b] border-[#1e2b46]" : "bg-white border-[#d6d3c4]"
      } rounded-xl p-3 flex flex-col justify-between relative shadow-sm border shrink-0 w-full lg:flex-1 min-h-[90px] transition-colors duration-300`}
      style={{ borderBottom: `3px solid ${colorHex}` }}
    >
      <div className="flex justify-between items-start mb-1 gap-3">
        <h3
          className={`${
            isDark ? "text-[#8a99b5]" : "text-[#64748b]"
          } text-[9px] sm:text-[10px] font-bold uppercase tracking-widest`}
        >
          {title}
        </h3>
        {Icon && (
          <div
            className="p-1.5 rounded-lg flex items-center justify-center transition-colors duration-300"
            style={{ backgroundColor: `${colorHex}15`, color: colorHex }}
          >
            <Icon size={16} />
          </div>
        )}
      </div>
      <div className="flex items-end justify-between mt-auto">
        <div
          className={`text-2xl sm:text-3xl font-extrabold ${
            isDark ? "text-white" : "text-[#1e293b]"
          } tracking-tight truncate`}
        >
          {value}
        </div>
        {subValue && (
          <div
            className={`text-right ${
              isDark ? "text-[#8a99b5]" : "text-[#64748b]"
            }`}
          >
            <div className="text-[10px] font-bold">{subValue}</div>
            <div className="text-[8px] uppercase tracking-wider">
              {subLabel}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENTES DO COCKPIT (AGORA INTEGRADO AO FLUXO)
// ============================================================================

const MetricsTableCockpit = ({ title, index, agings, dynamicStatuses, dynamicDivisions, dataMatrix, getCellValue, formatValue, isDark }) => {
  const containerBg = isDark ? "bg-[#121620]" : "bg-white";
  const containerBorder = isDark ? "border-[#2A3441]" : "border-[#cbd5e1]";
  const headerBg = isDark ? "bg-[#ff4b4b]/10" : "bg-red-50";
  const headerBorder = isDark ? "border-[#ff4b4b]/30" : "border-red-200";
  const thBg = isDark ? "bg-[#090c10]" : "bg-[#f1f5f9]";
  const thBorder = isDark ? "border-[#1A1F26]" : "border-[#e2e8f0]";
  const thBorderRight = isDark ? "border-r-[#0B0E14]" : "border-r-white";
  const textTitle = isDark ? "text-[#ff4b4b]" : "text-red-600";
  const textTh = isDark ? "text-gray-300" : "text-slate-600";
  const textMuted = isDark ? "text-gray-400" : "text-slate-500";
  const textDarkMuted = isDark ? "text-gray-500" : "text-slate-400";
  const textTotalH = isDark ? "text-white" : "text-slate-800";
  const bgTotalV = isDark ? "bg-black/20" : "bg-slate-100/50";
  const bgTotalH = isDark ? "bg-[#000]/30" : "bg-slate-200/50";
  const glowClass = isDark ? "glow-separator-dark" : "glow-separator-light";

  return (
    <div className={`${containerBg} border ${containerBorder} rounded-lg overflow-hidden shadow-xl shrink-0 transition-colors`}>
      
      {/* Cabeçalho Horizontal no Canto Superior Esquerdo */}
      <div className={`${headerBg} border-b ${headerBorder} py-1.5 px-3 flex items-center justify-start gap-2 shrink-0`}>
        <span className="bg-[#ff4b4b] text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
          {index}
        </span>
        <h2 className={`${textTitle} font-bold text-[11px] tracking-widest whitespace-nowrap uppercase`}>
          {title}
        </h2>
      </div>

      {/* Container da Tabela com Scroll */}
      <div className="overflow-x-auto custom-scrollbar relative min-w-0">
        <table className="w-full text-center border-separate border-spacing-0 whitespace-nowrap" style={{ fontSize: "10px" }}>
          <thead>
            <tr className={`${thBg}`}>
              <th className={`py-1 px-2 border ${thBorder} ${textMuted} font-bold sticky left-0 z-30 ${thBg} w-[110px] min-w-[110px] max-w-[110px] border-r-0 border-l-0`} rowSpan={2}>
                Aging
              </th>
              <th className={`py-1 px-2 border ${thBorder} ${textMuted} font-bold sticky left-[110px] z-30 ${thBg} w-[85px] min-w-[85px] max-w-[85px] ${glowClass}`} rowSpan={2}>
                Total Geral
              </th>
              {dynamicStatuses.map((status) => (
                <th key={status} colSpan={dynamicDivisions.length + 1} className={`py-1 px-2 border ${thBorder} ${textTh} font-semibold ${thBorderRight} text-[11px]`}>
                  {status}
                </th>
              ))}
            </tr>
            <tr className={`${thBg}`}>
              {dynamicStatuses.map((status) => (
                <React.Fragment key={`${status}-divs`}>
                  {dynamicDivisions.map((div) => (
                    <th key={div} className={`py-1 px-2 border ${thBorder} ${textDarkMuted} font-medium`}>
                      {div}
                    </th>
                  ))}
                  <th className={`py-1 px-2 border ${thBorder} ${textTotalH} font-bold ${thBorderRight}`}>
                    Total
                  </th>
                </React.Fragment>
              ))}
            </tr>
          </thead>
          <tbody>
            {agings.map((aging) => {
              const style = getRowStyleCockpit(aging, isDark);
              const rowGrandTotal = dynamicStatuses.reduce((accStat, stat) => accStat + dynamicDivisions.reduce((accDiv, div) => accDiv + getCellValue(dataMatrix[aging][stat][div]), 0), 0);

              return (
                <tr key={aging} className={`${style.bg} ${style.hover} transition-colors relative`}>
                  <td className={`py-1 px-2 border ${thBorder} border-l-0 border-r-0 font-bold text-left sticky left-0 z-10 ${style.bg} ${style.text} w-[110px] min-w-[110px] max-w-[110px] truncate`}>
                    {aging}
                  </td>
                  <td className={`py-1 px-2 border ${thBorder} font-bold sticky left-[110px] z-10 ${style.bg} ${style.text} w-[85px] min-w-[85px] max-w-[85px] ${glowClass}`}>
                    {formatValue(rowGrandTotal)}
                  </td>
                  {dynamicStatuses.map((status) => (
                    <React.Fragment key={`${aging}-${status}`}>
                      {dynamicDivisions.map((div) => {
                        const val = getCellValue(dataMatrix[aging][status][div]);
                        return (
                          <td key={div} className={`py-1 px-2 border ${thBorder} ${val > 0 ? style.dataText : `${textDarkMuted} opacity-40`}`}>
                            {formatValue(val)}
                          </td>
                        );
                      })}
                      <td className={`py-1 px-2 border ${thBorder} font-bold ${bgTotalV} ${thBorderRight} ${style.text}`}>
                        {formatValue(dynamicDivisions.reduce((acc, div) => acc + getCellValue(dataMatrix[aging][status][div]), 0))}
                      </td>
                    </React.Fragment>
                  ))}
                </tr>
              );
            })}
            <tr className={`${thBg} font-bold`}>
              <td className={`py-1 px-2 border ${thBorder} border-l-0 border-r-0 sticky left-0 z-20 ${thBg} ${textTotalH} w-[110px] min-w-[110px] max-w-[110px]`}>
                Total
              </td>
              <td className={`py-1 px-2 border ${thBorder} sticky left-[110px] z-20 ${thBg} ${textTotalH} w-[85px] min-w-[85px] max-w-[85px] ${glowClass}`}>
                {formatValue(dynamicStatuses.reduce((accS, s) => accS + dynamicDivisions.reduce((accD, d) => accD + agings.reduce((accA, a) => accA + getCellValue(dataMatrix[a][s][d]), 0), 0), 0))}
              </td>
              {dynamicStatuses.map((status) => {
                const statusTotal = dynamicDivisions.reduce((accD, d) => accD + agings.reduce((accA, a) => accA + getCellValue(dataMatrix[a][status][d]), 0), 0);
                return (
                  <React.Fragment key={`total-${status}`}>
                    {dynamicDivisions.map((div) => {
                      const divTotal = agings.reduce((accA, a) => accA + getCellValue(dataMatrix[a][status][div]), 0);
                      return (
                        <td key={div} className={`py-1 px-2 border ${thBorder} ${textDarkMuted}`}>
                          {formatValue(divTotal)}
                        </td>
                      );
                    })}
                    <td className={`py-1 px-2 border ${thBorder} ${textTotalH} ${bgTotalH} ${thBorderRight}`}>
                      {formatValue(statusTotal)}
                    </td>
                  </React.Fragment>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CockpitView = ({ mainData, isDark }) => {
  const processedCockpit = useMemo(() => {
    if (!mainData || mainData.length === 0) return null;

    const sampleRow = mainData[0];
    const colCod = getColumnKeyCockpit(sampleRow, ["cód. interno", "cod. interno", "cod interno", "cod"]);
    const colAging = getColumnKeyCockpit(sampleRow, ["cockpit", "período úteis", "aging", "faixa"]);
    const colDiv = getColumnKeyCockpit(sampleRow, ["divisão", "divisao", "departamento", "brand"]);
    const colStatus = getColumnKeyCockpit(sampleRow, ["status", "situação", "situacao", "etapa"]);
    const colQtd = getColumnKeyCockpit(sampleRow, ["qtd", "quantidade"]);
    const colCusto = getColumnKeyCockpit(sampleRow, ["custo total", "custo", "valor total", "valor"]);

    if (!colCod || !colAging || !colDiv || !colStatus || !colQtd || !colCusto) {
      return { error: true };
    }

    const statusSet = new Set(BASE_STATUSES_COCKPIT);
    const divSet = new Set(BASE_DIVISIONS_COCKPIT);

    mainData.forEach((row) => {
      const s = row[colStatus]?.trim();
      const dRaw = row[colDiv]?.trim();
      if (s && normalizeCockpit(s) !== normalizeCockpit("Finalizado")) {
        let foundBase = BASE_STATUSES_COCKPIT.find((base) => normalizeCockpit(base) === normalizeCockpit(s));
        statusSet.add(foundBase || s);
      }
      if (dRaw) {
        let foundBaseDiv = BASE_DIVISIONS_COCKPIT.find((base) => normalizeCockpit(base) === normalizeCockpit(dRaw));
        divSet.add(foundBaseDiv || dRaw);
      }
    });

    const extractedStatuses = Array.from(statusSet).sort((a, b) => {
      const indexA = BASE_STATUSES_COCKPIT.indexOf(a);
      const indexB = BASE_STATUSES_COCKPIT.indexOf(b);
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      return indexA !== -1 ? -1 : 1;
    });

    const extractedDivisions = Array.from(divSet).sort((a, b) => {
      const indexA = BASE_DIVISIONS_COCKPIT.indexOf(a);
      const indexB = BASE_DIVISIONS_COCKPIT.indexOf(b);
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      return indexA !== -1 ? -1 : 1;
    });

    const matrix = {};
    AGINGS_COCKPIT.forEach((aging) => {
      matrix[aging] = {};
      extractedStatuses.forEach((status) => {
        matrix[aging][status] = {};
        extractedDivisions.forEach((div) => {
          matrix[aging][status][div] = { cods: new Set(), totalQtd: 0, totalCusto: 0 };
        });
      });
    });

    mainData.forEach((row) => {
      const cod = row[colCod]?.trim();
      const rawDivStr = row[colDiv]?.trim();
      const agingStr = row[colAging]?.trim();
      const rawStatusStr = row[colStatus]?.trim();
      
      const q = parseNumberCockpit(row[colQtd]);
      const c = parseNumberCockpit(row[colCusto]);

      let statusStr = BASE_STATUSES_COCKPIT.find((base) => normalizeCockpit(base) === normalizeCockpit(rawStatusStr)) || rawStatusStr;
      let divStr = BASE_DIVISIONS_COCKPIT.find((base) => normalizeCockpit(base) === normalizeCockpit(rawDivStr)) || rawDivStr;

      let normalizedAgingStr = normalizeCockpit(agingStr);
      let agingKey = AGINGS_COCKPIT.find((a) => normalizeCockpit(a) === normalizedAgingStr);

      if (!agingKey && normalizedAgingStr) {
        if (normalizedAgingStr.includes("maior") && normalizedAgingStr.includes("60")) agingKey = "Maior que 60 dias";
        else if (normalizedAgingStr === "60") agingKey = "Até 60 dias";
        else if (normalizedAgingStr === "30") agingKey = "Até 30 dias";
        else if (normalizedAgingStr === "20") agingKey = "Até 20 dias";
        else if (normalizedAgingStr === "10") agingKey = "Até 10 dias";
        else if (normalizedAgingStr === "5") agingKey = "Até 5 dias";
      }

      if (agingKey && matrix[agingKey]?.[statusStr]?.[divStr]) {
        const cell = matrix[agingKey][statusStr][divStr];
        if (cod) cell.cods.add(cod);
        cell.totalQtd += q;
        cell.totalCusto += c;
      }
    });

    return {
      matrix,
      dynamicStatuses: extractedStatuses,
      dynamicDivisions: extractedDivisions
    };
  }, [mainData]);

  const num = (n) => (n === 0 || !n ? "0" : n.toLocaleString("pt-BR"));
  const money = (n) => (
    n === 0 || !n 
      ? "R$ 0" 
      : n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 0 })
  );

  if (!processedCockpit) return null;

  if (processedCockpit.error) {
    return (
      <div className={`flex items-center justify-center p-8 border rounded-lg text-sm flex-1 ${isDark ? "bg-[#121620] border-red-500/30 text-red-400" : "bg-red-50 border-red-200 text-red-600"}`}>
        Erro ao carregar colunas do Cockpit. Verifique a planilha principal do Fluxo.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-1 pb-1">
      <MetricsTableCockpit
        title="COCKPIT DEVOLUÇÃO - CASOS"
        index="1"
        agings={AGINGS_COCKPIT}
        dynamicStatuses={processedCockpit.dynamicStatuses}
        dynamicDivisions={processedCockpit.dynamicDivisions}
        dataMatrix={processedCockpit.matrix}
        getCellValue={(cell) => cell?.cods.size || 0}
        formatValue={num}
        isDark={isDark}
      />
      <MetricsTableCockpit
        title="COCKPIT DEVOLUÇÃO - QUANTIDADE (QTD)"
        index="2"
        agings={AGINGS_COCKPIT}
        dynamicStatuses={processedCockpit.dynamicStatuses}
        dynamicDivisions={processedCockpit.dynamicDivisions}
        dataMatrix={processedCockpit.matrix}
        getCellValue={(cell) => cell?.totalQtd || 0}
        formatValue={num}
        isDark={isDark}
      />
      <MetricsTableCockpit
        title="COCKPIT DEVOLUÇÃO - CUSTO TOTAL"
        index="3"
        agings={AGINGS_COCKPIT}
        dynamicStatuses={processedCockpit.dynamicStatuses}
        dynamicDivisions={processedCockpit.dynamicDivisions}
        dataMatrix={processedCockpit.matrix}
        getCellValue={(cell) => cell?.totalCusto || 0}
        formatValue={money}
        isDark={isDark}
      />
    </div>
  );
};


// ============================================================================
// COMPONENTES DO PAINEL FLUXO
// ============================================================================

const FluxoKpiCard = ({
  title,
  value,
  icon: Icon,
  colorHex,
  isLarge = false,
  isDark,
}) => {
  return (
    <div
      className={`${
        isDark
          ? "bg-[#121a2b] border-[#1e2b46]/50"
          : "bg-white border-[#d6d3c4]"
      } rounded-xl p-2 flex flex-col justify-between relative shadow-sm border shrink-0 w-full lg:w-auto ${
        isLarge ? "lg:min-w-[160px]" : "lg:min-w-[140px]"
      }`}
      style={{ borderBottom: `3px solid ${colorHex}` }}
    >
      <div className="flex justify-between items-start mb-1 gap-3">
        <h3
          className={`${
            isDark ? "text-[#8a99b5]" : "text-[#64748b]"
          } text-[9px] font-bold uppercase tracking-widest`}
        >
          {title}
        </h3>
        {Icon && (
          <div
            className="p-1 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${colorHex}15`, color: colorHex }}
          >
            <Icon size={14} className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
      <div
        className={`${isLarge ? "text-xl" : "text-lg"} font-extrabold ${
          isDark ? "text-white" : "text-[#1e293b]"
        } tracking-tight truncate mt-0.5`}
      >
        {value}
      </div>
    </div>
  );
};

const FluxoTabItem = ({ icon: Icon, label, isActive, onClick, isDark }) => {
  const activeColor = isDark ? "text-[#4cd6e3]" : "text-[#0284c7]";
  const inactiveColor = isDark
    ? "text-[#64748b] hover:text-white"
    : "text-[#94a3b8] hover:text-[#1e293b]";
  const activeBg = isDark ? "bg-[#4cd6e3]" : "bg-[#0284c7]";
  const hoverBg = isDark
    ? "group-hover:bg-[#1e2b46]"
    : "group-hover:bg-[#eae5d9]";
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 pb-1.5 px-2 shrink-0 transition-all duration-300 relative group ${
        isActive ? activeColor : inactiveColor
      }`}
    >
      <Icon
        size={14}
        className={`transition-transform duration-300 ${
          isActive ? "scale-110" : "group-hover:scale-110"
        }`}
      />
      <span className="text-[9px] font-bold tracking-widest uppercase whitespace-nowrap">
        {label}
      </span>
      <div
        className={`absolute bottom-0 left-0 w-full h-[3px] rounded-t-md transition-all duration-300 ${
          isActive
            ? `${activeBg} opacity-100`
            : `bg-transparent opacity-0 ${hoverBg} group-hover:opacity-100`
        }`}
      />
    </button>
  );
};

const FilterSelectFluxo = ({
  label,
  value,
  onChange,
  options,
  defaultText,
  colorHex,
  isDark,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target))
        setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = (options || []).filter((opt) =>
    String(opt).toLowerCase().includes(searchTerm.toLowerCase())
  );
  const labelColor = isDark
    ? colorHex
    : colorHex === "#4cd6e3"
    ? "#0284c7"
    : colorHex;
  const buttonBg = hexToRgba(labelColor, isDark ? 0.15 : 0.1);
  const dropdownBg = isDark ? "#121a2b" : "#ffffff";
  const itemHoverBg = hexToRgba(labelColor, isDark ? 0.25 : 0.15);

  return (
    <div
      className="flex flex-col gap-0.5 min-w-[130px] xl:min-w-[150px] relative"
      ref={dropdownRef}
    >
      <label
        className="text-[7.5px] font-black uppercase tracking-widest flex items-center gap-1.5 mb-0.5"
        style={{ color: labelColor }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: labelColor }}
        ></span>
        {label}
      </label>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full text-[9px] font-semibold py-1.5 px-2.5 pr-6 rounded-md border transition-colors shadow-sm cursor-pointer flex items-center justify-between outline-none ${
          isOpen ? "ring-1" : ""
        }`}
        style={{
          backgroundColor: buttonBg,
          borderColor: hexToRgba(labelColor, 0.4),
          color: isDark ? "#e2e8f0" : "#1e293b",
          "--tw-ring-color": hexToRgba(labelColor, 0.5),
        }}
      >
        <span className="truncate">
          {value
            ? value.length > 20
              ? value.substring(0, 20) + "..."
              : value
            : defaultText}
        </span>
        <ArrowDown
          size={10}
          className={`absolute right-2 top-1/2 -translate-y-1/2 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          style={{ color: labelColor }}
        />
      </button>

      {isOpen && (
        <div
          className="absolute top-[100%] mt-1 left-0 w-[220px] max-h-[250px] flex flex-col rounded-lg shadow-xl z-50 overflow-hidden border"
          style={{
            backgroundColor: dropdownBg,
            borderColor: hexToRgba(labelColor, 0.3),
          }}
        >
          <div
            className="p-2 border-b"
            style={{
              borderColor: hexToRgba(labelColor, 0.2),
              backgroundColor: hexToRgba(labelColor, 0.05),
            }}
          >
            <div className="relative flex items-center">
              <Search
                size={10}
                className="absolute left-2"
                style={{ color: labelColor }}
              />
              <input
                type="text"
                autoFocus
                placeholder="Pesquisar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-[10px] pl-6 pr-2 py-1 outline-none font-medium"
                style={{ color: isDark ? "#e2e8f0" : "#1e293b" }}
              />
            </div>
          </div>
          <div className="overflow-y-auto custom-scrollbar flex-1 py-1">
            <div
              className="px-3 py-2 text-[9px] font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: !value ? itemHoverBg : "transparent",
                color: isDark ? "#cbd5e1" : "#475569",
              }}
              onMouseEnter={(e) =>
                (e.target.style.backgroundColor = itemHoverBg)
              }
              onMouseLeave={(e) =>
                (e.target.style.backgroundColor = !value
                  ? itemHoverBg
                  : "transparent")
              }
              onClick={() => {
                onChange(null);
                setIsOpen(false);
                setSearchTerm("");
              }}
            >
              {defaultText}
            </div>
            {filteredOptions.map((opt) => (
              <div
                key={opt}
                className="px-3 py-2 text-[9px] font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: value === opt ? itemHoverBg : "transparent",
                  color: isDark ? "#e2e8f0" : "#1e293b",
                }}
                onMouseEnter={(e) =>
                  (e.target.style.backgroundColor = itemHoverBg)
                }
                onMouseLeave={(e) =>
                  (e.target.style.backgroundColor =
                    value === opt ? itemHoverBg : "transparent")
                }
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
              >
                {opt}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const FluxoDataTable = ({
  data,
  tableCols,
  highlightCol,
  isFullWidth = false,
  headerTitle = null,
  isAlertTable = false,
  isDark,
}) => {
  let containerBorderStr = isDark ? "border-[#1e2b46]" : "border-[#d6d3c4]";
  let headerTextStr = isDark ? "text-[#4cd6e3]" : "text-[#0284c7]";
  let headerBgStr = isDark ? "bg-[#1e2b46]/40" : "bg-[#eae5d9]";
  let headerBorderStr = isDark ? "border-[#4cd6e3]" : "border-[#0284c7]";

  if (isAlertTable) {
    if (data.length > 0) {
      containerBorderStr = isDark
        ? "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
        : "border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.15)]";
      headerTextStr = isDark ? "text-red-400" : "text-red-600";
      headerBgStr = isDark ? "bg-red-500/10" : "bg-red-100";
      headerBorderStr = isDark ? "border-red-500/50" : "border-red-400";
    } else {
      containerBorderStr = isDark
        ? "border-emerald-500/50"
        : "border-emerald-400";
      headerTextStr = isDark ? "text-emerald-400" : "text-emerald-600";
      headerBgStr = isDark ? "bg-emerald-500/10" : "bg-emerald-100";
      headerBorderStr = isDark ? "border-emerald-500/50" : "border-emerald-400";
    }
  }

  const thBg = isDark ? "bg-[#080c16]" : "bg-[#f4f1ea]";
  const tdBg = isDark ? "bg-[#121a2b]" : "bg-white";
  const trHover = isDark
    ? "group-hover:bg-[#1e2b46]/40"
    : "group-hover:bg-[#f9f8f6]";
  const tdBorder = isDark ? "border-[#1e2b46]/20" : "border-[#d6d3c4]/50";

  return (
    <div
      className={`${
        isDark ? "bg-[#121a2b]" : "bg-white"
      } rounded-xl border ${containerBorderStr} overflow-hidden shadow-sm flex flex-col h-full ${
        isFullWidth ? "col-span-full" : ""
      } transition-all duration-300`}
    >
      {headerTitle && (
        <div
          className={`py-1.5 px-2 text-[9px] md:text-[10px] font-extrabold text-center uppercase tracking-widest ${headerTextStr} ${headerBgStr} border-b-2 ${headerBorderStr} shrink-0 transition-colors duration-300`}
        >
          {headerTitle}
        </div>
      )}
      <div
        className={`overflow-x-auto overflow-y-auto custom-scrollbar flex-1 min-h-0 ${thBg}`}
      >
        <table className="w-full text-left border-collapse relative">
          <thead className={`sticky top-0 z-10 shadow-sm ${thBg}`}>
            <tr>
              <th
                className={`px-2 py-1.5 text-[8.5px] font-bold ${
                  isDark ? "text-[#8a99b5]" : "text-[#64748b]"
                } uppercase tracking-wider border-b ${
                  isDark ? "border-[#1e2b46]" : "border-[#d6d3c4]"
                } w-6 text-center ${thBg}`}
              >
                #
              </th>
              {tableCols.map((col, i) => {
                const displayName = col.replace(/ \(\d+\)$/, "");
                const isHighlighted = highlightCol && col === highlightCol;
                const activeThColor = isDark
                  ? "text-[#f87171]"
                  : "text-[#dc2626]";
                const inactiveThColor = isDark
                  ? "text-[#8a99b5]"
                  : "text-[#64748b]";
                const isFornecedor =
                  col.toUpperCase().includes("FORNECEDOR") ||
                  col.toUpperCase().includes("NOME");
                return (
                  <th
                    key={i}
                    className={`px-2 py-1.5 text-[8.5px] font-bold uppercase tracking-wider border-b ${
                      isDark ? "border-[#1e2b46]" : "border-[#d6d3c4]"
                    } whitespace-nowrap ${thBg} ${
                      isHighlighted ? activeThColor : inactiveThColor
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1 ${
                        isFornecedor ? "justify-start" : "justify-center"
                      }`}
                    >
                      {displayName}
                      {isHighlighted && <ArrowDown size={10} />}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr key={rowIndex} className="group">
                  <td
                    className={`px-2 py-1.5 text-[9px] ${
                      isDark ? "text-[#64748b]" : "text-[#94a3b8]"
                    } font-medium text-center border-r border-b ${tdBorder} ${tdBg} ${trHover} transition-colors`}
                  >
                    {rowIndex + 1}
                  </td>
                  {tableCols.map((col, colIndex) => {
                    const val = row[col];
                    const isValor =
                      col.toUpperCase().includes("VALOR") ||
                      col.toUpperCase().includes("CUSTO") ||
                      (val && String(val).includes("R$"));
                    const isStatus =
                      col.toUpperCase().includes("STATUS") ||
                      col.toUpperCase().includes("FASE");
                    const isFornecedor =
                      col.toUpperCase().includes("FORNECEDOR") ||
                      col.toUpperCase().includes("NOME");
                    const statusClass =
                      isStatus && String(val).toUpperCase().includes("FORA")
                        ? isDark
                          ? "bg-red-500/10 text-red-400 border-red-500/20"
                          : "bg-red-100 text-red-600 border-red-200"
                        : isStatus &&
                          String(val).toUpperCase().includes("NO PRAZO")
                        ? isDark
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-emerald-100 text-emerald-600 border-emerald-200"
                        : isDark
                        ? "bg-[#1e2b46] text-[#8a99b5] border-transparent"
                        : "bg-[#f4f1ea] text-[#64748b] border-transparent";
                    return (
                      <td
                        key={colIndex}
                        className={`px-2 py-1.5 text-[9.5px] border-b ${
                          isDark ? "border-[#1e2b46]/50" : "border-[#d6d3c4]/50"
                        } ${tdBg} ${trHover} transition-colors ${
                          isFornecedor
                            ? "text-left max-w-[100px] 2xl:max-w-[140px] truncate"
                            : "text-center whitespace-nowrap"
                        }`}
                        title={isFornecedor ? val : undefined}
                      >
                        {isValor ? (
                          <span
                            className={`font-medium ${
                              isDark ? "text-white" : "text-[#1e293b]"
                            }`}
                          >
                            {val}
                          </span>
                        ) : isStatus ? (
                          <span
                            className={`text-[8px] font-bold px-1.5 py-0.5 rounded border ${statusClass}`}
                          >
                            {val}
                          </span>
                        ) : (
                          <span
                            className={
                              isDark ? "text-gray-300" : "text-[#4b5563]"
                            }
                          >
                            {val}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={tableCols.length + 1}
                  className={`px-6 py-6 text-center ${tdBg}`}
                >
                  {isAlertTable ? (
                    <div
                      className={`flex flex-col items-center justify-center ${
                        isDark ? "text-emerald-500/70" : "text-emerald-600/70"
                      }`}
                    >
                      <CheckCircle size={20} className="mb-2 opacity-60" />
                      <span className="font-semibold text-[9.5px] uppercase tracking-wider">
                        Nenhum erro encontrado
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`flex flex-col items-center justify-center ${
                        isDark ? "text-[#64748b]" : "text-[#94a3b8]"
                      }`}
                    >
                      <Database size={18} className="mb-2 opacity-30" />
                      <span className="text-[9.5px]">Nenhum dado</span>
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const FluxoParetoChart = ({ title, data, barColor, isDark }) => {
  if (!data || data.length === 0) return null;
  const top10 = data.slice(0, 10);
  const total = top10.reduce((sum, d) => sum + d.value, 0);
  let runningSum = 0;
  const chartData = top10.map((d) => {
    runningSum += d.value;
    return {
      label: String(d.label || "N/A"),
      value: d.value,
      cumPercent: total > 0 ? (runningSum / total) * 100 : 0,
    };
  });
  const maxBarValue = Math.max(...chartData.map((d) => d.value)) * 1.2 || 1;

  const viewBoxWidth = 800;
  const viewBoxHeight = 145;
  const padTop = 15;
  const padBottom = 22;
  const padLeft = 12;
  const padRight = 12;
  const plotWidth = viewBoxWidth - padLeft - padRight;
  const plotHeight = viewBoxHeight - padTop - padBottom;
  const stepX = plotWidth / chartData.length;
  const barWidth = stepX * 0.85;

  const headerTextStr = isDark ? "text-[#4cd6e3]" : "text-[#0284c7]";
  const headerBgStr = isDark ? "bg-[#1e2b46]/40" : "bg-[#eae5d9]";
  const headerBorderStr = isDark ? "border-[#4cd6e3]" : "border-[#0284c7]";
  const chartBg = isDark ? "bg-[#080c16]" : "bg-[#f4f1ea]";
  const gridStroke = isDark ? "#1e2b46" : "#d6d3c4";
  const valFill = isDark ? "#e2e8f0" : "#1e293b";
  const labelFill = isDark ? "#8a99b5" : "#64748b";
  const lineStroke = isDark ? "#4cd6e3" : "#0284c7";
  const circleFill = isDark ? "#080c16" : "#f4f1ea";
  const gradId = `grad-${title.replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div
      className={`${
        isDark ? "bg-[#121a2b] border-[#1e2b46]" : "bg-white border-[#d6d3c4]"
      } rounded-xl border shadow-sm flex flex-col w-full h-full transition-colors duration-300`}
    >
      <div
        className={`py-1.5 px-2 text-[10px] font-extrabold text-center uppercase tracking-widest ${headerTextStr} ${headerBgStr} border-b-2 ${headerBorderStr} shrink-0`}
      >
        {title}
      </div>
      <div
        className={`p-1 flex-1 flex items-end justify-center rounded-b-xl overflow-hidden ${chartBg}`}
      >
        <svg
          viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
          className="w-full h-full drop-shadow-sm"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={barColor}
                stopOpacity={isDark ? "0.95" : "0.85"}
              />
              <stop
                offset="100%"
                stopColor={barColor}
                stopOpacity={isDark ? "0.05" : "0.15"}
              />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <line
              key={`grid-${tick}`}
              x1={padLeft}
              y1={padTop + plotHeight * tick}
              x2={viewBoxWidth - padRight}
              y2={padTop + plotHeight * tick}
              stroke={gridStroke}
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}
          {chartData.map((d, i) => {
            const centerX = padLeft + i * stepX + stepX / 2;
            const barX = centerX - barWidth / 2;
            const barH = (d.value / maxBarValue) * plotHeight;
            const barY = padTop + plotHeight - barH;
            return (
              <g key={`bar-${i}`}>
                <rect
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={barH}
                  fill={`url(#${gradId})`}
                  className="hover:opacity-100 transition-all duration-300 cursor-pointer"
                  rx="3"
                  ry="3"
                >
                  <title>
                    {d.label}: {d.value} ({d.cumPercent.toFixed(1)}%)
                  </title>
                </rect>
                <text
                  x={centerX}
                  y={barY - 4}
                  fill={valFill}
                  fontSize="12"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {d.value}
                </text>
                <text
                  x={centerX}
                  y={padTop + plotHeight + 10}
                  fill={labelFill}
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="uppercase pointer-events-none"
                >
                  <tspan x={centerX} dy="0">
                    {d.label.substring(0, 14)}
                  </tspan>
                  {d.label.length > 14 && (
                    <tspan x={centerX} dy="9">
                      {d.label.substring(14, 26) +
                        (d.label.length > 26 ? "..." : "")}
                    </tspan>
                  )}
                </text>
              </g>
            );
          })}
          <polyline
            points={chartData
              .map((d, i) => {
                const centerX = padLeft + i * stepX + stepX / 2;
                const lineY =
                  padTop + plotHeight - (d.cumPercent / 100) * plotHeight;
                return `${centerX},${lineY}`;
              })
              .join(" ")}
            fill="none"
            stroke={lineStroke}
            strokeWidth="2.5"
          />
          {chartData.map((d, i) => {
            const centerX = padLeft + i * stepX + stepX / 2;
            const lineY =
              padTop + plotHeight - (d.cumPercent / 100) * plotHeight;
            return (
              <g key={`point-${i}`}>
                <circle
                  cx={centerX}
                  cy={lineY}
                  r="4"
                  fill={circleFill}
                  stroke={lineStroke}
                  strokeWidth="2"
                />
                <text
                  x={centerX}
                  y={lineY - 6}
                  fill={lineStroke}
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {d.cumPercent.toFixed(0)}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

function FluxoDashboard({ isDark, setIsDark, globalTab, setGlobalTab }) {
  const [mainData, setMainData] = useState([]);
  const [adjustmentsData, setAdjustmentsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("SEM CONTATO");
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [selectedFornecedor, setSelectedFornecedor] = useState(null);
  const [selectedTipoMaterial, setSelectedTipoMaterial] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchData = useCallback(async (isAuto = false) => {
    try {
      if (!isAuto) setLoading(true);
      setIsRefreshing(true);
      const [resMain, resAjustes] = await Promise.all([
        fetch(FLUXO_MAIN_URL),
        fetch(FLUXO_AJUSTES_URL),
      ]);
      const processResponse = async (res) => {
        if (!res.ok) throw new Error("Erro na conexão");
        const text = await res.text();
        const rows = parseCSVFluxo(text);
        if (rows.length < 2) return [];
        const rawHeaders = rows[0].map((h) => h.trim());
        const uniqueHeaders = [];
        rawHeaders.forEach((h, i) => {
          let baseName = h || `__empty_${i}`;
          let finalName = baseName;
          let counter = 1;
          while (uniqueHeaders.includes(finalName)) {
            finalName = `${baseName} (${counter})`;
            counter++;
          }
          uniqueHeaders.push(finalName);
        });
        return rows
          .slice(1)
          .filter((row) => row.some((cell) => cell && cell.trim() !== ""))
          .map((row) => {
            let obj = {};
            uniqueHeaders.forEach((header, index) => {
              obj[header] = row[index] ? row[index].trim() : "";
            });
            return obj;
          });
      };
      const [dataM, dataA] = await Promise.all([
        processResponse(resMain),
        processResponse(resAjustes),
      ]);
      setMainData(dataM);
      setAdjustmentsData(dataA);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setTimeout(() => setIsRefreshing(false), 500);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(true), 3600000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // COCKPIT adicionado antes de "AJUSTES PLANILHA"
  const tabsConfig = [
    { id: "SEM CONTATO", label: "SEM CONTATO", icon: Smartphone },
    { id: "NOTIFICAR", label: "NOTIFICAR", icon: Bell },
    { id: "EM CONTATO", label: "EM CONTATO", icon: Phone },
    { id: "PENDENTE MIGO", label: "PENDENTE MIGO", icon: Hourglass },
    { id: "GERAR MIGO", label: "GERAR MIGO", icon: Settings },
    {
      id: "SOLICITAÇÃO FISCAL",
      label: "SOLICITAÇÃO FISCAL",
      icon: AlertCircle,
    },
    { id: "EMISSÃO FISCAL", label: "EMISSÃO FISCAL", icon: FileText },
    { id: "COLETA PENDENTE", label: "COLETA PENDENTE", icon: Truck },
    { id: "COCKPIT", label: "COCKPIT", icon: LayoutDashboard },
    { id: "AJUSTES PLANILHA", label: "AJUSTES PLANILHA", icon: ClipboardEdit },
  ];

  const processed = useMemo(() => {
    const isAjustesTab = activeTab === "AJUSTES PLANILHA";
    const isCockpitTab = activeTab === "COCKPIT";
    
    if (isCockpitTab) {
      return { tables: [], kpisFora: {}, kpisNo: {} }; // Cockpit tem view própria
    }
    
    if (isAjustesTab) {
      if (!adjustmentsData.length)
        return {
          tables: [],
          periodosUnicos: [],
          fornecedoresUnicos: [],
          tiposMaterialUnicos: [],
          paretoSortedByItens: [],
          paretoSortedBySla: [],
          paretoNoPrazoSortedByItens: [],
          paretoNoPrazoSortedBySla: [],
        };
      const cols = Object.keys(adjustmentsData[0]);
      const tables = [];
      let currentCols = [];
      const titles = [
        "Erro de datas",
        "Código interno sem data de inserção",
        "Código interno sem material",
        "Notas fiscais sem Código interno",
      ];
      let titleIdx = 0;
      cols.forEach((col) => {
        if (col.startsWith("__empty_")) {
          if (currentCols.length > 0) {
            tables.push({
              title: titles[titleIdx++] || `Código interno sem quantidade`,
              cols: currentCols,
            });
            currentCols = [];
          }
        } else {
          currentCols.push(col);
        }
      });
      if (currentCols.length > 0)
        tables.push({
          title: titles[titleIdx++] || `Código interno sem quantidade`,
          cols: currentCols,
        });
      const finalTables = tables.map((t) => {
        const tData = adjustmentsData
          .map((row) => {
            const newRow = {};
            t.cols.forEach((c) => (newRow[c] = row[c]));
            return newRow;
          })
          .filter((row) => {
            return t.cols.some((c) => row[c] && String(row[c]).trim() !== "");
          });
        return { ...t, data: tData };
      });
      return {
        tables: finalTables,
        dataSortedByItens: [],
        dataSortedBySla: [],
        dataNoPrazo: [],
        paretoSortedByItens: [],
        paretoSortedBySla: [],
        paretoNoPrazoSortedByItens: [],
        paretoNoPrazoSortedBySla: [],
        kpisFora: { f: 0, i: 0, v: 0 },
        kpisNo: { f: 0, i: 0, v: 0 },
        tableCols: [],
        periodosUnicos: [],
        fornecedoresUnicos: [],
        tiposMaterialUnicos: [],
      };
    }
    const sourceData = mainData;
    if (!sourceData.length)
      return {
        filteredData: [],
        dataSortedByItens: [],
        dataSortedBySla: [],
        dataNoPrazo: [],
        paretoSortedByItens: [],
        paretoSortedBySla: [],
        paretoNoPrazoSortedByItens: [],
        paretoNoPrazoSortedBySla: [],
        kpisFora: { f: 0, i: 0, v: 0 },
        kpisNo: { f: 0, i: 0, v: 0 },
        tableCols: [],
        periodosUnicos: [],
        fornecedoresUnicos: [],
        tiposMaterialUnicos: [],
        tables: null,
      };

    const headers = Object.keys(sourceData[0]);
    let colFase =
      headers.find((h) => /status|fase|etapa/i.test(h)) || headers[0];
    const colFornecedor =
      headers.find((h) => /^FORNECEDOR|NOME/i.test(h)) || headers[0];
    const foundItens = headers.find((h) => /^QTD|QUANTIDADE|ITENS/i.test(h));
    const foundValor = headers.find((h) => /^CUSTO TOTAL|VALOR/i.test(h));
    const foundSla = headers.find((h) => /^SLA TOTAL|SLA/i.test(h));
    const colStatusSla = headers.find((h) => /^STATUS SLA/i.test(h));
    const colPeriodo = headers.find((h) => /per[ií]odo/i.test(h));
    const colMaterial =
      headers.find((h) => /^tipo material/i.test(h)) ||
      headers.find((h) => /material|tipo/i.test(h));

    let tabData = sourceData.filter(
      (row) =>
        String(row[colFase]).toUpperCase().includes(activeTab) ||
        (activeTab === "COLETA PENDENTE" &&
          String(row[colFase]).toUpperCase().includes("COLETAS PENDENTES")) ||
        (activeTab === "SOLICITAÇÃO FISCAL" &&
          String(row[colFase]).toUpperCase().includes("EMITIR NOTA"))
    );
    let fData = tabData.filter(
      (r) =>
        r[colFornecedor] &&
        String(r[colFornecedor]).trim() !== "" &&
        String(r[colFornecedor]).trim() !== "-"
    );

    const pUnicos = colPeriodo
      ? [...new Set(fData.map((r) => r[colPeriodo]))]
          .filter((p) => p && p.trim() !== "")
          .sort()
      : [];
    const fUnicos = [...new Set(fData.map((r) => r[colFornecedor]))]
      .filter((f) => f && f.trim() !== "-" && f.trim() !== "")
      .sort();
    const mUnicos = colMaterial
      ? [...new Set(fData.map((r) => r[colMaterial]))]
          .filter((m) => m && m.trim() !== "")
          .sort()
      : [];

    let globalData = fData;
    if (selectedPeriod)
      globalData = globalData.filter((r) => r[colPeriodo] === selectedPeriod);
    if (selectedTipoMaterial && colMaterial)
      globalData = globalData.filter(
        (r) =>
          String(r[colMaterial]).toUpperCase() ===
          String(selectedTipoMaterial).toUpperCase()
      );

    const groupedMap = new Map();
    globalData.forEach((r) => {
      const fName = String(r[colFornecedor]).trim();
      if (!groupedMap.has(fName)) {
        const clone = { ...r };
        clone["_rawItens"] = foundItens ? parseInt(r[foundItens]) || 0 : 0;
        clone["_rawValor"] = foundValor ? parseCurrency(r[foundValor]) : 0;
        clone["_rawSla"] = foundSla ? parseInt(r[foundSla]) || 0 : 0;
        groupedMap.set(fName, clone);
      } else {
        const existing = groupedMap.get(fName);
        if (foundItens) existing["_rawItens"] += parseInt(r[foundItens]) || 0;
        if (foundValor) existing["_rawValor"] += parseCurrency(r[foundValor]);
        if (foundSla)
          existing["_rawSla"] = Math.max(
            existing["_rawSla"],
            parseInt(r[foundSla]) || 0
          );
      }
    });

    let groupedGlobalData = Array.from(groupedMap.values()).map((r) => {
      if (foundItens) r[foundItens] = r["_rawItens"];
      if (foundValor) r[foundValor] = formatBRL(r["_rawValor"]);
      if (foundSla) r[foundSla] = r["_rawSla"];
      return r;
    });

    const globalDataFora = groupedGlobalData.filter((r) =>
      String(r[colStatusSla] || "")
        .toUpperCase()
        .includes("FORA")
    );
    const paretoSortedByItens = [...globalDataFora].sort(
      (a, b) => (parseInt(b[foundItens]) || 0) - (parseInt(a[foundItens]) || 0)
    );
    const paretoSortedBySla = [...globalDataFora].sort(
      (a, b) => (parseInt(b[foundSla]) || 0) - (parseInt(a[foundSla]) || 0)
    );
    const globalDataNoPrazo = groupedGlobalData.filter((r) => {
      const s = String(r[colStatusSla] || "").toUpperCase();
      return s.includes("NO PRAZO") && !s.includes("FORA");
    });
    const paretoNoPrazoSortedByItens = [...globalDataNoPrazo].sort(
      (a, b) => (parseInt(b[foundItens]) || 0) - (parseInt(a[foundItens]) || 0)
    );
    const paretoNoPrazoSortedBySla = [...globalDataNoPrazo].sort(
      (a, b) => (parseInt(b[foundSla]) || 0) - (parseInt(a[foundSla]) || 0)
    );

    let tableData = groupedGlobalData;
    if (selectedFornecedor)
      tableData = tableData.filter(
        (r) => r[colFornecedor] === selectedFornecedor
      );

    const dataFora = tableData.filter((r) =>
      String(r[colStatusSla] || "")
        .toUpperCase()
        .includes("FORA")
    );
    const dataNo = tableData.filter((r) =>
      String(r[colStatusSla] || "")
        .toUpperCase()
        .includes("NO PRAZO")
    );

    const kpisFora = {
      f: dataFora.length,
      i: dataFora.reduce(
        (acc, curr) => acc + (parseInt(curr[foundItens]) || 0),
        0
      ),
      v: dataFora.reduce(
        (acc, curr) => acc + parseCurrency(curr[foundValor]),
        0
      ),
    };
    const kpisNo = {
      f: dataNo.length,
      i: dataNo.reduce(
        (acc, curr) => acc + (parseInt(curr[foundItens]) || 0),
        0
      ),
      v: dataNo.reduce((acc, curr) => acc + parseCurrency(curr[foundValor]), 0),
    };

    const targetRegexes = [
      /^FORNECEDOR|NOME/i,
      /^QTD|QUANTIDADE|ITENS/i,
      /^CUSTO TOTAL|VALOR/i,
      /^STATUS SLA/i,
      /^SLA TOTAL|SLA/i,
    ];
    let selectedCols = [];
    targetRegexes.forEach((regex) => {
      const found = headers.find(
        (h) => regex.test(h) && !selectedCols.includes(h)
      );
      if (found) selectedCols.push(found);
    });

    return {
      filteredData: tableData,
      dataSortedByItens: [...dataFora].sort(
        (a, b) =>
          (parseInt(b[foundItens]) || 0) - (parseInt(a[foundItens]) || 0)
      ),
      dataSortedBySla: [...dataFora].sort(
        (a, b) => (parseInt(b[foundSla]) || 0) - (parseInt(a[foundSla]) || 0)
      ),
      dataNoPrazo: dataNo.sort(
        (a, b) => (parseInt(b[foundSla]) || 0) - (parseInt(a[foundSla]) || 0)
      ),
      paretoSortedByItens,
      paretoSortedBySla,
      paretoNoPrazoSortedByItens,
      paretoNoPrazoSortedBySla,
      kpisFora,
      kpisNo,
      tableCols: selectedCols,
      tables: null,
      colItens: foundItens,
      colSla: foundSla,
      colFornecedor,
      periodosUnicos: pUnicos,
      fornecedoresUnicos: fUnicos,
      tiposMaterialUnicos: mUnicos,
    };
  }, [
    mainData,
    adjustmentsData,
    activeTab,
    selectedPeriod,
    selectedFornecedor,
    selectedTipoMaterial,
  ]);

  const hasFilters = Boolean(
    selectedPeriod || selectedFornecedor || selectedTipoMaterial
  );
  const handleClearFilters = useCallback(() => {
    setSelectedPeriod(null);
    setSelectedFornecedor(null);
    setSelectedTipoMaterial(null);
  }, []);

  if (loading && !isRefreshing)
    return (
      <div
        className={`h-full w-full flex flex-col items-center justify-center text-[#4cd6e3] ${
          isDark ? "bg-[#080c16]" : "bg-[#f4f1ea]"
        }`}
      >
        <Database size={48} className="animate-bounce mb-4" />
        <span className="font-bold tracking-widest text-sm uppercase">
          Carregando Painel...
        </span>
      </div>
    );

  return (
    <div className={`h-full w-full flex flex-col`}>
      {/* HEADER COMPRIMIDO COM FILTROS */}
      <header
        className={`flex flex-col xl:flex-row justify-between items-center px-3 py-1.5 shrink-0 z-30 shadow-sm gap-2 xl:gap-4 border-b relative ${
          isDark ? "bg-[#121a2b] border-[#1e2b46]" : "bg-white border-[#d6d3c4]"
        }`}
      >
        {/* Esquerda: Logo */}
        <div className="flex items-center gap-2.5 shrink-0 w-full xl:w-auto justify-start">
          <div
            className={`p-1.5 rounded-lg border ${
              isDark
                ? "bg-[#4cd6e3]/10 text-[#4cd6e3] border-[#4cd6e3]/30 shadow-[0_0_10px_rgba(76,214,227,0.15)]"
                : "bg-[#0284c7]/10 text-[#0284c7] border-[#0284c7]/30 shadow-[0_0_10px_rgba(2,132,199,0.1)]"
            }`}
          >
            <RefreshCcw size={16} className="transform -scale-x-100" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-extrabold text-lg leading-none tracking-wide font-sans">
              DEVOLUÇÃO
            </h1>
            <span
              className={`text-[7.5px] font-bold tracking-widest uppercase mt-0.5 ${
                isDark ? "text-[#8a99b5]" : "text-[#64748b]"
              }`}
            >
              PAINEL DE FLUXO
            </span>
          </div>
        </div>

        {/* CENTRO: Alternador de Abas */}
        <div className="xl:absolute xl:left-1/2 xl:transform xl:-translate-x-1/2 flex items-center justify-center w-full xl:w-auto mt-2 xl:mt-0 z-10">
          <GlobalTabSwitcher
            globalTab={globalTab}
            setGlobalTab={setGlobalTab}
            isDark={isDark}
          />
        </div>

        {/* Direita: Dark Mode, Info e Atualizar */}
        <div className="flex items-center gap-3 shrink-0 w-full xl:w-auto justify-end">
          <button
            onClick={() => setIsDark(!isDark)}
            title="Alternar Tema"
            className={`p-1.5 rounded-lg border transition-all ${
              isDark
                ? "bg-[#080c16] border-[#1e2b46] text-[#e2e8f0] hover:bg-[#1e2b46]/50"
                : "bg-[#f4f1ea] border-[#d6d3c4] text-[#1e293b] hover:bg-[#eae5d9]"
            }`}
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <div className="text-right mr-1 hidden sm:block">
            <div
              className={`text-[7px] tracking-widest uppercase font-bold flex items-center justify-end gap-1 mb-0.5 ${
                isDark ? "text-[#8a99b5]" : "text-[#64748b]"
              }`}
            >
              {isRefreshing ? "Sincronizando..." : "Última Atualização"}
              {isRefreshing && (
                <span
                  className={`w-1 h-1 rounded-full animate-ping ${
                    isDark ? "bg-[#4cd6e3]" : "bg-[#0284c7]"
                  }`}
                ></span>
              )}
            </div>
            <div className="text-[8px] font-semibold tracking-wider">
              {lastUpdated.toLocaleDateString("pt-BR")} às{" "}
              {lastUpdated.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
          <button
            onClick={() => fetchData(false)}
            disabled={isRefreshing}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all shadow-sm ${
              isDark
                ? "bg-[#080c16] hover:bg-[#1e2b46] text-[#4cd6e3] border-[#4cd6e3]/30"
                : "bg-[#f4f1ea] hover:bg-[#eae5d9] text-[#0284c7] border-[#0284c7]/30"
            } ${isRefreshing ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <RefreshCcw
              size={12}
              className={isRefreshing ? "animate-spin" : ""}
            />
            <span className="text-[9px] font-bold uppercase tracking-wider hidden lg:inline">
              Atualizar
            </span>
          </button>
        </div>
      </header>

      <main
        className={`flex-1 p-2 w-full flex flex-col min-h-0 overflow-hidden transition-colors duration-500`}
      >
        <div
          className={`flex flex-col lg:flex-row justify-between items-end border-b pb-1 mb-1.5 shrink-0 gap-2 ${
            isDark ? "border-[#1e2b46]" : "border-[#d6d3c4]"
          }`}
        >
          <div
            className={`flex items-center gap-2 border-l-4 pl-2 shrink-0 ${
              isDark ? "border-[#4cd6e3]" : "border-[#0284c7]"
            }`}
          >
            <h2 className="text-lg font-extrabold tracking-tighter uppercase leading-none">
              {activeTab}
            </h2>
          </div>

          <div className="flex justify-start lg:justify-center gap-1 md:gap-2 overflow-x-auto custom-scrollbar flex-1 w-full px-2">
            {tabsConfig.map((tab) => (
              <FluxoTabItem
                key={tab.id}
                icon={tab.icon}
                label={tab.label}
                isActive={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                isDark={isDark}
              />
            ))}
          </div>
        </div>

        {activeTab !== "AJUSTES PLANILHA" && activeTab !== "COCKPIT" && (
          <div className="flex flex-col xl:flex-row justify-between items-end gap-2 xl:gap-3 mb-1.5 shrink-0 relative z-40">
            <div className="flex flex-col gap-1 flex-1 w-full">
              <div className="flex items-center gap-1 px-1">
                <AlertCircle size={12} className="text-[#ef4444]" />
                <span className="text-[9px] text-[#ef4444] font-black uppercase tracking-widest leading-none mt-0.5">
                  Fora do Prazo
                </span>
              </div>
              <div className="flex flex-col lg:flex-row gap-2">
                <FluxoKpiCard
                  title="Fornecedores"
                  value={processed.kpisFora.f}
                  icon={Box}
                  colorHex="#ef4444"
                  isDark={isDark}
                />
                <FluxoKpiCard
                  title="Qtd. Itens"
                  value={processed.kpisFora.i}
                  icon={Tag}
                  colorHex="#f97316"
                  isDark={isDark}
                />
                <FluxoKpiCard
                  title="Valor Total"
                  value={formatBRL(processed.kpisFora.v)}
                  icon={DollarSign}
                  colorHex="#f43f5e"
                  isDark={isDark}
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center flex-1 w-full z-50 pb-0.5">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <FilterSelectFluxo
                  label="PERÍODO"
                  options={processed.periodosUnicos}
                  value={selectedPeriod}
                  onChange={setSelectedPeriod}
                  defaultText="Todos"
                  colorHex={isDark ? "#3b82f6" : "#2563eb"}
                  isDark={isDark}
                />
                <FilterSelectFluxo
                  label="FORNECEDOR"
                  options={processed.fornecedoresUnicos}
                  value={selectedFornecedor}
                  onChange={setSelectedFornecedor}
                  defaultText="Todos"
                  colorHex={isDark ? "#8b5cf6" : "#7c3aed"}
                  isDark={isDark}
                />
                <FilterSelectFluxo
                  label="TIPO DE MATERIAL"
                  options={processed.tiposMaterialUnicos}
                  value={selectedTipoMaterial}
                  onChange={setSelectedTipoMaterial}
                  defaultText="Todos"
                  colorHex={isDark ? "#10b981" : "#059669"}
                  isDark={isDark}
                />

                <button
                  onClick={handleClearFilters}
                  disabled={!hasFilters}
                  className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-[8.5px] font-bold tracking-wider uppercase transition-all shrink-0 mt-3 ${
                    hasFilters
                      ? isDark
                        ? "text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20"
                        : "text-red-600 bg-red-100 hover:bg-red-200 border border-red-200"
                      : isDark
                      ? "text-[#64748b] bg-[#080c16] border border-[#1e2b46] cursor-not-allowed"
                      : "text-[#94a3b8] bg-[#f4f1ea] border border-[#d6d3c4] cursor-not-allowed"
                  }`}
                >
                  <X size={10} /> Limpar
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1 flex-1 w-full xl:items-end">
              <div className="flex items-center xl:justify-end gap-1 px-1">
                <CheckCircle size={12} className="text-[#10b981]" />
                <span className="text-[9px] text-[#10b981] font-black uppercase tracking-widest leading-none mt-0.5">
                  No Prazo
                </span>
              </div>
              <div className="flex flex-col lg:flex-row gap-2 xl:justify-end w-full">
                <FluxoKpiCard
                  title="Fornecedores"
                  value={processed.kpisNo.f}
                  icon={Box}
                  colorHex="#10b981"
                  isLarge={true}
                  isDark={isDark}
                />
                <FluxoKpiCard
                  title="Qtd. Itens"
                  value={processed.kpisNo.i}
                  icon={Tag}
                  colorHex="#14b8a6"
                  isLarge={true}
                  isDark={isDark}
                />
                <FluxoKpiCard
                  title="Valor Total"
                  value={formatBRL(processed.kpisNo.v)}
                  icon={DollarSign}
                  colorHex="#22c55e"
                  isLarge={true}
                  isDark={isDark}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col min-h-0 gap-2 mt-1">
          {activeTab === "COCKPIT" ? (
            <CockpitView mainData={mainData} isDark={isDark} />
          ) : activeTab === "AJUSTES PLANILHA" ? (
            <div className="flex-[1.5] 2xl:flex-[2] min-h-[100px] grid gap-2 auto-rows-fr grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {processed.tables?.map((t, idx) => (
                <FluxoDataTable
                  key={idx}
                  data={t.data}
                  tableCols={t.cols}
                  headerTitle={t.title}
                  isAlertTable={true}
                  isDark={isDark}
                />
              ))}
            </div>
          ) : (
            <>
              <div className="flex-[1.5] 2xl:flex-[2] min-h-[100px] grid gap-2 auto-rows-fr grid-cols-1 lg:grid-cols-3">
                <FluxoDataTable
                  data={processed.dataSortedByItens}
                  tableCols={processed.tableCols}
                  highlightCol={processed.colItens || "QTD"}
                  headerTitle="TABELA DE FORNECEDORES (ITENS)"
                  isDark={isDark}
                />
                <FluxoDataTable
                  data={processed.dataSortedBySla}
                  tableCols={processed.tableCols}
                  highlightCol={processed.colSla || "SLA"}
                  headerTitle="TABELA DE FORNECEDORES (SLA)"
                  isDark={isDark}
                />
                <FluxoDataTable
                  data={processed.dataNoPrazo}
                  tableCols={processed.tableCols}
                  headerTitle="FORNECEDORES NO PRAZO"
                  isDark={isDark}
                />
              </div>
              
              {(processed.paretoSortedByItens.length > 0 ||
                processed.paretoNoPrazoSortedByItens.length > 0) && (
                <div className="flex-1 min-h-[100px] flex flex-col justify-end gap-2 mt-auto">
                  {processed.paretoSortedByItens.length > 0 && (
                    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-2">
                      <FluxoParetoChart
                        title="TOP 10 FORA DO PRAZO (ITENS)"
                        data={processed.paretoSortedByItens.map((r) => ({
                          label: String(r[processed.colFornecedor] || "N/A"),
                          value: parseInt(r[processed.colItens]) || 0,
                        }))}
                        barColor="#ef4444"
                        isDark={isDark}
                      />
                      <FluxoParetoChart
                        title="TOP 10 FORA DO PRAZO (SLA)"
                        data={processed.paretoSortedBySla.map((r) => ({
                          label: String(r[processed.colFornecedor] || "N/A"),
                          value: parseInt(r[processed.colSla]) || 0,
                        }))}
                        barColor="#f97316"
                        isDark={isDark}
                      />
                    </div>
                  )}
                  {processed.paretoNoPrazoSortedByItens.length > 0 && (
                    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-2">
                      <FluxoParetoChart
                        title="TOP 10 NO PRAZO (ITENS)"
                        data={processed.paretoNoPrazoSortedByItens.map((r) => ({
                          label: String(r[processed.colFornecedor] || "N/A"),
                          value: parseInt(r[processed.colItens]) || 0,
                        }))}
                        barColor="#10b981"
                        isDark={isDark}
                      />
                      <FluxoParetoChart
                        title="TOP 10 NO PRAZO (SLA)"
                        data={processed.paretoNoPrazoSortedBySla.map((r) => ({
                          label: String(r[processed.colFornecedor] || "N/A"),
                          value: parseInt(r[processed.colSla]) || 0,
                        }))}
                        barColor="#14b8a6"
                        isDark={isDark}
                      />
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// ============================================================================
// COMPONENTES DO PAINEL ESTOQUE
// ============================================================================

function EstoqueDashboard({ isDark, setIsDark, globalTab, setGlobalTab }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [bottomChartView, setBottomChartView] = useState("day");
  const [bottomSelectedYear, setBottomSelectedYear] = useState(
    new Date().getFullYear()
  );
  const [bottomSelectedMonth, setBottomSelectedMonth] = useState(
    new Date().getMonth()
  );
  const [topSelectedYear, setTopSelectedYear] = useState("Todos");
  const [topSelectedMonth, setTopSelectedMonth] = useState("Todos");

  const [numericCols, setNumericCols] = useState([]);
  const [textCols, setTextCols] = useState([]);
  const [dateCols, setDateCols] = useState([]);

  const [filterMaterial, setFilterMaterial] = useState([]);
  const [filterMarca, setFilterMarca] = useState([]);
  const [filterCategoria, setFilterCategoria] = useState([]);
  const [filterPosicao, setFilterPosicao] = useState([]);
  const [filterFornecedor, setFilterFornecedor] = useState([]);
  const [filterPeriodo, setFilterPeriodo] = useState([]);
  const [filterClassificacao, setFilterClassificacao] = useState([]);

  const [colMaterialName, setColMaterialName] = useState(null);
  const [colMarcaName, setColMarcaName] = useState(null);
  const [colCategoriaName, setColCategoriaName] = useState(null);
  const [colPosicaoName, setColPosicaoName] = useState(null);
  const [colPeriodoName, setColPeriodoName] = useState(null);
  const [colFornecedorName, setColFornecedorName] = useState(null);
  const [colClassificacaoName, setColClassificacaoName] = useState(null);
  const [selectedDateCol, setSelectedDateCol] = useState("");

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setLoading(true);
    try {
      if (isRefresh) await new Promise((resolve) => setTimeout(resolve, 1000));
      const response = await fetch(
        `${ESTOQUE_CSV_URL}&t=${new Date().getTime()}`
      );
      if (!response.ok) throw new Error("Falha");
      const text = await response.text();
      const parsedData = parseCSVEstoque(text);
      if (parsedData.length > 0) {
        const cols = Object.keys(parsedData[0]);
        const nums = cols.filter((k) => typeof parsedData[0][k] === "number");
        const txts = cols.filter((k) => typeof parsedData[0][k] === "string");
        const dates = cols.filter((k) => {
          const name = k.toLowerCase();
          const val = String(parsedData[0][k]);
          return (
            name.includes("data") ||
            name.includes("date") ||
            name.includes("dia") ||
            (val.length > 5 && (val.includes("/") || val.includes("-")))
          );
        });

        setNumericCols(nums);
        setTextCols(txts);
        setDateCols(dates);

        const matCol = findCol(["tipo_material", "material", "tipo"], txts);
        const marcaCol = findCol(["marca", "brand", "fabricante"], txts);
        const catCol = findCol(["categoria", "category", "grupo"], txts);
        const posCol = findCol(
          ["posicao", "posição", "deposito", "depósito", "local", "armazem"],
          txts
        );
        const perCol = findCol(
          ["periodo", "período", "turno", "shift", "horario"],
          txts
        );
        const fornCol = findCol(
          ["fornecedor", "vendor", "supplier", "parceiro"],
          txts
        );
        const classCol = findCol(
          ["classificacao", "classificação", "classe", "class", "rank"],
          txts
        );

        if (catCol) {
          parsedData.forEach((row) => {
            if (
              typeof row[catCol] === "string" &&
              row[catCol].trim().toLowerCase() === "vestuario"
            )
              row[catCol] = "Vestuário";
          });
        }
        setColMaterialName(matCol);
        setColMarcaName(marcaCol);
        setColCategoriaName(catCol);
        setColPosicaoName(posCol);
        setColPeriodoName(perCol);
        setColFornecedorName(fornCol);
        setColClassificacaoName(classCol);
        setData(parsedData);
        setLastUpdated(new Date());
        if (dates.length > 0) setSelectedDateCol(dates[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const commonFilteredData = useMemo(() => {
    return data.filter((item) => {
      if (
        colMaterialName &&
        filterMaterial.length > 0 &&
        !filterMaterial.includes(item[colMaterialName])
      )
        return false;
      if (
        colMarcaName &&
        filterMarca.length > 0 &&
        !filterMarca.includes(item[colMarcaName])
      )
        return false;
      if (
        colCategoriaName &&
        filterCategoria.length > 0 &&
        !filterCategoria.includes(item[colCategoriaName])
      )
        return false;
      if (
        colPosicaoName &&
        filterPosicao.length > 0 &&
        !filterPosicao.includes(item[colPosicaoName])
      )
        return false;
      if (
        colFornecedorName &&
        filterFornecedor.length > 0 &&
        !filterFornecedor.includes(item[colFornecedorName])
      )
        return false;
      if (
        colPeriodoName &&
        filterPeriodo.length > 0 &&
        !filterPeriodo.includes(item[colPeriodoName])
      )
        return false;
      if (
        colClassificacaoName &&
        filterClassificacao.length > 0 &&
        !filterClassificacao.includes(item[colClassificacaoName])
      )
        return false;
      return true;
    });
  }, [
    data,
    filterMaterial,
    filterMarca,
    filterCategoria,
    filterPosicao,
    filterFornecedor,
    filterPeriodo,
    filterClassificacao,
    colMaterialName,
    colMarcaName,
    colCategoriaName,
    colPosicaoName,
    colFornecedorName,
    colPeriodoName,
    colClassificacaoName,
  ]);

  const getAvailableOptions = (targetCol) => {
    if (!targetCol) return [];
    const validData = data.filter((item) => {
      if (
        colMaterialName &&
        targetCol !== colMaterialName &&
        filterMaterial.length > 0 &&
        !filterMaterial.includes(item[colMaterialName])
      )
        return false;
      if (
        colMarcaName &&
        targetCol !== colMarcaName &&
        filterMarca.length > 0 &&
        !filterMarca.includes(item[colMarcaName])
      )
        return false;
      if (
        colCategoriaName &&
        targetCol !== colCategoriaName &&
        filterCategoria.length > 0 &&
        !filterCategoria.includes(item[colCategoriaName])
      )
        return false;
      if (
        colPosicaoName &&
        targetCol !== colPosicaoName &&
        filterPosicao.length > 0 &&
        !filterPosicao.includes(item[colPosicaoName])
      )
        return false;
      if (
        colFornecedorName &&
        targetCol !== colFornecedorName &&
        filterFornecedor.length > 0 &&
        !filterFornecedor.includes(item[colFornecedorName])
      )
        return false;
      if (
        colPeriodoName &&
        targetCol !== colPeriodoName &&
        filterPeriodo.length > 0 &&
        !filterPeriodo.includes(item[colPeriodoName])
      )
        return false;
      if (
        colClassificacaoName &&
        targetCol !== colClassificacaoName &&
        filterClassificacao.length > 0 &&
        !filterClassificacao.includes(item[colClassificacaoName])
      )
        return false;
      return true;
    });
    const values = Array.from(
      new Set(validData.map((d) => d[targetCol]).filter(Boolean))
    ).sort();
    return [
      targetCol === colMaterialName || targetCol === colPeriodoName
        ? "Todos"
        : "Todas",
      ...values,
    ];
  };

  const materialOptions = useMemo(
    () => getAvailableOptions(colMaterialName),
    [
      data,
      filterMaterial,
      filterMarca,
      filterCategoria,
      filterPosicao,
      filterFornecedor,
      filterPeriodo,
      filterClassificacao,
      colMaterialName,
      colMarcaName,
      colCategoriaName,
      colPosicaoName,
      colFornecedorName,
      colPeriodoName,
      colClassificacaoName,
    ]
  );
  const marcaOptions = useMemo(
    () => getAvailableOptions(colMarcaName),
    [
      data,
      filterMaterial,
      filterMarca,
      filterCategoria,
      filterPosicao,
      filterFornecedor,
      filterPeriodo,
      filterClassificacao,
      colMaterialName,
      colMarcaName,
      colCategoriaName,
      colPosicaoName,
      colFornecedorName,
      colPeriodoName,
      colClassificacaoName,
    ]
  );
  const categoriaOptions = useMemo(
    () => getAvailableOptions(colCategoriaName),
    [
      data,
      filterMaterial,
      filterMarca,
      filterCategoria,
      filterPosicao,
      filterFornecedor,
      filterPeriodo,
      filterClassificacao,
      colMaterialName,
      colMarcaName,
      colCategoriaName,
      colPosicaoName,
      colFornecedorName,
      colPeriodoName,
      colClassificacaoName,
    ]
  );
  const posicaoOptions = useMemo(
    () => getAvailableOptions(colPosicaoName),
    [
      data,
      filterMaterial,
      filterMarca,
      filterCategoria,
      filterPosicao,
      filterFornecedor,
      filterPeriodo,
      filterClassificacao,
      colMaterialName,
      colMarcaName,
      colCategoriaName,
      colPosicaoName,
      colFornecedorName,
      colPeriodoName,
      colClassificacaoName,
    ]
  );
  const fornecedorOptions = useMemo(
    () => getAvailableOptions(colFornecedorName),
    [
      data,
      filterMaterial,
      filterMarca,
      filterCategoria,
      filterPosicao,
      filterFornecedor,
      filterPeriodo,
      filterClassificacao,
      colMaterialName,
      colMarcaName,
      colCategoriaName,
      colPosicaoName,
      colFornecedorName,
      colPeriodoName,
      colClassificacaoName,
    ]
  );

  const validDates = useMemo(() => {
    if (!selectedDateCol) return [];
    return commonFilteredData
      .map((row) => {
        const rawDate = row[selectedDateCol];
        if (typeof rawDate === "string") {
          const parts = rawDate
            .split(" ")[0]
            .split(rawDate.includes("/") ? "/" : "-");
          if (parts.length === 3) {
            let year =
              parts[0].length === 4 ? parseInt(parts[0]) : parseInt(parts[2]);
            let month = parseInt(parts[1]) - 1;
            if (!isNaN(year) && !isNaN(month)) return { year, month };
          }
        }
        return null;
      })
      .filter(Boolean);
  }, [commonFilteredData, selectedDateCol]);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(validDates.map((d) => d.year)))
      .sort()
      .reverse();
    return years.length > 0 ? years : [new Date().getFullYear()];
  }, [validDates]);

  useEffect(() => {
    if (
      availableYears.length > 0 &&
      !availableYears.includes(bottomSelectedYear)
    )
      setBottomSelectedYear(availableYears[0]);
  }, [availableYears]);

  const topSectionData = useMemo(() => {
    return commonFilteredData.filter((row) => {
      if (topSelectedYear === "Todos") return true;
      const rawDate = row[selectedDateCol];
      if (typeof rawDate !== "string") return false;
      const parts = rawDate
        .split(" ")[0]
        .split(rawDate.includes("/") ? "/" : "-");
      if (parts.length !== 3) return false;
      let year =
        parts[0].length === 4 ? parseInt(parts[0]) : parseInt(parts[2]);
      let month = parseInt(parts[1]) - 1;
      if (year !== parseInt(topSelectedYear)) return false;
      if (topSelectedMonth !== "Todos" && month !== parseInt(topSelectedMonth))
        return false;
      return true;
    });
  }, [commonFilteredData, selectedDateCol, topSelectedYear, topSelectedMonth]);

  const colQtd = findCol(
    ["qtd", "quantidade", "quant", "quantity", "vol"],
    numericCols
  );
  const colTotal = findCol(
    ["custo total", "total", "vlr total", "montante"],
    numericCols
  );
  const colSku =
    findCol(["sku", "codigo", "produto", "item"], textCols) || textCols[0];

  const somaQtd = colQtd
    ? topSectionData.reduce((acc, curr) => acc + (curr[colQtd] || 0), 0)
    : 0;
  const somaTotal = colTotal
    ? topSectionData.reduce((acc, curr) => acc + (curr[colTotal] || 0), 0)
    : 0;
  const contagemSkus = useMemo(
    () =>
      colSku ? new Set(topSectionData.map((item) => item[colSku])).size : 0,
    [topSectionData, colSku]
  );

  const processPieData = (colName) => {
    if (!colName || !colQtd) return [];
    const grouped = topSectionData.reduce((acc, curr) => {
      let key = String(curr[colName] || "").trim();
      if (
        !key ||
        key === "Não Inf." ||
        key.toLowerCase() === "undefined" ||
        key.toLowerCase() === "null"
      )
        return acc;
      acc[key] = (acc[key] || 0) + (curr[colQtd] || 0);
      return acc;
    }, {});
    return Object.keys(grouped)
      .map((key) => ({ name: key, value: grouped[key] }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  };
  const pieDataCategoria = useMemo(
    () => processPieData(colCategoriaName),
    [topSectionData, colCategoriaName, colQtd]
  );
  const pieDataMaterial = useMemo(
    () => processPieData(colMaterialName),
    [topSectionData, colMaterialName, colQtd]
  );

  const processListData = (colName) => {
    if (!colName || !colQtd || !colTotal) return [];
    const grouped = topSectionData.reduce((acc, curr) => {
      let key = String(curr[colName] || "").trim();
      if (
        !key ||
        key.toLowerCase() === "null" ||
        key.toLowerCase() === "undefined" ||
        key.toLowerCase().includes("sem posi")
      )
        return acc;
      if (!acc[key]) acc[key] = { name: key, qtd: 0, cost: 0 };
      acc[key].qtd += curr[colQtd] || 0;
      acc[key].cost += curr[colTotal] || 0;
      return acc;
    }, {});
    const arr = Object.values(grouped).filter((item) => item.qtd > 0);
    const totalQtdList = arr.reduce((acc, item) => acc + item.qtd, 0);
    return arr
      .map((item) => ({
        ...item,
        percent: totalQtdList > 0 ? (item.qtd / totalQtdList) * 100 : 0,
      }))
      .sort((a, b) => b.qtd - a.qtd)
      .slice(0, 50);
  };
  const listDataFornecedor = useMemo(
    () => processListData(colFornecedorName || colMarcaName),
    [topSectionData, colFornecedorName, colMarcaName, colQtd, colTotal]
  );
  const listDataPosicao = useMemo(
    () => processListData(colPosicaoName),
    [topSectionData, colPosicaoName, colQtd, colTotal]
  );

  const bottomAvailableMonthsInYear = useMemo(() => {
    const months = new Set();
    validDates.forEach((d) => {
      if (d.year === bottomSelectedYear) months.add(d.month);
    });
    return Array.from(months).sort((a, b) => a - b);
  }, [validDates, bottomSelectedYear]);

  const timeChartData = useMemo(() => {
    if (!selectedDateCol || !colQtd || !colTotal) return [];
    const dataMap = {};
    commonFilteredData.forEach((row) => {
      const rawDate = row[selectedDateCol];
      if (typeof rawDate === "string") {
        let parts = rawDate
          .split(" ")[0]
          .split(rawDate.includes("/") ? "/" : "-");
        if (parts.length === 3) {
          let year =
            parts[0].length === 4 ? parseInt(parts[0]) : parseInt(parts[2]);
          let month = parseInt(parts[1]) - 1;
          let day =
            parts[0].length === 4 ? parseInt(parts[2]) : parseInt(parts[0]);
          const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(
            day
          ).padStart(2, "0")}`;
          if (!dataMap[key])
            dataMap[key] = { qtd: 0, cost: 0, day, month, year };
          dataMap[key].qtd += row[colQtd] || 0;
          dataMap[key].cost += row[colTotal] || 0;
        }
      }
    });

    let finalData = [];
    if (bottomChartView === "month") {
      for (let m = 0; m < 12; m++) {
        let monthlyQtd = 0;
        let monthlyCost = 0;
        Object.values(dataMap).forEach((d) => {
          if (d.year === bottomSelectedYear && d.month === m) {
            monthlyQtd += d.qtd;
            monthlyCost += d.cost;
          }
        });
        finalData.push({
          date: MESES_ABREV[m],
          qtd: monthlyQtd,
          cost: monthlyCost,
        });
      }
    } else {
      const daysInMonth = new Date(
        bottomSelectedYear,
        bottomSelectedMonth + 1,
        0
      ).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const key = `${bottomSelectedYear}-${String(
          bottomSelectedMonth + 1
        ).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        finalData.push({
          date: `${String(d).padStart(2, "0")}/${
            MESES_ABREV[bottomSelectedMonth]
          }`,
          qtd: dataMap[key]?.qtd || 0,
          cost: dataMap[key]?.cost || 0,
        });
      }
    }
    return finalData;
  }, [
    commonFilteredData,
    selectedDateCol,
    colQtd,
    colTotal,
    bottomChartView,
    bottomSelectedYear,
    bottomSelectedMonth,
  ]);

  const { viewTotalQtd, viewTotalCost } = useMemo(() => {
    return timeChartData.reduce(
      (acc, curr) => ({
        viewTotalQtd: acc.viewTotalQtd + curr.qtd,
        viewTotalCost: acc.viewTotalCost + curr.cost,
      }),
      { viewTotalQtd: 0, viewTotalCost: 0 }
    );
  }, [timeChartData]);

  const mediaVal =
    timeChartData.length > 0
      ? Math.round(viewTotalQtd / timeChartData.length)
      : 0;
  const mediaCostVal =
    timeChartData.length > 0 ? viewTotalCost / timeChartData.length : 0;

  const hasFilters = Boolean(
    filterMaterial.length ||
      filterMarca.length ||
      filterCategoria.length ||
      filterPosicao.length ||
      filterFornecedor.length
  );
  const handleClearFilters = useCallback(() => {
    setFilterMaterial([]);
    setFilterMarca([]);
    setFilterCategoria([]);
    setFilterPosicao([]);
    setFilterFornecedor([]);
  }, []);

  if (loading && !isRefreshing) {
    return (
      <div
        className={`h-full w-full flex flex-col items-center justify-center font-sans`}
      >
        <RefreshCcw size={48} className="animate-spin mb-4 text-[#4cd6e3]" />
        <span className="font-bold tracking-widest text-sm uppercase text-[#4cd6e3]">
          Carregando Estoque...
        </span>
      </div>
    );
  }

  const headerBg = isDark ? "bg-[#121a2b]" : "bg-white";
  const borderColor = isDark ? "border-[#1e2b46]" : "border-[#d6d3c4]";
  const cardBg = isDark ? "bg-[#121a2b]" : "bg-white";
  const textSub = isDark ? "text-[#8a99b5]" : "text-[#64748b]";
  const chartLabelColor = isDark ? "#8a99b5" : "#64748b";
  const tooltipBg = isDark ? "#121a2b" : "#ffffff";
  const tooltipBorder = isDark ? "#1e2b46" : "#d6d3c4";
  const primaryColor = isDark ? "#4cd6e3" : "#0284c7"; // Material
  const secondaryColor = isDark ? "#8b5cf6" : "#7c3aed"; // Marca / Evolução
  const catColor = isDark ? "#10b981" : "#059669"; // Categoria
  const posColor = isDark ? "#f59e0b" : "#d97706"; // Posição
  const fornColor = isDark ? "#ec4899" : "#db2777"; // Fornecedor

  return (
    <div className={`h-full w-full flex flex-col`}>
      <header
        className={`flex flex-col xl:flex-row justify-between items-center px-3 py-2 shrink-0 z-30 shadow-sm gap-2 xl:gap-4 border-b relative ${headerBg} ${borderColor}`}
      >
        {/* Esquerda: Logo */}
        <div className="flex items-center gap-2.5 shrink-0 w-full xl:w-auto justify-start">
          <div
            className={`p-1.5 rounded-lg border ${
              isDark
                ? "bg-[#4cd6e3]/10 text-[#4cd6e3] border-[#4cd6e3]/30 shadow-[0_0_10px_rgba(76,214,227,0.15)]"
                : "bg-[#0284c7]/10 text-[#0284c7] border-[#0284c7]/30 shadow-[0_0_10px_rgba(2,132,199,0.1)]"
            }`}
          >
            <Activity size={18} />
          </div>
          <div className="flex flex-col">
            <h1 className="font-extrabold text-lg leading-none tracking-wide">
              DEVOLUÇÃO
            </h1>
            <span
              className={`text-[7.5px] font-bold tracking-widest uppercase mt-0.5 ${textSub}`}
            >
              PAINEL DE ESTOQUE
            </span>
          </div>
        </div>

        {/* CENTRO: Alternador de Abas */}
        <div className="xl:absolute xl:left-1/2 xl:transform xl:-translate-x-1/2 flex items-center justify-center w-full xl:w-auto mt-2 xl:mt-0 z-10">
          <GlobalTabSwitcher
            globalTab={globalTab}
            setGlobalTab={setGlobalTab}
            isDark={isDark}
          />
        </div>

        {/* Direita: Dark Mode, Info e Atualizar */}
        <div className="flex items-center gap-3 shrink-0 w-full xl:w-auto justify-end">
          <button
            onClick={() => setIsDark(!isDark)}
            className={`p-1.5 rounded-lg border transition-all ${
              isDark
                ? "bg-[#080c16] border-[#1e2b46] hover:bg-[#1e2b46]/50"
                : "bg-[#f4f1ea] border-[#d6d3c4] hover:bg-[#eae5d9]"
            }`}
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <div className="text-right mr-1 hidden sm:block">
            <div
              className={`text-[7px] tracking-widest uppercase font-bold flex items-center justify-end gap-1 mb-0.5 ${textSub}`}
            >
              {isRefreshing ? "Atualizando..." : "Atualizado"}
            </div>
            <div className="text-[8px] font-semibold tracking-wider">
              {lastUpdated
                ? `${lastUpdated.toLocaleDateString(
                    "pt-BR"
                  )} ${lastUpdated.toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                : "--"}
            </div>
          </div>
          <button
            onClick={() => loadData(true)}
            disabled={isRefreshing}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all shadow-sm ${
              isDark
                ? "bg-[#080c16] hover:bg-[#1e2b46] text-[#4cd6e3] border-[#4cd6e3]/30"
                : "bg-[#f4f1ea] hover:bg-[#eae5d9] text-[#0284c7] border-[#0284c7]/30"
            } ${isRefreshing ? "opacity-50" : ""}`}
          >
            <RefreshCcw
              size={12}
              className={isRefreshing ? "animate-spin" : ""}
            />
            <span className="text-[9px] font-bold uppercase tracking-wider hidden lg:inline">
              Atualizar
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-2 md:p-3 w-full flex flex-col min-h-0 overflow-y-auto lg:overflow-hidden gap-3">
        {/* FILTROS MOVIDOS PARA BAIXO DO CABEÇALHO */}
        <div className="flex items-center gap-2 flex-wrap z-40 relative px-1 mb-1">
          {colMaterialName && (
            <SearchableSelect
              label="Material"
              options={materialOptions}
              value={filterMaterial}
              onChange={setFilterMaterial}
              colorHex={primaryColor}
              isDark={isDark}
            />
          )}
          {colMarcaName && (
            <SearchableSelect
              label="Marca"
              options={marcaOptions}
              value={filterMarca}
              onChange={setFilterMarca}
              colorHex={secondaryColor}
              isDark={isDark}
            />
          )}
          {colCategoriaName && (
            <SearchableSelect
              label="Categoria"
              options={categoriaOptions}
              value={filterCategoria}
              onChange={setFilterCategoria}
              colorHex={catColor}
              isDark={isDark}
            />
          )}
          {colPosicaoName && (
            <SearchableSelect
              label="Posição"
              options={posicaoOptions}
              value={filterPosicao}
              onChange={setFilterPosicao}
              colorHex={posColor}
              isDark={isDark}
            />
          )}
          {colFornecedorName && (
            <SearchableSelect
              label="Fornecedor"
              options={fornecedorOptions}
              value={filterFornecedor}
              onChange={setFilterFornecedor}
              colorHex={fornColor}
              isDark={isDark}
            />
          )}
          <button
            onClick={handleClearFilters}
            disabled={!hasFilters}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-[8.5px] font-bold tracking-wider uppercase transition-all shrink-0 mt-3 ${
              hasFilters
                ? isDark
                  ? "text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20"
                  : "text-red-600 bg-red-100 hover:bg-red-200 border border-red-200"
                : isDark
                ? "text-[#64748b] bg-[#080c16] border border-[#1e2b46] cursor-not-allowed"
                : "text-[#94a3b8] bg-[#f4f1ea] border border-[#d6d3c4] cursor-not-allowed"
            }`}
          >
            <X size={10} /> Limpar
          </button>
        </div>

        <div className="flex-none grid grid-cols-2 md:grid-cols-4 gap-2 lg:gap-3">
          <ModernKpiCard
            title="TOTAL ITENS"
            value={colQtd ? fmtNum(somaQtd) : "0"}
            icon={Package}
            colorHex={primaryColor}
            isDark={isDark}
          />
          <ModernKpiCard
            title="TOTAL SKUS"
            value={fmtNum(contagemSkus)}
            icon={Tag}
            colorHex={secondaryColor}
            isDark={isDark}
          />
          <ModernKpiCard
            title="CUSTO TOTAL"
            value={colTotal ? fmtBRL(somaTotal) : "R$ 0"}
            icon={DollarSign}
            colorHex={isDark ? "#10b981" : "#059669"}
            isDark={isDark}
          />
          <ModernKpiCard
            title={bottomChartView === "day" ? "MÉDIA DIÁRIA" : "MÉDIA MENSAL"}
            value={fmtNum(mediaVal)}
            subValue={fmtBRL(mediaCostVal)}
            subLabel="Custo Médio"
            icon={Activity}
            colorHex={isDark ? "#f43f5e" : "#e11d48"}
            isDark={isDark}
          />
        </div>

        <div
          className={`flex-none lg:flex-[1.2] flex flex-col ${cardBg} border ${borderColor} rounded-xl p-3 shadow-sm min-h-[400px] lg:min-h-0`}
        >
          <div
            className="flex justify-between items-center mb-2 border-b pb-2"
            style={{ borderColor: isDark ? "#1e2b46" : "#d6d3c4" }}
          >
            <h2 className="text-[10px] font-extrabold tracking-widest uppercase">
              Evolução Temporal
            </h2>
            <div className="flex gap-2">
              <div
                className={`flex rounded border p-0.5 ${
                  isDark
                    ? "bg-[#080c16] border-[#1e2b46]"
                    : "bg-[#f4f1ea] border-[#d6d3c4]"
                }`}
              >
                <button
                  onClick={() => setBottomChartView("day")}
                  className={`px-2 py-0.5 text-[8px] font-bold uppercase rounded ${
                    bottomChartView === "day"
                      ? isDark
                        ? "bg-[#4cd6e3] text-[#080c16]"
                        : "bg-[#0284c7] text-white"
                      : textSub
                  }`}
                >
                  Dias
                </button>
                <button
                  onClick={() => setBottomChartView("month")}
                  className={`px-2 py-0.5 text-[8px] font-bold uppercase rounded ${
                    bottomChartView === "month"
                      ? isDark
                        ? "bg-[#4cd6e3] text-[#080c16]"
                        : "bg-[#0284c7] text-white"
                      : textSub
                  }`}
                >
                  Meses
                </button>
              </div>
              <select
                value={bottomSelectedYear}
                onChange={(e) => setBottomSelectedYear(Number(e.target.value))}
                className={`text-[9px] font-bold bg-transparent outline-none border rounded px-1 cursor-pointer ${
                  isDark
                    ? "border-[#1e2b46] text-[#e2e8f0]"
                    : "border-[#d6d3c4] text-[#1e293b]"
                }`}
              >
                {availableYears.map((y) => (
                  <option key={y} value={y} className={headerBg}>
                    {y}
                  </option>
                ))}
              </select>
              {bottomChartView === "day" && (
                <select
                  value={bottomSelectedMonth}
                  onChange={(e) =>
                    setBottomSelectedMonth(Number(e.target.value))
                  }
                  className={`text-[9px] font-bold uppercase bg-transparent outline-none border rounded px-1 cursor-pointer ${
                    isDark
                      ? "border-[#1e2b46] text-[#e2e8f0]"
                      : "border-[#d6d3c4] text-[#1e293b]"
                  }`}
                >
                  {bottomAvailableMonthsInYear.map((mIdx) => (
                    <option key={mIdx} value={mIdx} className={headerBg}>
                      {MESES_ABREV[mIdx]}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-[180px] lg:h-full w-full">
              <div
                className="text-[9px] font-bold uppercase mb-1 flex items-center gap-1"
                style={{ color: primaryColor }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: primaryColor }}
                ></span>{" "}
                Volume Físico
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={timeChartData}
                  margin={{ top: 60, right: 0, left: -20, bottom: 15 }}
                >
                  <defs>
                    <linearGradient
                      id="barGradientEstoque"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={primaryColor}
                        stopOpacity={1}
                      />
                      <stop
                        offset="100%"
                        stopColor={primaryColor}
                        stopOpacity={0.2}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? "#1e2b46" : "#e2e8f0"}
                  />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: chartLabelColor,
                      fontSize: 8,
                      fontWeight: "bold",
                    }}
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: chartLabelColor, fontSize: 9 }}
                  />
                  <Tooltip
                    cursor={{
                      fill: isDark ? "#1e2b46" : "#f1f5f9",
                      opacity: 0.5,
                    }}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: "8px",
                      fontSize: "10px",
                    }}
                  />
                  <Bar
                    dataKey="qtd"
                    fill="url(#barGradientEstoque)"
                    radius={[2, 2, 0, 0]}
                  >
                    <LabelList
                      dataKey="qtd"
                      position="top"
                      fill={primaryColor}
                      fontSize={11}
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? fmtNum(v) : "")}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-[180px] lg:h-full w-full">
              <div
                className={`text-[9px] font-bold uppercase mb-1 flex items-center gap-1`}
                style={{ color: secondaryColor }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: secondaryColor }}
                ></span>{" "}
                Volume Financeiro
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={timeChartData}
                  margin={{ top: 60, right: 0, left: 0, bottom: 15 }}
                >
                  <defs>
                    <linearGradient
                      id="colorCostEstoque"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={secondaryColor}
                        stopOpacity={0.8}
                      />
                      <stop
                        offset="95%"
                        stopColor={secondaryColor}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? "#1e2b46" : "#e2e8f0"}
                  />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: chartLabelColor,
                      fontSize: 8,
                      fontWeight: "bold",
                    }}
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: chartLabelColor, fontSize: 9 }}
                    tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: "8px",
                      fontSize: "10px",
                    }}
                    formatter={(v) => fmtBRL(v)}
                  />
                  <Area
                    type="monotone"
                    dataKey="cost"
                    stroke={secondaryColor}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorCostEstoque)"
                  >
                    <LabelList
                      dataKey="cost"
                      position="top"
                      offset={20}
                      fill={secondaryColor}
                      fontSize={11}
                      fontWeight="bold"
                      formatter={(v) => (v > 0 ? fmtBRLNoDecimal(v) : "")}
                    />
                  </Area>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="flex-none lg:flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3 min-h-[600px] lg:min-h-0">
          <div
            className={`${cardBg} border ${borderColor} rounded-xl p-2 flex flex-col shadow-sm`}
          >
            <div
              className={`py-1.5 px-2 text-[9px] font-extrabold text-center uppercase tracking-widest border-b-2 shrink-0 mb-2 ${
                isDark
                  ? "text-[#10b981] bg-[#10b981]/10 border-[#10b981]"
                  : "text-[#059669] bg-[#059669]/10 border-[#059669]"
              }`}
            >
              CATEGORIAS
            </div>
            <div className="flex-1 min-h-[150px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieDataCategoria}
                    cx="50%"
                    cy="50%"
                    innerRadius="40%"
                    outerRadius="75%"
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                    labelLine={false}
                    label={renderCustomizedLabel}
                  >
                    {pieDataCategoria.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`url(#${
                          isDark
                            ? `pieGradDark${index % PIE_COLORS.length}`
                            : `pieGradLight${index % PIE_COLORS_LIGHT.length}`
                        })`}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: "6px",
                      fontSize: "10px",
                    }}
                    formatter={(v) => fmtNum(v)}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: "9px",
                      color: textSub,
                      paddingTop: "5px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className={`${cardBg} border ${borderColor} rounded-xl p-2 flex flex-col shadow-sm`}
          >
            <div
              className={`py-1.5 px-2 text-[9px] font-extrabold text-center uppercase tracking-widest border-b-2 shrink-0 mb-2 ${
                isDark
                  ? "text-[#4cd6e3] bg-[#4cd6e3]/10 border-[#4cd6e3]"
                  : "text-[#0284c7] bg-[#0284c7]/10 border-[#0284c7]"
              }`}
            >
              MATERIAIS
            </div>
            <div className="flex-1 min-h-[150px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieDataMaterial}
                    cx="50%"
                    cy="50%"
                    innerRadius="40%"
                    outerRadius="75%"
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                    labelLine={false}
                    label={renderCustomizedLabel}
                  >
                    {pieDataMaterial.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`url(#${
                          isDark
                            ? `pieGradDark${(index + 2) % PIE_COLORS.length}`
                            : `pieGradLight${
                                (index + 2) % PIE_COLORS_LIGHT.length
                              }`
                        })`}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: "6px",
                      fontSize: "10px",
                    }}
                    formatter={(v) => fmtNum(v)}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: "9px",
                      color: textSub,
                      paddingTop: "5px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className={`${cardBg} border ${borderColor} rounded-xl overflow-hidden flex flex-col shadow-sm min-h-[200px]`}
          >
            <div
              className={`py-1.5 px-2 text-[9px] font-extrabold text-center uppercase tracking-widest border-b-2 shrink-0 ${
                isDark
                  ? "text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]"
                  : "text-[#d97706] bg-[#d97706]/10 border-[#d97706]"
              }`}
            >
              TOP POSIÇÕES
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
              {listDataPosicao.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between py-2 px-1 border-b last:border-0 ${
                    isDark
                      ? "border-[#1e2b46]/50 hover:bg-[#1e2b46]/30"
                      : "border-[#d6d3c4]/50 hover:bg-[#f9f8f6]"
                  } transition-colors group rounded`}
                >
                  <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <span
                      className={`text-[8px] shrink-0 font-bold w-4 h-4 flex items-center justify-center rounded ${
                        idx < 3
                          ? isDark
                            ? "bg-[#f59e0b]/20 text-[#f59e0b]"
                            : "bg-[#d97706]/20 text-[#d97706]"
                          : isDark
                          ? "bg-[#1e2b46] text-[#8a99b5]"
                          : "bg-[#eae5d9] text-[#64748b]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex flex-col min-w-0 flex-1 pr-2">
                      <span className="text-[9px] font-medium truncate group-hover:text-current transition-colors">
                        {item.name}
                      </span>
                      <div
                        className={`w-full h-1 mt-1 rounded-full overflow-hidden ${
                          isDark ? "bg-[#1e2b46]" : "bg-[#d6d3c4]"
                        }`}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(item.percent * 2, 100)}%`,
                            backgroundColor: isDark ? "#f59e0b" : "#d97706",
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-[10px] font-bold">
                      {fmtNum(item.qtd)}
                    </span>
                    <span className={`text-[7.5px] ${textSub}`}>
                      {fmtCompactBRL(item.cost)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`${cardBg} border ${borderColor} rounded-xl overflow-hidden flex flex-col shadow-sm min-h-[200px]`}
          >
            <div
              className={`py-1.5 px-2 text-[9px] font-extrabold text-center uppercase tracking-widest border-b-2 shrink-0 ${
                isDark
                  ? "text-[#ec4899] bg-[#ec4899]/10 border-[#ec4899]"
                  : "text-[#db2777] bg-[#db2777]/10 border-[#db2777]"
              }`}
            >
              TOP FORNECEDORES
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
              {listDataFornecedor.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between py-2 px-1 border-b last:border-0 ${
                    isDark
                      ? "border-[#1e2b46]/50 hover:bg-[#1e2b46]/30"
                      : "border-[#d6d3c4]/50 hover:bg-[#f9f8f6]"
                  } transition-colors group rounded`}
                >
                  <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <span
                      className={`text-[8px] shrink-0 font-bold w-4 h-4 flex items-center justify-center rounded ${
                        idx < 3
                          ? isDark
                            ? "bg-[#ec4899]/20 text-[#ec4899]"
                            : "bg-[#db2777]/20 text-[#db2777]"
                          : isDark
                          ? "bg-[#1e2b46] text-[#8a99b5]"
                          : "bg-[#eae5d9] text-[#64748b]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex flex-col min-w-0 flex-1 pr-2">
                      <span className="text-[9px] font-medium truncate group-hover:text-current transition-colors">
                        {item.name}
                      </span>
                      <div
                        className={`w-full h-1 mt-1 rounded-full overflow-hidden ${
                          isDark ? "bg-[#1e2b46]" : "bg-[#d6d3c4]"
                        }`}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(item.percent * 2, 100)}%`,
                            backgroundColor: isDark ? "#ec4899" : "#db2777",
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-[10px] font-bold">
                      {fmtNum(item.qtd)}
                    </span>
                    <span className={`text-[7.5px] ${textSub}`}>
                      {fmtCompactBRL(item.cost)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ============================================================================
// APP ROOT - GERENCIADOR DE ESTADO GLOBAL
// ============================================================================

export default function App() {
  const [globalTab, setGlobalTab] = useState("FLUXO"); // Voltou ao padrão: FLUXO
  const [isDark, setIsDark] = useState(true);

  const bgMain = isDark ? "bg-[#080c16]" : "bg-[#f4f1ea]";
  const textMain = isDark ? "text-white" : "text-[#1e293b]";

  return (
    <div
      className={`h-screen w-screen font-sans flex flex-col transition-colors duration-500 overflow-hidden ${bgMain} ${textMain}`}
    >
      <style>{`
        * { scrollbar-width: thin; scrollbar-color: ${
          isDark ? "#1e2b46 transparent" : "#d6d3c4 transparent"
        }; }
        *::-webkit-scrollbar { width: 6px; height: 6px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: ${
          isDark ? "#1e2b46" : "#d6d3c4"
        }; border-radius: 6px; }
        *::-webkit-scrollbar-thumb:hover { background: ${
          isDark ? "#4cd6e3" : "#0284c7"
        }; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        td.sticky, th.sticky {
            background-clip: padding-box !important;
            opacity: 1 !important;
            z-index: 50 !important;
            box-shadow: inset 0 0 0 1px transparent; 
        }
        table {
            border-spacing: 0;
            border-collapse: separate;
        }

        /* Efeito de separador glow simulando LED/Neon EXCLUSIVAMENTE vertical */
        .glow-separator-dark {
            border-right: 2px solid #ff4b4b !important;
            box-shadow: 10px 0px 12px -6px rgba(255, 75, 75, 0.8) !important;
        }
        .glow-separator-light {
            border-right: 2px solid #ff4b4b !important;
            box-shadow: 10px 0px 12px -6px rgba(255, 75, 75, 0.4) !important;
        }
      `}</style>

      {/* SVGs definitions placed at root so they are always in DOM */}
      <svg width="0" height="0" className="absolute pointer-events-none">
        <defs>
          {PIE_COLORS.map((color, index) => (
            <linearGradient
              key={`dark-grad-${index}`}
              id={`pieGradDark${index}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={color} stopOpacity={1} />
              <stop offset="100%" stopColor={color} stopOpacity={0.4} />
            </linearGradient>
          ))}
          {PIE_COLORS_LIGHT.map((color, index) => (
            <linearGradient
              key={`light-grad-${index}`}
              id={`pieGradLight${index}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={color} stopOpacity={1} />
              <stop offset="100%" stopColor={color} stopOpacity={0.4} />
            </linearGradient>
          ))}
        </defs>
      </svg>

      <div
        className={
          globalTab === "FLUXO"
            ? "flex-1 h-full w-full flex flex-col min-h-0"
            : "hidden"
        }
      >
        <FluxoDashboard
          isDark={isDark}
          setIsDark={setIsDark}
          globalTab={globalTab}
          setGlobalTab={setGlobalTab}
        />
      </div>
      <div
        className={
          globalTab === "ESTOQUE"
            ? "flex-1 h-full w-full flex flex-col min-h-0"
            : "hidden"
        }
      >
        <EstoqueDashboard
          isDark={isDark}
          setIsDark={setIsDark}
          globalTab={globalTab}
          setGlobalTab={setGlobalTab}
        />
      </div>
    </div>
  );
}