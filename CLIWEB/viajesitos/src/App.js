// src/App.js
import React from 'react';
import BuscarVuelos from './ec/edu/monster/vista/BuscarVuelos';
import RegistrarCompra from './ec/edu/monster/vista/RegistrarCompra';
import CompraMultiple from './ec/edu/monster/vista/CompraMultiple';
import ConsultarReservas from './ec/edu/monster/vista/ConsultarReservas';
import ConsultarFacturas from './ec/edu/monster/vista/ConsultarFacturas';
import './App.css';

function App() {
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const headerHeight = document.querySelector('.app-header').offsetHeight;
      const elementPosition = element.offsetTop - headerHeight - 20; // 20px extra de padding
      
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo">
              <div className="brand-text">
                <h1>Viajecitos</h1>
                <span className="tagline">Tu próxima aventura te espera</span>
              </div>
            </div>
          </div>
          <nav className="nav">
            <button onClick={() => scrollToSection('search')} className="nav-button">Buscar Vuelos</button>
            <button onClick={() => scrollToSection('facturacion')} className="nav-button">Consultar Facturas</button>
            <button onClick={() => scrollToSection('multiple')} className="nav-button">Compra Múltiple</button>
       
          </nav>
        </div>
      </header>

      <main className="main-content">
        <section className="hero">
          <div className="hero-content">
            <h2>Encuentra los mejores vuelos</h2>
            <p>Compara precios, reserva tu próximo viaje y gestiona tus reservas con la mejor experiencia</p>
          </div>
        </section>

        <section id="search" className="search-section">
          <BuscarVuelos />
        </section>

          <section id="facturacion" className="facturacion-section">
          <ConsultarFacturas />
        </section>

        <section id="multiple" className="multiple-section">
          <CompraMultiple />
        </section>

      
      </main>

      <footer className="app-footer">
        <p>&copy; 2025 Viajecitos SA. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

export default App;
