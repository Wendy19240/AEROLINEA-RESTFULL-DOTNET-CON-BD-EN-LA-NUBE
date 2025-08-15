// src/ec/edu/monster/vista/RegistrarFactura.js
import React, { useState, useEffect } from 'react';
import { generarFactura } from '../controlador/CompraControlador';
import './RegistrarFactura.css';

function RegistrarFactura({ reservaData, onFacturaGenerada, onVolver }) {
  const [formData, setFormData] = useState({
    nombreCliente: '',
    direccion: '',
    telefono: '',
    email: '',
    cedula: '',
    observaciones: ''
  });
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [factura, setFactura] = useState(null);

  useEffect(() => {
    if (reservaData?.passengerName) {
      setFormData(prev => ({
        ...prev,
        nombreCliente: reservaData.passengerName
      }));
    }
  }, [reservaData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nombreCliente || !formData.cedula || !formData.telefono) {
      setMensaje('Por favor completa los campos obligatorios marcados con *');
      return;
    }
    
    setLoading(true);
    setMensaje('');
    
    try {
      // Usar el ID del vuelo como ticketPurchaseId (en una implementación real, esto vendría de la reserva)
      const ticketPurchaseId = reservaData?.flightId || 1;
      const facturaGenerada = await generarFactura(ticketPurchaseId);
      
      if (facturaGenerada) {
        setFactura(facturaGenerada);
        setMensaje('¡Factura generada exitosamente! ✅');
        
        if (onFacturaGenerada) {
          onFacturaGenerada(facturaGenerada);
        }
      } else {
        setMensaje('No se pudo generar la factura. Inténtalo nuevamente. ❌');
      }
    } catch (error) {
      console.error('Error al generar factura:', error);
      setMensaje('Error al generar la factura. ❌');
    } finally {
      setLoading(false);
    }
  };

  const handleVolver = () => {
    if (onVolver) {
      onVolver();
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

  if (factura) {
    return (
      <div className="registrar-factura">
        <div className="factura-success">
          <div className="success-header">
            <h3>🎉 ¡Factura Generada Exitosamente!</h3>
            <p>Aquí tienes los detalles de tu factura</p>
          </div>

          <div className="factura-completa">
            <div className="factura-header-complete">
              <h4>🧾 Factura #{factura.numeroFactura}</h4>
              <div className="factura-fecha">{formatDate(factura.fechaEmision)}</div>
            </div>

            <div className="factura-body">
              <div className="cliente-info">
                <h5>📋 Información del Cliente</h5>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Nombre:</span>
                    <span className="value">{formData.nombreCliente}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Cédula:</span>
                    <span className="value">{formData.cedula}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Teléfono:</span>
                    <span className="value">{formData.telefono}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Email:</span>
                    <span className="value">{formData.email || 'No proporcionado'}</span>
                  </div>
                  {formData.direccion && (
                    <div className="info-item full-width">
                      <span className="label">Dirección:</span>
                      <span className="value">{formData.direccion}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="vuelo-info">
                <h5>✈️ Información del Vuelo</h5>
                <div className="vuelo-details">
                  <p>{reservaData?.flight?.ciudadOrigen} → {reservaData?.flight?.ciudadDestino}</p>
                  <p>Hora de salida: {reservaData?.flight?.horaSalida}</p>
                  <p className="descripcion">{factura.descripcion}</p>
                </div>
              </div>

              <div className="factura-total">
                <div className="total-line">
                  <span>Total a Pagar:</span>
                  <span className="amount">${factura.total?.toFixed(2) || '0.00'}</span>
                </div>
              </div>

              {formData.observaciones && (
                <div className="observaciones">
                  <h5>📝 Observaciones</h5>
                  <p>{formData.observaciones}</p>
                </div>
              )}
            </div>

            <div className="factura-actions">
              <button onClick={handleVolver} className="btn-secondary">
                🔙 Volver al Inicio
              </button>
              <button className="btn-primary">
                📥 Descargar Factura
              </button>
              <button className="btn-primary">
                📧 Enviar por Email
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="registrar-factura">
      <div className="factura-header">
        <h3>🧾 Completar Datos para Factura</h3>
        <p>Ingresa la información necesaria para generar tu factura</p>
      </div>

      {reservaData && (
        <div className="reserva-summary">
          <h4>📋 Resumen de tu Reserva</h4>
          <div className="summary-content">
            <div className="flight-info">
              <span className="route">
                {reservaData.flight?.ciudadOrigen} → {reservaData.flight?.ciudadDestino}
              </span>
              <span className="price">${reservaData.flight?.valor?.toFixed(2)}</span>
            </div>
            <div className="passenger-info">
              <span>Pasajero: {reservaData.passengerName}</span>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="factura-form">
        <div className="form-section">
          <h5>👤 Datos del Cliente</h5>
          <div className="form-grid">
            <div className="input-group">
              <label>Nombre Completo *</label>
              <input
                type="text"
                name="nombreCliente"
                value={formData.nombreCliente}
                onChange={handleInputChange}
                className="form-input"
                required
                placeholder="Nombre completo"
              />
            </div>

            <div className="input-group">
              <label>Cédula/Pasaporte *</label>
              <input
                type="text"
                name="cedula"
                value={formData.cedula}
                onChange={handleInputChange}
                className="form-input"
                required
                placeholder="Número de identificación"
              />
            </div>

            <div className="input-group">
              <label>Teléfono *</label>
              <input
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleInputChange}
                className="form-input"
                required
                placeholder="Número de teléfono"
              />
            </div>

            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="form-input"
                placeholder="correo@ejemplo.com"
              />
            </div>

            <div className="input-group full-width">
              <label>Dirección</label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Dirección completa"
              />
            </div>

            <div className="input-group full-width">
              <label>Observaciones</label>
              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={handleInputChange}
                className="form-textarea"
                rows="3"
                placeholder="Comentarios adicionales (opcional)"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={handleVolver}
            className="btn-secondary"
          >
            🔙 Volver
          </button>
          
          <button 
            type="submit" 
            className={`btn-primary ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? '⏳ Generando...' : '🧾 Generar Factura'}
          </button>
        </div>
      </form>

      {mensaje && (
        <div className={`message ${mensaje.includes('✅') ? 'success' : 'error'}`}>
          {mensaje}
        </div>
      )}

      <div className="form-info">
        <div className="info-card">
          <h4>💡 Información Importante</h4>
          <ul>
            <li>📋 Los campos marcados con * son obligatorios</li>
            <li>🧾 La factura se genera inmediatamente</li>
            <li>📧 Puedes solicitar envío por email</li>
            <li>📄 Conserva tu factura para futuros reclamos</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default RegistrarFactura;
