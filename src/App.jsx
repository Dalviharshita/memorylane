import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CreateScrapbook from "./pages/CreateScrapbook";
import Scrapbook from "./pages/Scrapbook";
import MemoryDetail from "./pages/MemoryDetail";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<CreateScrapbook />} />
        <Route path="/scrapbook" element={<Scrapbook />} />
        <Route path="/memory/:id" element={<MemoryDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
