// src/ec/edu/monster/vista/TablaAmortizacion.js
import React, { useState, useEffect } from 'react';
import { obtenerTablaAmortizacion } from '../controlador/CompraControlador';
import './TablaAmortizacion.css';

function TablaAmortizacion({ facturaId, onClose }) {
  const [cuotas, setCuotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarTabla = async () => {
      try {
        setLoading(true);
        console.log('🔍 TablaAmortizacion - Cargando para facturaId:', facturaId);
        const cuotasData = await obtenerTablaAmortizacion(facturaId);
        console.log('📊 TablaAmortizacion - Cuotas recibidas:', cuotasData);
        if (cuotasData && cuotasData.length > 0) {
          setCuotas(cuotasData);
        } else {
          setError('No se encontró tabla de amortización para esta factura');
        }
      } catch (err) {
        console.error('Error cargando tabla de amortización:', err);
        setError('Error al cargar la tabla de amortización');
      } finally {
        setLoading(false);
      }
    };

    if (facturaId) {
      cargarTabla();
    }
  }, [facturaId]);

  if (loading) {
    return (
      <div className="tabla-amortizacion-overlay">
        <div className="tabla-amortizacion-modal">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando tabla de amortización...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tabla-amortizacion-overlay">
        <div className="tabla-amortizacion-modal">
          <div className="error-container">
            <h3>❌ Error</h3>
            <p>{error}</p>
            <button onClick={onClose} className="close-btn">Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  const calcularTotales = () => {
    const totalInteres = cuotas.reduce((sum, cuota) => sum + cuota.interes, 0);
    const totalCapital = cuotas.reduce((sum, cuota) => sum + cuota.capital, 0);
    const totalCuotas = cuotas.reduce((sum, cuota) => sum + cuota.cuotaMensual, 0);
    
    return { totalInteres, totalCapital, totalCuotas };
  };

  const totales = calcularTotales();

  return (
    <div className="tabla-amortizacion-overlay">
      <div className="tabla-amortizacion-modal">
        <div className="tabla-header">
          <div className="tabla-title">
            <h2>📊 Tabla de Amortización</h2>
            <button onClick={onClose} className="close-btn">✕</button>
          </div>
          <p className="tabla-subtitle">
            Factura #{facturaId} - Plan de Pagos
          </p>
        </div>

        <div className="tabla-content">
          {/* Resumen */}
          <div className="resumen-section">
            <h3>📋 Resumen del Crédito</h3>
            <div className="resumen-grid">
              <div className="resumen-item">
                <span>🔢 Total de Cuotas:</span>
                <strong>{cuotas.length}</strong>
              </div>
              <div className="resumen-item">
                <span>💰 Total a Pagar:</span>
                <strong>${totales.totalCuotas.toFixed(2)}</strong>
              </div>
              <div className="resumen-item">
                <span>🏦 Capital:</span>
                <strong>${totales.totalCapital.toFixed(2)}</strong>
              </div>
              <div className="resumen-item">
                <span>📈 Total Intereses:</span>
                <strong>${totales.totalInteres.toFixed(2)}</strong>
              </div>
            </div>
          </div>

          {/* Tabla de Cuotas */}
          <div className="tabla-section">
            <h3>📅 Cronograma de Pagos</h3>
            <div className="tabla-scroll">
              <table className="amortizacion-table">
                <thead>
                  <tr>
                    <th>Cuota</th>
                    <th>Fecha Vencimiento</th>
                    <th>Saldo Inicial</th>
                    <th>Interés</th>
                    <th>Capital</th>
                    <th>Cuota Mensual</th>
                    <th>Saldo Final</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {cuotas.map((cuota, index) => (
                    <tr key={index} className={cuota.pagada ? 'pagada' : ''}>
                      <td className="cuota-numero">{cuota.numeroCuota}</td>
                      <td>{cuota.fechaVencimiento}</td>
                      <td className="monto">${cuota.saldoInicial.toFixed(2)}</td>
                      <td className="interes">${cuota.interes.toFixed(2)}</td>
                      <td className="capital">${cuota.capital.toFixed(2)}</td>
                      <td className="cuota-total">${cuota.cuotaMensual.toFixed(2)}</td>
                      <td className="saldo-final">${cuota.saldoFinal.toFixed(2)}</td>
                      <td className="estado">
                        {cuota.pagada ? (
                          <span className="pagado">✅ Pagado</span>
                        ) : (
                          <span className="pendiente">⏳ Pendiente</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="totales-row">
                    <td colSpan="3"><strong>TOTALES</strong></td>
                    <td className="total-interes"><strong>${totales.totalInteres.toFixed(2)}</strong></td>
                    <td className="total-capital"><strong>${totales.totalCapital.toFixed(2)}</strong></td>
                    <td className="total-cuotas"><strong>${totales.totalCuotas.toFixed(2)}</strong></td>
                    <td></td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        <div className="tabla-footer">
          <button onClick={onClose} className="action-btn">
            Cerrar
          </button>
          <button 
            onClick={() => window.print()} 
            className="action-btn print-btn"
          >
            🖨️ Imprimir Tabla
          </button>
        </div>
      </div>
    </div>
  );
}

export default TablaAmortizacion;
