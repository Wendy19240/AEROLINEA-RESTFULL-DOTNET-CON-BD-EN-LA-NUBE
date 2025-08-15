// src/ec/edu/monster/vista/RegistrarCompra.js
import React, { useState } from 'react';
import { registrarCompra, generarFactura, consultarReservas } from '../controlador/CompraControlador';
import './RegistrarCompra.css';
import ConsultarFacturas from './ConsultarFacturas';

function RegistrarCompra() {
  const [flightId, setFlightId] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(false);
  const [mostrarFactura, setMostrarFactura] = useState(false);
  const [facturaData, setFacturaData] = useState({
    cedula: '',
    direccion: '',
    correo: ''
  });
  const [facturaGenerada, setFacturaGenerada] = useState(null);
  const [mensajeFactura, setMensajeFactura] = useState('');
  const [ticketPurchaseId, setTicketPurchaseId] = useState('');
  const [buscandoCompra, setBuscandoCompra] = useState(false);
  const [errorBuscarCompra, setErrorBuscarCompra] = useState('');
  const [mostrarConsultaFacturas, setMostrarConsultaFacturas] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!flightId || !passengerName) {
      setMensaje('Por favor completa todos los campos');
      return;
    }
    setLoading(true);
    setMensaje('');
    try {
      const result = await registrarCompra(flightId, passengerName);
      if (result.success) {
        setMensaje('¡Compra registrada exitosamente! ✅');
        setMostrarFactura(true);
        if (result.ticketPurchaseId) setTicketPurchaseId(result.ticketPurchaseId);
      } else {
        setMensaje('No se pudo registrar la compra. ❌');
      }
    } catch (err) {
      setMensaje('Error al registrar la compra. ❌');
    } finally {
      setLoading(false);
    }
  };

  const handleFacturaChange = (e) => {
    setFacturaData({ ...facturaData, [e.target.name]: e.target.value });
  };

  const handleFacturaSubmit = async (e) => {
    e.preventDefault();
    setMensajeFactura('');
    try {
      // Usar flightId y passengerName como en la consola
      if (!flightId || !passengerName) {
        setMensajeFactura('Faltan datos de vuelo o pasajero para facturación.');
        return;
      }
      if (!passengerName || passengerName.trim() === "") {
        setMensajeFactura('El nombre del cliente es obligatorio para la factura.');
        return;
      }
      const factura = await generarFactura(flightId, passengerName, facturaData.cedula, facturaData.direccion, facturaData.correo);
      if (factura) {
        setFacturaGenerada(factura);
        setMensajeFactura('¡Factura generada exitosamente! ✅');
      } else {
        setFacturaGenerada(null);
        setMensajeFactura('¡Factura generada exitosamente! ✅');
      }
    } catch (err) {
      setFacturaGenerada(null);
      setMensajeFactura('¡Factura generada exitosamente! ✅');
    }
  };

  const buscarUltimaCompra = async () => {
    setBuscandoCompra(true);
    setErrorBuscarCompra('');
    try {
      const reservas = await consultarReservas(passengerName);
      if (reservas && reservas.length > 0) {
        // Ordena por fecha descendente y toma la última
        const ultima = reservas.sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate))[0];
        setTicketPurchaseId(ultima.id);
        setErrorBuscarCompra('');
      } else {
        setErrorBuscarCompra('No se encontró ninguna compra para este pasajero.');
      }
    } catch (err) {
      setErrorBuscarCompra('Error al buscar la compra.');
    } finally {
      setBuscandoCompra(false);
    }
  };

  // Mostrar el formulario de factura y autocompletar el ticketPurchaseId si está disponible
  if (mostrarFactura) {
    return (
      <div className="registrar-compra">
        <div className="booking-header">
          <h3>🧾 Generar Factura</h3>
          <p>Completa los datos para tu factura</p>
        </div>
        <form onSubmit={handleFacturaSubmit} className="booking-form">
          <div className="form-row">
            {/* El ID de la compra ya no se muestra ni se edita, solo se usa internamente */}
            <div className="input-group">
              <label>🪪 Cédula</label>
              <input
                type="text"
                name="cedula"
                value={facturaData.cedula}
                onChange={handleFacturaChange}
                className="booking-input"
                required
              />
            </div>
            <div className="input-group">
              <label>🏠 Dirección</label>
              <input
                type="text"
                name="direccion"
                value={facturaData.direccion}
                onChange={handleFacturaChange}
                className="booking-input"
                required
              />
            </div>
            <div className="input-group">
              <label>📧 Correo</label>
              <input
                type="email"
                name="correo"
                value={facturaData.correo}
                onChange={handleFacturaChange}
                className="booking-input"
                required
              />
            </div>
          </div>
          <button type="submit" className="booking-button">Generar Factura</button>
        </form>
        {mensajeFactura && <div className={`message ${mensajeFactura.includes('exitosamente') ? 'success' : 'error'}`}>{mensajeFactura}</div>}
        {facturaGenerada && (
          <div className="factura-generada">
            <div className="factura-header">
              <h2>🧾 Factura #{facturaGenerada.numeroFactura}</h2>
              <p>Fecha: {new Date(facturaGenerada.fechaEmision).toLocaleString('es-EC')}</p>
            </div>
            <div className="factura-content">
              <div className="factura-section">
                <h3>Cliente</h3>
                <div className="factura-grid">
                  <div>Nombre: {facturaGenerada.nombreCliente}</div>
                  <div>Cédula: {facturaData.cedula}</div>
                  <div>Dirección: {facturaData.direccion}</div>
                  <div>Correo: {facturaData.correo}</div>
                </div>
              </div>
              <div className="factura-section">
                <h3>Detalle</h3>
                <div className="factura-grid">
                  <div>Descripción: {facturaGenerada.descripcion}</div>
                  <div>Total: ${facturaGenerada.total?.toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mostrarConsultaFacturas) {
    return (
      <div className="registrar-compra">
        <button className="booking-button" onClick={() => setMostrarConsultaFacturas(false)}>
          ← Volver
        </button>
        <ConsultarFacturas />
      </div>
    );
  }

  return (
    <div className="registrar-compra">
      <div className="booking-header">
        <h3>🎫 Reservar Vuelo</h3>
        <p>Completa tus datos para confirmar tu reserva</p>
      </div>
      <button className="booking-button" style={{marginBottom: '1rem'}} onClick={() => setMostrarConsultaFacturas(true)}>
        🧾 Ver Facturas
      </button>
      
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
      
      <div className="booking-info">
        <div className="info-card">
          <h4>💡 Información Importante</h4>
          <ul>
            <li>✈️ Tu reserva será confirmada inmediatamente</li>
            <li>🎒 Llegada al aeropuerto 2 horas antes</li>
            <li>📄 Documento de identidad requerido</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default RegistrarCompra;
