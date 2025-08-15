// src/ec/edu/monster/vista/ConsultarReservas.js
import React, { useState } from 'react';
import { consultarReservas, verificarEstadoTablas } from '../controlador/CompraControlador';
import './ConsultarReservas.css';

function ConsultarReservas() {
  const [passengerName, setPassengerName] = useState('');
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const handleConsultar = async (e) => {
    e.preventDefault();
    
    if (!passengerName.trim()) {
      setMensaje('Por favor ingresa el nombre del pasajero');
      return;
    }
    
    setLoading(true);
    setMensaje('');
    setReservas([]);
    
    try {
      const reservasData = await consultarReservas(passengerName);
      if (reservasData.length === 0) {
        setMensaje('No se encontraron reservas para este pasajero');
      } else {
        setReservas(reservasData);
        setMensaje(`Se encontraron ${reservasData.length} reserva(s)`);
      }
    } catch (err) {
      setMensaje('Error al consultar las reservas');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🔧 MÉTODO TEMPORAL PARA DEBUGGING
  const handleVerificarTablas = async () => {
    setLoading(true);
    setMensaje('Verificando estado de tablas de amortización...');
    
    try {
      const resultado = await verificarEstadoTablas();
      setMensaje(resultado ? 
        '✅ Verificación completada - revisa la consola del navegador para ver los detalles' : 
        '❌ Error en la verificación'
      );
    } catch (err) {
      setMensaje('❌ Error al verificar las tablas');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="consultar-reservas">
      <div className="reservas-header">
        <h3>🎫 Consultar Reservas</h3>
        <p>Ingresa tu nombre para ver todas tus reservas de vuelos</p>
      </div>
      
      <form onSubmit={handleConsultar} className="search-form">
        <div className="search-container">
          <div className="input-group">
            <label>👤 Nombre del Pasajero</label>
            <input
              type="text"
              placeholder="Ingresa tu nombre completo"
              value={passengerName}
              onChange={e => setPassengerName(e.target.value)}
              className="search-input"
              required
            />
          </div>
          <button 
            type="submit" 
            className={`search-button ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? '🔍 Consultando...' : '🔍 Buscar Reservas'}
          </button>
      
         
        </div>
      </form>
      
      {mensaje && (
        <div className={`message ${reservas.length > 0 ? 'success' : 'info'}`}>
          {mensaje}
        </div>
      )}

      {reservas.length > 0 && (
        <div className="reservas-container">
          <div className="reservas-grid">
            {reservas.map((reserva, index) => (
              <div key={reserva.id || index} className="reserva-card">
                <div className="card-header">
                  <div className="reservation-id">
                    <span className="label">Reserva #</span>
                    <span className="id">{reserva.id}</span>
                  </div>
                  <div className="status-badge">
                    <span className="status">✅ Confirmada</span>
                  </div>
                </div>
                
                <div className="flight-route">
                  <div className="route-visual">
                    <div className="city-info">
                      <span className="city-code">{reserva.flight?.ciudadOrigen}</span>
                      <span className="city-label">Origen</span>
                    </div>
                    <div className="route-line">
                      <div className="line"></div>
                      <span className="plane-icon">✈️</span>
                    </div>
                    <div className="city-info">
                      <span className="city-code">{reserva.flight?.ciudadDestino}</span>
                      <span className="city-label">Destino</span>
                    </div>
                  </div>
                </div>
                
                <div className="flight-details">
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="icon">🛫</span>
                      <div className="detail-content">
                        <span className="label">Vuelo</span>
                        <span className="value">#{reserva.flight?.id}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <span className="icon">💰</span>
                      <div className="detail-content">
                        <span className="label">Precio</span>
                        <span className="value">${reserva.flight?.valor}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="icon">🕐</span>
                      <div className="detail-content">
                        <span className="label">Salida</span>
                        <span className="value">{formatDate(reserva.flight?.horaSalida)}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <span className="icon">📅</span>
                      <div className="detail-content">
                        <span className="label">Reservado</span>
                        <span className="value">{formatDate(reserva.purchaseDate)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="passenger-info">
                  <div className="passenger-details">
                    <span className="passenger-icon">👤</span>
                    <div className="passenger-name">
                      <span className="label">Pasajero</span>
                      <span className="name">{reserva.passengerName}</span>
                    </div>
                  </div>
                </div>
                
               
              </div>
            ))}
          </div>
        </div>
      )}
      
      {reservas.length === 0 && !loading && !mensaje && (
        <div className="empty-state">
          <div className="empty-icon">🎫</div>
          <h4>¿Buscas tus reservas?</h4>
          <p>Ingresa tu nombre para consultar todas tus reservas de vuelos</p>
        </div>
      )}
    </div>
  );
}

export default ConsultarReservas;
