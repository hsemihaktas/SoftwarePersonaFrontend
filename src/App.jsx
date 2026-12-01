import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BoardProvider } from "./context/BoardContext";
import BoardPage from "./pages/BoardPage";
const StatsPage = lazy(() => import("./pages/StatsPage"));
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    // BoardProvider Router'ın dışında — sayfa değişse de state canlı kalır
    <BoardProvider>
      <BrowserRouter>
        <Suspense fallback={<p className="p-6">Yükleniyor…</p>}><Routes>
          <Route path="/" element={<BoardPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes></Suspense>
      </BrowserRouter>
    </BoardProvider>
  );
}

export default App;
