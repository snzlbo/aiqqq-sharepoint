import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import { Expert } from "./expert.js";
import { Home } from "./home.js";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/expert" element={<Expert />} />
      </Routes>
    </Router>
  );
}
