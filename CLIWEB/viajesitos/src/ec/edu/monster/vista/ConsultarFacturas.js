// src/ec/edu/monster/vista/ConsultarFacturas.js
import React, { useState } from 'react';
import { buscarFacturasPorNombre, buscarFacturasPorFechas } from '../controlador/CompraControlador';
import DetalleFactura from './DetalleFactura';
import './ConsultarFacturas.css';

function ConsultarFacturas() {
  const [searchType, setSearchType] = useState('nombre');
  const [customerName, setCustomerName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [selectedFacturaId, setSelectedFacturaId] = useState(null);

  const handleSearchByName = async (e) => {
    e.preventDefault();
    
    if (!customerName.trim()) {
      setMensaje('Por favor ingresa el nombre del cliente');
      return;
    }
    
    setLoading(true);
    setMensaje('');
    
    try {
      const resultado = await buscarFacturasPorNombre(customerName.trim());
      setFacturas(resultado);
      
      if (resultado.length === 0) {
        setMensaje('No se encontraron facturas para este cliente');
      } else {
        setMensaje(`Se encontraron ${resultado.length} factura(s)`);
      }
    } catch (error) {
      setMensaje('Error al buscar facturas');
      setFacturas([]);
    } finally {
      setLoading(false);
    }
  };

 const handleSearchByDates = async (e) => {
  e.preventDefault();
  if (!startDate || !endDate) {
    setMensaje('Por favor selecciona ambas fechas');
    return;
  }
  if (new Date(startDate) > new Date(endDate)) {
    setMensaje('La fecha de inicio debe ser anterior a la fecha final');
    return;
  }
  setLoading(true);
  setMensaje('');
  try {
    // Enviar fechas en formato local yyyy-MM-ddT00:00:00 y yyyy-MM-ddT23:59:59
    const soapStart = `${startDate}T00:00:00`;
    const soapEnd = `${endDate}T23:59:59`;
    console.log('Fechas enviadas al backend:', { soapStart, soapEnd });
    const resultado = await buscarFacturasPorFechas(soapStart, soapEnd);
    console.log('Facturas recibidas:', resultado);
    setFacturas(resultado);
    if (resultado.length === 0) {
      setMensaje('No se encontraron facturas en este rango de fechas');
    } else {
      setMensaje(`Se encontraron ${resultado.length} factura(s)`);
    }
  } catch (error) {
    console.error('Error en búsqueda por fechas:', error);
    setMensaje('Error al buscar facturas: ' + error.message);
    setFacturas([]);
  } finally {
    setLoading(false);
  }
};

  const formatDate = (dateString) => {
    if (!dateString) return '';
    // Intenta parsear formato ISO (con o sin milisegundos)
    let date = new Date(dateString);
    if (isNaN(date.getTime())) {
      // Intenta agregar 'Z' para forzar UTC
      date = new Date(dateString + 'Z');
    }
    if (isNaN(date.getTime())) {
      // Intenta quitar milisegundos si existen
      const sinMs = dateString.split('.')[0];
      date = new Date(sinMs);
    }
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleString('es-EC', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const clearResults = () => {
    setFacturas([]);
    setMensaje('');
    setCustomerName('');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="consultar-facturas">
      <div className="search-header">
        <h3>🧾 Consultar Facturas</h3>
        <p>Busca facturas por cliente o rango de fechas</p>
      </div>

      <div className="search-options">
        <div className="option-tabs">
          <button 
            className={`tab-button ${searchType === 'nombre' ? 'active' : ''}`}
            onClick={() => setSearchType('nombre')}
          >
            👤 Por Cliente
          </button>
         
        </div>

        {searchType === 'nombre' ? (
          <form onSubmit={handleSearchByName} className="search-form">
            <div className="input-group">
              <label>👤 Nombre del Cliente</label>
              <input
                type="text"
                placeholder="Ingresa el nombre completo"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                className="search-input"
                required
              />
            </div>
            <button 
              type="submit" 
              className={`search-button ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? '⏳ Buscando...' : '🔍 Buscar Facturas'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSearchByDates} className="search-form">
            <div className="date-inputs">
              <div className="input-group">
                <label>📅 Fecha Inicio</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="search-input"
                  required
                />
              </div>
              <div className="input-group">
                <label>📅 Fecha Final</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="search-input"
                  required
                />
              </div>
            </div>
            <button 
              type="submit" 
              className={`search-button ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? '⏳ Buscando...' : '🔍 Buscar Facturas'}
            </button>
          </form>
        )}

        {(facturas.length > 0 || mensaje) && (
          <button onClick={clearResults} className="clear-button">
            🗑️ Limpiar Resultados
          </button>
        )}
      </div>

      {mensaje && (
        <div className={`message ${facturas.length > 0 ? 'success' : 'info'}`}>
          {mensaje}
        </div>
      )}

      {facturas.length > 0 && (
        <div className="facturas-results">
          <h4>📋 Resultados de la Búsqueda</h4>
          <div className="facturas-grid">
            {facturas.map((factura, index) => (
              <div key={factura.id || index} className="factura-card">
                <div className="factura-header">
                  <h5>🧾 Factura #{factura.numeroFactura}</h5>
                  <div className="factura-total">${factura.total?.toFixed(2) || '0.00'}</div>
                </div>
                <div className="factura-details">
                  <div className="detail-row"><span className="detail-label">👤 Cliente:</span> <span className="detail-value">{factura.nombreCliente}</span></div>
                  <div className="detail-row"><span className="detail-label">🪪 Cédula:</span> <span className="detail-value">{factura.cedula}</span></div>
                  <div className="detail-row"><span className="detail-label">🏠 Dirección:</span> <span className="detail-value">{factura.direccion}</span></div>
                  <div className="detail-row"><span className="detail-label">📧 Correo:</span> <span className="detail-value">{factura.correo}</span></div>
                  <div className="detail-row"><span className="detail-label">📅 Fecha:</span> <span className="detail-value">{factura.fecha ? formatDate(factura.fecha) : (factura.fechaEmision ? formatDate(factura.fechaEmision) : '[Sin fecha]')}</span></div>
                  {/* Para depuración, muestra el valor crudo: */}
                  {/* <div className="detail-row"><span className="detail-label">Raw:</span> <span className="detail-value">{factura.fecha || factura.fechaEmision || '[Sin valor]'}</span></div> */}
                  <div className="detail-row"><span className="detail-label">💵 Subtotal:</span> <span className="detail-value">${factura.subtotal?.toFixed(2) || '0.00'}</span></div>
                  <div className="detail-row"><span className="detail-label">🧾 IVA:</span> <span className="detail-value">${factura.iva?.toFixed(2) || '0.00'}</span></div>
                  <div className="detail-row"><span className="detail-label">💰 Total:</span> <span className="detail-value">${factura.total?.toFixed(2) || '0.00'}</span></div>
                </div>
                <div className="factura-actions">
                  <button 
                    onClick={() => {
                      console.log('🔍 ConsultarFacturas - Abriendo detalles para factura:', factura);
                      console.log('🎯 ConsultarFacturas - ID seleccionado:', factura.id);
                      setSelectedFacturaId(factura.id);
                    }}
                    className="view-details-btn"
                  >
                    🔍 Ver Detalles
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedFacturaId && (
        <DetalleFactura 
          facturaId={selectedFacturaId}
          onClose={() => setSelectedFacturaId(null)}
        />
      )}

      <div className="search-info">
        <div className="info-card">
          <h4>💡 Información de Búsqueda</h4>
          <ul>
            <li>🔍 Busca por nombre exacto del cliente</li>
            <li>📅 Usa rangos de fechas para búsquedas específicas</li>
            <li>📋 Todas las facturas generadas aparecerán aquí</li>
            <li>💾 Los resultados se actualizan en tiempo real</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ConsultarFacturas;
