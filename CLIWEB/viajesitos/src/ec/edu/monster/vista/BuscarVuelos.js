// src/ec/edu/monster/vista/BuscarVuelos.js
import React, { useState } from 'react';
import { buscarVuelos } from '../controlador/VueloControlador';
import './BuscarVuelos.css';

function BuscarVuelos() {
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [fecha, setFecha] = useState('');
  const [vuelos, setVuelos] = useState([]);
  const [loading, setLoading] = useState(false);
  const handleBuscar = async () => {
    if (!origen || !destino || !fecha) {
      alert("Por favor completa todos los campos");
      return;
    }
    
    setLoading(true);
    try {
      const resultadoVuelos = await buscarVuelos(origen, destino, fecha);
      if (resultadoVuelos.length === 0) {
        alert("Vuelo no disponible.");
        setVuelos([]);
        return;
      }
      // Ordenar vuelos de mayor a menor precio antes de renderizar
      const vuelosOrdenados = resultadoVuelos.slice().sort((a, b) => b.valor - a.valor);
      setVuelos(vuelosOrdenados);
    } catch (err) {
      alert("Error consultando vuelos.");
    } finally {
      setLoading(false);
    }
  };
  const handleReservar = (vuelo) => {
    // Navegar a la sección de reservas
    const bookingSection = document.getElementById('booking');
    if (bookingSection) {
      bookingSection.scrollIntoView({ 
        behavior: 'smooth' 
      });
      
      // Pre-llenar el formulario de reserva con el ID del vuelo después de un pequeño delay
      setTimeout(() => {
        const flightIdInput = document.querySelector('#booking input[placeholder*="ID del vuelo"]');
        if (flightIdInput) {
          flightIdInput.value = vuelo.id;
          flightIdInput.dispatchEvent(new Event('input', { bubbles: true }));
          flightIdInput.focus();
        }
      }, 500);
    }
  };

  return (
    <div className="buscar-vuelos">
      <div className="search-header">
        <h3>🔍 Buscar Vuelos</h3>
        <p>Encuentra el vuelo perfecto para tu próximo destino</p>
      </div>
      
      <div className="search-form">
        <div className="input-group">
          <label>✈️ Origen</label>
          <input 
            placeholder="Ciudad de origen (ej: UIO)" 
            value={origen} 
            onChange={e => setOrigen(e.target.value.toUpperCase())}
            className="search-input"
          />
        </div>
        
        <div className="input-group">
          <label>🏁 Destino</label>
          <input 
            placeholder="Ciudad de destino (ej: GYE)" 
            value={destino} 
            onChange={e => setDestino(e.target.value.toUpperCase())}
            className="search-input"
          />
        </div>
        
        <div className="input-group">
          <label>📅 Fecha</label>
          <input 
            type="date" 
            value={fecha} 
            onChange={e => setFecha(e.target.value)}
            className="search-input"
          />
        </div>
        
        <button 
          onClick={handleBuscar} 
          className={`search-button ${loading ? 'loading' : ''}`}
          disabled={loading}
        >
          {loading ? '🔄 Buscando...' : '🚀 Buscar Vuelos'}
        </button>
      </div>

      <div className="flight-results">
        {vuelos.length > 0 && (
          <div className="results-header">
            <h4>✈️ Vuelos Disponibles</h4>
            <p>Selecciona el vuelo que mejor se adapte a tus planes</p>
          </div>
        )}

        {vuelos.map(vuelo => (
          <div key={vuelo.id} className="flight-card">
            <div className="flight-info">
              <div className="route">
                <span className="city">{vuelo.ciudadOrigen}</span>
                <div className="flight-path">
                  <div className="path-line"></div>
                  <span className="plane">✈️</span>
                </div>
                <span className="city">{vuelo.ciudadDestino}</span>
              </div>
              
              <div className="flight-details">
                <div className="detail-item">
                  <span className="label">ID Vuelo:</span>
                  <span className="value">#{vuelo.id}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Hora de Salida:</span>
                  <span className="value">{new Date(vuelo.horaSalida).toLocaleString()}</span>
                </div>
              </div>
            </div>
            
            <div className="price-section">
              <div className="price">
                <span className="currency">$</span>
                <span className="amount">{vuelo.valor}</span>
              </div>              
              <button 
                className="book-button"
                onClick={() => handleReservar(vuelo)}
              >
                💳 Reservar Ahora
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BuscarVuelos;
