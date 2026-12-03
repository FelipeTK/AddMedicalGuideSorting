import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router";
import { ChevronRight, ChevronDown, Menu, User, Settings, Home as HomeIcon, RefreshCw, Search, X, Play } from "lucide-react";
import { Input } from "./ui/input";

interface MenuItem {
  id: string;
  label: string;
  path?: string;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  { id: "navegacao", label: "Navegacao", path: "/" },
  {
    id: "prestador-servico",
    label: "Prestador x Serviço",
    children: [
      { id: "qualificacoes", label: "Qualificações", path: "#" },
      { id: "anexos", label: "Anexos", path: "#" },
      { id: "planilha-alimenticia", label: "Planilha Alimentícia", path: "#" },
    ],
  },
  {
    id: "pensao-alimenticia",
    label: "Pensão Alimentícia",
    children: [],
  },
  {
    id: "equipamentos",
    label: "Equipamentos Especiais",
    children: [],
  },
  {
    id: "equipe-prestador",
    label: "Equipe Prestador",
    children: [],
  },
  {
    id: "regras-guia-medico",
    label: "Regras do Guia Médico",
    children: [
      { id: "cessao-rede", label: "Cessão de Rede", path: "/cessao-de-rede" },
      { id: "ordenacao-guia-medico", label: "Ordenação do Guia Médico", path: "/ordenacao-guia-medico" },
      { id: "especialidade-guia-medico", label: "Especialidade do Guia Médico", path: "/especialidade-guia-medico" },
      { id: "vinculacao-especialidade", label: "Vinculação de Especialidade do Guia Médico", path: "/vinculacao-especialidade" },
      { id: "tipo-atendimento-especialidade", label: "Tipo de Atendimento x Especialidade", path: "/tipo-atendimento-especialidade" },
    ],
  },
  {
    id: "descontos",
    label: "Descontos Financeiros",
    children: [],
  },
  {
    id: "coexistencias",
    label: "Coexistências",
    children: [],
  },
  {
    id: "eventos",
    label: "Eventos e Indicadores Especiais",
    children: [],
  },
  {
    id: "prestador-procedimento",
    label: "Prestador x Procedimento",
    children: [],
  },
  {
    id: "prestador-autorizacao",
    label: "Prestador x Procedimento x Autorização",
    children: [],
  },
  {
    id: "suspensao-prestadores",
    label: "Suspensão Prestadores",
    children: [],
  },
  {
    id: "suspensao-unimeds",
    label: "Suspensão Unimeds",
    children: [],
  },
  {
    id: "convenio-unimeds",
    label: "Convênio Unimeds",
    children: [],
  },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedItems, setExpandedItems] = useState<string[]>(["regras-guia-medico"]);
  const [searchTerm, setSearchTerm] = useState("");
  const location = useLocation();

  const toggleItem = (id: string) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const isActive = item.path === location.pathname;

    if (hasChildren) {
      return (
        <div key={item.id}>
          <button
            onClick={() => toggleItem(item.id)}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-200 text-left"
            style={{ paddingLeft: `${12 + level * 20}px` }}
          >
            {isExpanded ? (
              <ChevronDown className="w-3 h-3 flex-shrink-0 text-black" />
            ) : (
              <ChevronRight className="w-3 h-3 flex-shrink-0 text-green-600" />
            )}
            <span className="flex-1 text-black">{item.label}</span>
          </button>
          {isExpanded && (
            <div>
              {item.children.map((child) => renderMenuItem(child, level + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.id}
        to={item.path || "#"}
        className={`flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-200 ${
          isActive ? "bg-gray-300" : ""
        }`}
        style={{ paddingLeft: `${12 + level * 20}px` }}
      >
        <Play className="w-2.5 h-2.5 flex-shrink-0 text-green-600 fill-green-600" />
        <span className="text-black">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-white text-[#008B8B] px-3 py-1 rounded font-bold text-sm">
            Unimed
          </div>
        </div>
        <div className="flex items-center gap-4">
          <RefreshCw className="w-5 h-5 cursor-pointer" />
          <div className="text-sm">
            Olá Administrador do Sistema · 24/02/2026 16:07:32 · ES_000008 UNIMED-VM-5591
          </div>
          <HomeIcon className="w-5 h-5 cursor-pointer" />
          <User className="w-5 h-5 cursor-pointer" />
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-0"
          } bg-[#E8E8E8] border-r border-gray-300 transition-all duration-300 overflow-hidden flex flex-col`}
        >
          {/* Search Bar */}
          <div className="p-2 border-b border-gray-300 bg-[#E8E8E8]">
            <div className="relative flex items-center gap-1">
              <Input
                type="text"
                placeholder="Pesquisar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 h-8 text-sm border-gray-400 bg-white pr-20"
              />
              <button
                onClick={clearSearch}
                className="absolute right-12 p-1 hover:bg-gray-200 rounded"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
              <button className="absolute right-6 p-1 hover:bg-gray-200 rounded">
                <Search className="w-4 h-4 text-gray-600" />
              </button>
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute right-0 p-1 hover:bg-gray-200 rounded"
              >
                <Menu className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Menu Items */}
          <div className="flex-1 overflow-y-auto">
            {menuItems.map((item) => renderMenuItem(item))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-white">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="m-2 p-2 hover:bg-gray-100 rounded"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-[#008B8B] text-white text-center py-2 text-xs">
        © Topsaúde 2017 - Todos os direitos reservados
      </footer>
    </div>
  );
}