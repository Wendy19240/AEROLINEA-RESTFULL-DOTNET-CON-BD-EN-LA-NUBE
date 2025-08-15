// src/ec/edu/monster/vista/RegistrarCompra.js
import React, { useState } from 'react';
import { registrarCompra, generarFactura } from '../controlador/CompraControlador';
import './RegistrarCompra.css';

function RegistrarCompra() {
  const [flightId, setFlightId] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFacturaForm, setShowFacturaForm] = useState(false);
  const [reservaExitosa, setReservaExitosa] = useState(false);
  const [reservaData, setReservaData] = useState(null);
  
  // Estados para el formulario de factura
  const [formDataFactura, setFormDataFactura] = useState({
    nombreCliente: '',
    direccion: '',
    telefono: '',
    email: '',
    cedula: '',
    observaciones: ''
  });
  const [loadingFactura, setLoadingFactura] = useState(false);
  const [mensajeFactura, setMensajeFactura] = useState('');
  const [factura, setFactura] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!flightId || !passengerName) {
      setMensaje('Por favor completa todos los campos');
      return;
    }
    
    setLoading(true);
    setMensaje('');
    
    try {
      const ok = await registrarCompra(flightId, passengerName);
      if (ok) {
        setMensaje('¡Compra registrada exitosamente! ✅');
        setReservaExitosa(true);
        
        // Preparar datos de la reserva
        const reservaInfo = {
          flightId: flightId,
          passengerName: passengerName,
          ticketPurchaseId: flightId,
          flight: {
            ciudadOrigen: 'Origen',
            ciudadDestino: 'Destino',
            valor: 100,
            horaSalida: 'TBD'
          },
          purchaseDate: new Date().toISOString()
        };
        
        setReservaData(reservaInfo);
        
        // Pre-llenar el formulario de factura
        setFormDataFactura(prev => ({
          ...prev,
          nombreCliente: passengerName
        }));
        
      } else {
        setMensaje('No se pudo registrar la compra. ❌');
      }
    } catch (err) {
      setMensaje('Error al registrar la compra. ❌');
    } finally {
      setLoading(false);
    }
  };

  const handleIrAFactura = () => {
    setShowFacturaForm(true);
  };

  const handleInputChangeFactura = (e) => {
    const { name, value } = e.target;
    setFormDataFactura(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitFactura = async (e) => {
    e.preventDefault();
    
    if (!formDataFactura.nombreCliente || !formDataFactura.cedula || !formDataFactura.telefono) {
      setMensajeFactura('Por favor completa los campos obligatorios marcados con *');
      return;
    }
    
    setLoadingFactura(true);
    setMensajeFactura('');
    
    try {
      const ticketPurchaseId = reservaData?.flightId || 1;
      const facturaGenerada = await generarFactura(ticketPurchaseId);
      
      if (facturaGenerada) {
        setFactura(facturaGenerada);
        setMensajeFactura('¡Factura generada exitosamente! ✅');
      } else {
        setMensajeFactura('No se pudo generar la factura. Inténtalo nuevamente. ❌');
      }
    } catch (error) {
      console.error('Error al generar factura:', error);
      setMensajeFactura('Error al generar la factura. ❌');
    } finally {
      setLoadingFactura(false);
    }
  };

  const handleVolver = () => {
    setShowFacturaForm(false);
    setReservaExitosa(false);
    setReservaData(null);
    setFlightId('');
    setPassengerName('');
    setMensaje('');
    setMensajeFactura('');
    setFactura(null);
    setFormDataFactura({
      nombreCliente: '',
      direccion: '',
      telefono: '',
      email: '',
      cedula: '',
      observaciones: ''
    });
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

  // Si se generó la factura exitosamente, mostrar la factura completa
  if (factura) {
    return (
      <div className="registrar-compra">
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
                    <span className="value">{formDataFactura.nombreCliente}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Cédula:</span>
                    <span className="value">{formDataFactura.cedula}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Teléfono:</span>
                    <span className="value">{formDataFactura.telefono}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Email:</span>
                    <span className="value">{formDataFactura.email || 'No proporcionado'}</span>
                  </div>
                  {formDataFactura.direccion && (
                    <div className="info-item full-width">
                      <span className="label">Dirección:</span>
                      <span className="value">{formDataFactura.direccion}</span>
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

              {formDataFactura.observaciones && (
                <div className="observaciones">
                  <h5>📝 Observaciones</h5>
                  <p>{formDataFactura.observaciones}</p>
                </div>
              )}
            </div>

            <div className="factura-actions">
              <button onClick={handleVolver} className="booking-button">
                🔙 Volver al Inicio
              </button>
              <button className="booking-button">
                📥 Descargar Factura
              </button>
              <button className="booking-button">
                📧 Enviar por Email
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Si se debe mostrar el formulario de factura
  if (showFacturaForm) {
    return (
      <div className="registrar-compra">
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

        <form onSubmit={handleSubmitFactura} className="booking-form">
          <div className="form-section">
            <h5>👤 Datos del Cliente</h5>
            <div className="form-row">
              <div className="input-group">
                <label>Nombre Completo *</label>
                <input
                  type="text"
                  name="nombreCliente"
                  value={formDataFactura.nombreCliente}
                  onChange={handleInputChangeFactura}
                  className="booking-input"
                  required
                  placeholder="Nombre completo"
                />
              </div>

              <div className="input-group">
                <label>Cédula/Pasaporte *</label>
                <input
                  type="text"
                  name="cedula"
                  value={formDataFactura.cedula}
                  onChange={handleInputChangeFactura}
                  className="booking-input"
                  required
                  placeholder="Número de identificación"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Teléfono *</label>
                <input
                  type="tel"
                  name="telefono"
                  value={formDataFactura.telefono}
                  onChange={handleInputChangeFactura}
                  className="booking-input"
                  required
                  placeholder="Número de teléfono"
                />
              </div>

              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formDataFactura.email}
                  onChange={handleInputChangeFactura}
                  className="booking-input"
                  placeholder="correo@ejemplo.com"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Dirección</label>
              <input
                type="text"
                name="direccion"
                value={formDataFactura.direccion}
                onChange={handleInputChangeFactura}
                className="booking-input"
                placeholder="Dirección completa"
              />
            </div>

            <div className="input-group">
              <label>Observaciones</label>
              <textarea
                name="observaciones"
                value={formDataFactura.observaciones}
                onChange={handleInputChangeFactura}
                className="booking-input"
                rows="3"
                placeholder="Comentarios adicionales (opcional)"
              />
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={handleVolver}
              className="booking-button secondary"
            >
              🔙 Volver
            </button>
            
            <button 
              type="submit" 
              className={`booking-button ${loadingFactura ? 'loading' : ''}`}
              disabled={loadingFactura}
            >
              {loadingFactura ? '⏳ Generando...' : '🧾 Generar Factura'}
            </button>
          </div>
        </form>

        {mensajeFactura && (
          <div className={`message ${mensajeFactura.includes('✅') ? 'success' : 'error'}`}>
            {mensajeFactura}
          </div>
        )}

        <div className="booking-info">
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

  // Vista principal del formulario de reserva
  return (
    <div className="registrar-compra">
      <div className="booking-header">
        <h3>🎫 Reservar Vuelo</h3>
        <p>Completa tus datos para confirmar tu reserva</p>
      </div>
      
      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-row">
          <div className="input-group">
            <label>🆔 ID del Vuelo</label>
            <input
              type="number"
              placeholder="Ingresa el ID del vuelo"
              value={flightId}
              onChange={e => setFlightId(e.target.value)}
              className="booking-input"
              required
            />
          </div>
          
          <div className="input-group">
            <label>👤 Nombre del Pasajero</label>
            <input
              type="text"
              placeholder="Nombre completo"
              value={passengerName}
              onChange={e => setPassengerName(e.target.value)}
              className="booking-input"
              required
            />
          </div>
        </div>
        
        <button 
          type="submit" 
          className={`booking-button ${loading ? 'loading' : ''}`}
          disabled={loading}
        >
          {loading ? '⏳ Procesando...' : '🚀 Confirmar Reserva'}
        </button>
      </form>
      
      {mensaje && (
        <div className={`message ${mensaje.includes('✅') ? 'success' : 'error'}`}>
          {mensaje}
        </div>
      )}

      {reservaExitosa && !showFacturaForm && (
        <div className="reserva-exitosa">
          <div className="success-section">
            <h4>🎉 ¡Reserva Confirmada!</h4>
            <p>Tu vuelo ha sido reservado exitosamente</p>
            <button 
              onClick={handleIrAFactura}
              className="booking-button primary"
            >
              🧾 Generar Factura
            </button>
          </div>
        </div>
      )}
      
      <div className="booking-info">
        <div className="info-card">
          <h4>💡 Información Importante</h4>
          <ul>
            <li>✈️ Tu reserva será confirmada inmediatamente</li>
            <li>🧾 Podrás generar tu factura después de la reserva</li>
            <li>🎒 Llegada al aeropuerto 2 horas antes</li>
            <li>📄 Documento de identidad requerido</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default RegistrarCompra;
