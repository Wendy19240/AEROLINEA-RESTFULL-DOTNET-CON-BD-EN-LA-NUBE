// src/ec/edu/monster/vista/DetalleFactura.js
import React, { useState, useEffect } from 'react';
import { obtenerFacturaConDetalles } from '../controlador/CompraControlador';
import TablaAmortizacion from './TablaAmortizacion';
import './DetalleFactura.css';

function DetalleFactura({ facturaId, onClose }) {
  const [factura, setFactura] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mostrarTablaAmortizacion, setMostrarTablaAmortizacion] = useState(false);

  const handleMostrarAmortizacion = () => {
    setMostrarTablaAmortizacion(true);
  };

  useEffect(() => {
    const cargarFactura = async () => {
      try {
        setLoading(true);
        console.log('🔍 DetalleFactura - Cargando facturaId:', facturaId);
        const facturaData = await obtenerFacturaConDetalles(facturaId);
        console.log('📊 DetalleFactura - Datos recibidos:', facturaData);
        if (facturaData) {
          console.log('✅ DetalleFactura - Factura ID recibido:', facturaData.id);
          setFactura(facturaData);
        } else {
          setError('No se pudo cargar la factura');
        }
      } catch (err) {
        console.error('Error cargando factura:', err);
        setError('Error al cargar la factura');
      } finally {
        setLoading(false);
      }
    };

    if (facturaId) {
      cargarFactura();
    }
  }, [facturaId]);

  if (loading) {
    return (
      <div className="detalle-factura-overlay">
        <div className="detalle-factura-modal">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando factura...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="detalle-factura-overlay">
        <div className="detalle-factura-modal">
          <div className="error-container">
            <h3>❌ Error</h3>
            <p>{error}</p>
            <button onClick={onClose} className="close-btn">Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  if (!factura) {
    return null;
  }

  return (
    <div className="detalle-factura-overlay">
      <div className="detalle-factura-modal">
        <div className="factura-header">
          <div className="factura-title">
            <h2>🧾 Factura #{factura.id}</h2>
            <button onClick={onClose} className="close-btn">✕</button>
          </div>
          <p className="factura-fecha">
            Fecha: {new Date(factura.fecha).toLocaleDateString('es-EC', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>

        <div className="factura-content">
          {/* Datos del Cliente */}
          <div className="factura-section">
            <h3>👤 Datos del Cliente</h3>
            <div className="cliente-grid">
              <div className="cliente-item">
                <strong>Nombre:</strong> {factura.clienteNombre}
              </div>
              <div className="cliente-item">
                <strong>Cédula:</strong> {factura.clienteCedula}
              </div>
              <div className="cliente-item">
                <strong>Dirección:</strong> {factura.direccion}
              </div>
              <div className="cliente-item">
                <strong>Correo:</strong> {factura.correo}
              </div>
            </div>
          </div>

          {/* Detalles de Vuelos */}
          <div className="factura-section">
            <h3>✈️ Vuelos Incluidos</h3>
            {factura.detalles && factura.detalles.length > 0 ? (
              <div className="vuelos-grid">
                {factura.detalles.map((detalle, index) => (
                  <div key={detalle.id || index} className="vuelo-detalle">
                    <div className="vuelo-header">
                      <h4>Vuelo #{detalle.vueloId}</h4>
                      <span className="vuelo-precio">${detalle.valor?.toFixed(2)}</span>
                    </div>
                    <div className="pasajero-info">
                      <div className="pasajero-item">
                        <strong>Pasajero:</strong> {detalle.nombrePasajero}
                      </div>
                      <div className="pasajero-item">
                        <strong>Cédula:</strong> {detalle.cedulaPasajero}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-detalles">No se encontraron detalles de vuelos</p>
            )}
          </div>

          {/* Método de Pago */}
          <div className="factura-section">
            <h3>💳 Método de Pago</h3>
            <div className="metodo-pago">
              <span className={`metodo-badge ${factura.metodoPago === 'Credito' || factura.metodoPago === '2' ? 'credito' : 'efectivo'}`}>
                {factura.metodoPago === 'Credito' || factura.metodoPago === '2' ? '💳 Crédito' : '💵 Efectivo'}
              </span>
            </div>
          </div>

          {/* Totales */}
          <div className="factura-section totales-section">
            <h3>💰 Resumen de Costos</h3>
            <div className="totales-grid">
              <div className="total-item">
                <span>Subtotal:</span>
                <span className="amount">${factura.subtotal?.toFixed(2)}</span>
              </div>
              <div className="total-item">
                <span>IVA (12%):</span>
                <span className="amount">${factura.iva?.toFixed(2)}</span>
              </div>
              <div className="total-item total-final">
                <span>Total:</span>
                <span className="amount">${factura.total?.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="factura-footer">
          <button onClick={onClose} className="action-btn">
            Cerrar
          </button>
          {(factura.metodoPago === 'Credito' || factura.metodoPago === '2') && (
            <button 
              onClick={() => {
                console.log('🔍 DetalleFactura - Abriendo tabla amortización para factura ID:', factura.id);
                setMostrarTablaAmortizacion(true);
              }} 
              className="action-btn amortizacion-btn"
            >
              📊 Ver Tabla de Amortización
            </button>
          )}
          <button 
            onClick={() => window.print()} 
            className="action-btn print-btn"
          >
            🖨️ Imprimir
          </button>
        </div>
      </div>

      {mostrarTablaAmortizacion && (
        <TablaAmortizacion 
          facturaId={factura.id}
          onClose={() => setMostrarTablaAmortizacion(false)}
        />
      )}
    </div>
  );
}

export default DetalleFactura;
