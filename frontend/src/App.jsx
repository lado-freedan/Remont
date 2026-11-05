import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/login';
import Dashboard from './pages/Dashboard';
import ProjectDetail from './pages/ProjectDetails';
import SwapCatalog from './pages/SwapCatalog';
import AddProject from './pages/AddProject';
import AddDesigner from './pages/AddDesigner';
import DesignerProfile from './pages/DesignerProfile';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path='/dashboard' element={<Dashboard />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/swap-catalog" element={<SwapCatalog />} />
        <Route path="/add-project" element={<AddProject />} />
        <Route path="/add-designer" element={<AddDesigner />} />
        <Route path="/designers/:id" element={<DesignerProfile />} /> 
      </Routes>
    </Router>
  );
}

export default App