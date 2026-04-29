import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardEstoque from "./DashBoard_Estoque_Devolução";
import DashboardReversa from "./Dashboard_Produtividade_Bancada_Reversa";
import DashboardQualidade from "./Dashboard_Produtividade_Qualidade_Reversa";
import DashboardVenlot from "./DashBoard_Entrada_Saída_VenLot";
import DashboardDevoluao from "./DashBoard_Processo_Devolução_Novo";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* URL principal abre a devolução */}
        <Route path="/dev" element={<DashboardEstoque />} />

        {/* URL com /reversa no final abre a Reversa */}
        <Route path="/rev" element={<DashboardReversa />} />

        {/* URL com /qualidade no final abre a Reversa */}
        <Route path="/qua" element={<DashboardQualidade />} />

        {/* URL principal abre o Ven Lot */}
        <Route path="/ven" element={<DashboardVenlot />} />

        {/* URL principal abre o Ven Lot */}
        <Route path="/dev2" element={<DashboardDevoluao />} />
      </Routes>
    </BrowserRouter>
  );
}
