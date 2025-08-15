// src/ec/edu/monster/vista/CompraMultiple.js
import React, { useState } from 'react';
import { procesarCompraMultipleSimple } from '../controlador/CompraControlador';
import './CompraMultiple.css';

function CompraMultiple() {
  const [clienteData, setClienteData] = useState({
    nombre: '',
    cedula: '',
    direccion: '',
    correo: ''
  });
  
  const [vuelosSeleccionados, setVuelosSeleccionados] = useState([
    { vueloId: '', nombrePasajero: '', cedulaPasajero: '' }
  ]);
  
  const [metodoPago, setMetodoPago] = useState(1); // 1 = Efectivo, 2 = Crédito
  const [numeroCuotas, setNumeroCuotas] = useState(12);
  const [tasaInteres, setTasaInteres] = useState(15);
  
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const handleClienteChange = (e) => {
    setClienteData({
      ...clienteData,
      [e.target.name]: e.target.value
    });
  };

  const handleVueloChange = (index, field, value) => {
    const nuevosVuelos = [...vuelosSeleccionados];
    nuevosVuelos[index] = {
      ...nuevosVuelos[index],
      [field]: value
    };
    setVuelosSeleccionados(nuevosVuelos);
  };

  const agregarVuelo = () => {
    setVuelosSeleccionados([
      ...vuelosSeleccionados,
      { vueloId: '', nombrePasajero: '', cedulaPasajero: '' }
    ]);
  };

  const eliminarVuelo = (index) => {
    if (vuelosSeleccionados.length > 1) {
      const nuevosVuelos = vuelosSeleccionados.filter((_, i) => i !== index);
      setVuelosSeleccionados(nuevosVuelos);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!clienteData.nombre || !clienteData.cedula || !clienteData.direccion || !clienteData.correo) {
      setMensaje('Por favor completa todos los datos del cliente');
      return;
    }

    for (let i = 0; i < vuelosSeleccionados.length; i++) {
      const vuelo = vuelosSeleccionados[i];
      if (!vuelo.vueloId || !vuelo.nombrePasajero || !vuelo.cedulaPasajero) {
        setMensaje(`Por favor completa todos los datos del vuelo ${i + 1}`);
        return;
      }
    }

    setLoading(true);
    setMensaje('');

    try {
      const compraRequest = {
        clienteNombre: clienteData.nombre,
        clienteCedula: clienteData.cedula,
        direccion: clienteData.direccion,
        correo: clienteData.correo,
        vuelosSeleccionados: vuelosSeleccionados.map(vuelo => ({
          vueloId: parseInt(vuelo.vueloId),
          nombrePasajero: vuelo.nombrePasajero,
          cedulaPasajero: vuelo.cedulaPasajero
        })),
        metodoPago: metodoPago,
        numeroCuotas: metodoPago === 2 ? numeroCuotas : 1,
        tasaInteres: metodoPago === 2 ? tasaInteres : 0
      };

      const result = await procesarCompraMultipleSimple(compraRequest);
      
      if (result.success) {
        setMensaje('¡Compra múltiple procesada exitosamente! ✅');
        // Limpiar formulario
        setClienteData({ nombre: '', cedula: '', direccion: '', correo: '' });
        setVuelosSeleccionados([{ vueloId: '', nombrePasajero: '', cedulaPasajero: '' }]);
      } else {
        setMensaje(`No se pudo procesar la compra múltiple. ${result.error || ''} ❌`);
      }
    } catch (error) {
      console.error('Error en compra múltiple:', error);
      setMensaje('Error al procesar la compra múltiple. ❌');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="compra-multiple">
      <div className="compra-multiple-header">
        <h3>🎫✈️ Compra Múltiple de Vuelos</h3>
        <p>Reserva varios vuelos en una sola factura y especifica el pasajero para cada uno</p>
      </div>

      <form onSubmit={handleSubmit} className="compra-multiple-form">
        {/* Datos del Cliente */}
        <div className="section">
          <h4>👤 Datos del Cliente (Responsable de la Factura)</h4>
          <div className="form-row">
            <div className="input-group">
              <label>Nombre Completo *</label>
              <input
                type="text"
                name="nombre"
                value={clienteData.nombre}
                onChange={handleClienteChange}
                placeholder="Nombre del responsable"
                className="compra-input"
                required
              />
            </div>
            <div className="input-group">
              <label>🪪 Cédula *</label>
              <input
                type="text"
                name="cedula"
                value={clienteData.cedula}
                onChange={handleClienteChange}
                placeholder="Número de cédula"
                className="compra-input"
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="input-group">
              <label>🏠 Dirección *</label>
              <input
                type="text"
                name="direccion"
                value={clienteData.direccion}
                onChange={handleClienteChange}
                placeholder="Dirección completa"
                className="compra-input"
                required
              />
            </div>
            <div className="input-group">
              <label>📧 Correo Electrónico *</label>
              <input
                type="email"
                name="correo"
                value={clienteData.correo}
                onChange={handleClienteChange}
                placeholder="correo@ejemplo.com"
                className="compra-input"
                required
              />
            </div>
          </div>
        </div>

        {/* Método de Pago */}
        <div className="section">
          <h4>💳 Método de Pago</h4>
          <div className="form-row">
            <div className="input-group">
              <label>Selecciona el método de pago *</label>
              <select
                value={metodoPago}
                onChange={(e) => setMetodoPago(parseInt(e.target.value))}
                className="compra-input"
                required
              >
                <option value={1}>💵 Efectivo</option>
                <option value={2}>💳 Crédito</option>
              </select>
            </div>
          </div>

          {metodoPago === 2 && (
            <div className="credito-options">
              <h5>📊 Opciones de Crédito</h5>
              <div className="form-row">
                <div className="input-group">
                  <label>Número de Cuotas *</label>
                  <select
                    value={numeroCuotas}
                    onChange={(e) => setNumeroCuotas(parseInt(e.target.value))}
                    className="compra-input"
                    required
                  >
                    <option value={3}>3 meses</option>
                    <option value={6}>6 meses</option>
                    <option value={12}>12 meses</option>
                    <option value={18}>18 meses</option>
                    <option value={24}>24 meses</option>
                    <option value={36}>36 meses</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Tasa de Interés Anual (%) *</label>
                  <select
                    value={tasaInteres}
                    onChange={(e) => setTasaInteres(parseFloat(e.target.value))}
                    className="compra-input"
                    required
                  >
                    <option value={12}>12% - Tasa preferencial</option>
                    <option value={15}>15% - Tasa estándar</option>
                    <option value={18}>18% - Tasa comercial</option>
                    <option value={21}>21% - Tasa alta</option>
                  </select>
                </div>
              </div>
              <div className="credito-info">
                <div className="info-item">
                  <span>🔢 Cuotas:</span> <strong>{numeroCuotas}</strong>
                </div>
                <div className="info-item">
                  <span>📈 Tasa:</span> <strong>{tasaInteres}% anual</strong>
                </div>
                <div className="info-item">
                  <span>💰 Cuota estimada:</span> <strong>Se calculará al confirmar</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Vuelos Seleccionados */}
        <div className="section">
          <div className="section-header">
            <h4>✈️ Vuelos a Reservar</h4>
            <button type="button" onClick={agregarVuelo} className="add-flight-btn">
              ➕ Agregar Vuelo
            </button>
          </div>

          {vuelosSeleccionados.map((vuelo, index) => (
            <div key={index} className="vuelo-item">
              <div className="vuelo-header">
                <h5>Vuelo #{index + 1}</h5>
                {vuelosSeleccionados.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => eliminarVuelo(index)}
                    className="remove-flight-btn"
                  >
                    🗑️ Eliminar
                  </button>
                )}
              </div>
              
              <div className="form-row">
                <div className="input-group">
                  <label>🆔 ID del Vuelo *</label>
                  <input
                    type="number"
                    value={vuelo.vueloId}
                    onChange={(e) => handleVueloChange(index, 'vueloId', e.target.value)}
                    placeholder="ID del vuelo"
                    className="compra-input"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>👤 Nombre del Pasajero *</label>
                  <input
                    type="text"
                    value={vuelo.nombrePasajero}
                    onChange={(e) => handleVueloChange(index, 'nombrePasajero', e.target.value)}
                    placeholder="Nombre completo del pasajero"
                    className="compra-input"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>🪪 Cédula del Pasajero *</label>
                  <input
                    type="text"
                    value={vuelo.cedulaPasajero}
                    onChange={(e) => handleVueloChange(index, 'cedulaPasajero', e.target.value)}
                    placeholder="Cédula del pasajero"
                    className="compra-input"
                    required
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button 
          type="submit" 
          className={`submit-btn ${loading ? 'loading' : ''}`}
          disabled={loading}
        >
          {loading ? '⏳ Procesando...' : '🚀 Procesar Compra Múltiple'}
        </button>
      </form>

      {mensaje && (
        <div className={`message ${mensaje.includes('✅') ? 'success' : 'error'}`}>
          {mensaje}
        </div>
      )}

      <div className="compra-info">
        <div className="info-card">
          <h4>💡 Información Importante</h4>
          <ul>
            <li>✈️ Todos los vuelos se incluirán en una sola factura</li>
            <li>👥 Puedes especificar diferentes pasajeros para cada vuelo</li>
            <li>🧾 La factura se generará a nombre del cliente responsable</li>
            <li>📄 Cada pasajero necesitará su documento de identidad para viajar</li>
            <li>🎒 Llegada al aeropuerto 2 horas antes del vuelo</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default CompraMultiple;
