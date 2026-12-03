import React from "react";
import { BrowserRouter } from "react-router-dom";

import "./styles/theme.css";
import AppRoutes from "./App.routes";

const App = () => {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;