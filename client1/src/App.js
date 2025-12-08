// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import RoleSelection from './Components/RoleSelection.tsx';
import Navbar from './Components/Navbar.tsx';
import AuthForm from './Components/AuthForm.tsx';
import StudentForm from './Components/StudentForm.tsx';
import ProprietaireForm from './Components/ProprietaireForm.tsx';
import AddHouse from './Components/AddHouse.tsx';
import './index.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<RoleSelection />} />
            <Route path="/auth" element={<AuthForm />} />
            <Route path="/StudentForm" element={<StudentForm />} />
            <Route path="/ProprietaireForm" element={<ProprietaireForm />} />
            <Route path="*" element={<h2>Page non trouvée</h2>} />
            <Route path="/AddHouse" element={<AddHouse />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;