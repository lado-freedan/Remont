import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/login';
import Dashboard from './pages/Dashboard';
import ProjectDetail from './pages/ProjectDetails';
import SwapCatalog from './pages/SwapCatalog';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path='/dashboard' element={<Dashboard />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/swap-catalog" element={<SwapCatalog />} />
      </Routes>
    </Router>
  );
}

export default App