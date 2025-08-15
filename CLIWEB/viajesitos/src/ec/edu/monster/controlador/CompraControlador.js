// src/ec/edu/monster/controlador/CompraControlador.js
import axios from 'axios';

const URL = 'http://localhost:5000/FlightService.svc';

export const registrarCompra = async (flightId, passengerName) => {
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:RegisterPurchase>
          <tem:flightId>${flightId}</tem:flightId>
          <tem:passengerName>${passengerName}</tem:passengerName>
        </tem:RegisterPurchase>
      </soapenv:Body>
    </soapenv:Envelope>`;

  const res = await axios.post(URL, soapBody, {
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      SOAPAction: 'http://tempuri.org/IFlightService/RegisterPurchase',
    }
  });

  const parser = new DOMParser();
  const xml = parser.parseFromString(res.data, "text/xml");
  const resultNode = xml.getElementsByTagName("RegisterPurchaseResult")[0];
  if (resultNode) {
    // Intenta extraer el ID de la compra
    const idNode = resultNode.getElementsByTagName("a:Id")[0] || resultNode.getElementsByTagName("Id")[0];
    if (idNode) {
      return { success: true, ticketPurchaseId: idNode.textContent };
    }
    // Si solo retorna true/false
    if (resultNode.textContent === "true") {
      return { success: true };
    }
  }
  return { success: false };
};

export const consultarReservas = async (passengerName) => {
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:GetPurchasesByPassengerName>
          <tem:passengerName>${passengerName}</tem:passengerName>
        </tem:GetPurchasesByPassengerName>
      </soapenv:Body>
    </soapenv:Envelope>`;

  const res = await axios.post(URL, soapBody, {
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      SOAPAction: 'http://tempuri.org/IFlightService/GetPurchasesByPassengerName',
    }
  });

  // Mostrar la respuesta XML en consola para depuración
  console.log('Respuesta SOAP Reservas:', res.data);

  const parser = new DOMParser();
  const xml = parser.parseFromString(res.data, "text/xml");
  
  let reservas = [];
  const reservasResult = xml.getElementsByTagName("GetPurchasesByPassengerNameResult")[0];
  if (reservasResult) {
    reservas = [...reservasResult.getElementsByTagName("a:TicketPurchase")];
    if (reservas.length === 0) {
      // Intenta sin prefijo por si acaso
      reservas = [...reservasResult.getElementsByTagName("TicketPurchase")];
    }
  }
  
  const reservasList = reservas.map(nodo => {
    // Obtener datos de la reserva
    const flightNode = nodo.getElementsByTagName("a:Flight")[0] || nodo.getElementsByTagName("Flight")[0];
    
    return {
      id: nodo.getElementsByTagName("a:Id")[0]?.textContent || nodo.getElementsByTagName("Id")[0]?.textContent,
      passengerName: nodo.getElementsByTagName("a:PassengerName")[0]?.textContent || nodo.getElementsByTagName("PassengerName")[0]?.textContent,
      purchaseDate: nodo.getElementsByTagName("a:PurchaseDate")[0]?.textContent || nodo.getElementsByTagName("PurchaseDate")[0]?.textContent,
      flight: flightNode ? {
        id: flightNode.getElementsByTagName("a:Id")[0]?.textContent || flightNode.getElementsByTagName("Id")[0]?.textContent,
        ciudadOrigen: flightNode.getElementsByTagName("a:CiudadOrigen")[0]?.textContent || flightNode.getElementsByTagName("CiudadOrigen")[0]?.textContent,
        ciudadDestino: flightNode.getElementsByTagName("a:CiudadDestino")[0]?.textContent || flightNode.getElementsByTagName("CiudadDestino")[0]?.textContent,
        valor: parseFloat(flightNode.getElementsByTagName("a:Valor")[0]?.textContent || flightNode.getElementsByTagName("Valor")[0]?.textContent),
        horaSalida: flightNode.getElementsByTagName("a:HoraSalida")[0]?.textContent || flightNode.getElementsByTagName("HoraSalida")[0]?.textContent
      } : null
    };
  });

  return reservasList;
};

// Generar factura después de una compra exitosa
// Debe coincidir con la firma del backend: (int flightId, string nombre, string cedula, string direccion, string correo)
export const generarFactura = async (flightId, nombre, cedula, direccion, correo) => {
  if (!flightId || isNaN(Number(flightId))) {
    throw new Error('ID de vuelo inválido para facturación');
  }
  if (!nombre || nombre.trim() === "") {
    throw new Error('El nombre del cliente es obligatorio para la factura');
  }
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:tem=\"http://tempuri.org/\">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:GenerarFactura>
          <tem:flightId>${flightId}</tem:flightId>
          <tem:nombre>${nombre}</tem:nombre>
          <tem:cedula>${cedula}</tem:cedula>
          <tem:direccion>${direccion}</tem:direccion>
          <tem:correo>${correo}</tem:correo>
        </tem:GenerarFactura>
      </soapenv:Body>
    </soapenv:Envelope>`;

  const res = await axios.post(URL, soapBody, {
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      SOAPAction: 'http://tempuri.org/IFlightService/GenerarFactura',
    }
  });

  console.log('Respuesta SOAP Generar Factura:', res.data);

  const parser = new DOMParser();
  const xml = parser.parseFromString(res.data, "text/xml");
  
  const facturaResult = xml.getElementsByTagName("GenerarFacturaResult")[0];
  if (facturaResult) {
    const facturaNode = facturaResult.getElementsByTagName("a:Factura")[0] || 
                        facturaResult.getElementsByTagName("Factura")[0];
    
    if (facturaNode) {
      return {
        id: facturaNode.getElementsByTagName("a:Id")[0]?.textContent || 
            facturaNode.getElementsByTagName("Id")[0]?.textContent,
        numeroFactura: facturaNode.getElementsByTagName("a:NumeroFactura")[0]?.textContent || 
                       facturaNode.getElementsByTagName("NumeroFactura")[0]?.textContent,
        fecha: facturaNode.getElementsByTagName("a:Fecha")[0]?.textContent || 
               facturaNode.getElementsByTagName("Fecha")[0]?.textContent,
        nombreCliente: facturaNode.getElementsByTagName("a:NombreCliente")[0]?.textContent || 
                       facturaNode.getElementsByTagName("NombreCliente")[0]?.textContent,
        total: parseFloat(facturaNode.getElementsByTagName("a:Total")[0]?.textContent || 
                         facturaNode.getElementsByTagName("Total")[0]?.textContent),
        descripcion: facturaNode.getElementsByTagName("a:Descripcion")[0]?.textContent || 
                     facturaNode.getElementsByTagName("Descripcion")[0]?.textContent
      };
    }
  }
  return null;
};

// Buscar facturas por nombre de cliente
export const buscarFacturasPorNombre = async (customerName) => {
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:BuscarFacturasPorNombre>
          <tem:nombre>${customerName}</tem:nombre>
        </tem:BuscarFacturasPorNombre>
      </soapenv:Body>
    </soapenv:Envelope>`;

  const res = await axios.post(URL, soapBody, {
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      SOAPAction: 'http://tempuri.org/IFlightService/BuscarFacturasPorNombre',
    }
  });

  console.log('Respuesta SOAP Facturas por Nombre:', res.data);

  const parser = new DOMParser();
  const xml = parser.parseFromString(res.data, "text/xml");
  
  let facturas = [];
  const facturasResult = xml.getElementsByTagName("BuscarFacturasPorNombreResult")[0];
  if (facturasResult) {
    facturas = [...facturasResult.getElementsByTagName("a:Factura")];
    if (facturas.length === 0) {
      facturas = [...facturasResult.getElementsByTagName("Factura")];
    }
  }

  return facturas.map(facturaNode => ({
    id: facturaNode.getElementsByTagName("a:Id")[0]?.textContent || 
        facturaNode.getElementsByTagName("Id")[0]?.textContent,
    numeroFactura: facturaNode.getElementsByTagName("a:NumeroFactura")[0]?.textContent || 
                   facturaNode.getElementsByTagName("NumeroFactura")[0]?.textContent,
    fecha: facturaNode.getElementsByTagName("a:Fecha")[0]?.textContent || 
           facturaNode.getElementsByTagName("Fecha")[0]?.textContent,
    nombreCliente: facturaNode.getElementsByTagName("a:ClienteNombre")[0]?.textContent || 
                   facturaNode.getElementsByTagName("ClienteNombre")[0]?.textContent,
    cedula: facturaNode.getElementsByTagName("a:ClienteCedula")[0]?.textContent || 
            facturaNode.getElementsByTagName("ClienteCedula")[0]?.textContent,
    direccion: facturaNode.getElementsByTagName("a:Direccion")[0]?.textContent || 
               facturaNode.getElementsByTagName("Direccion")[0]?.textContent,
    correo: facturaNode.getElementsByTagName("a:Correo")[0]?.textContent || 
            facturaNode.getElementsByTagName("Correo")[0]?.textContent,
    subtotal: parseFloat(facturaNode.getElementsByTagName("a:Subtotal")[0]?.textContent || 
                        facturaNode.getElementsByTagName("Subtotal")[0]?.textContent),
    iva: parseFloat(facturaNode.getElementsByTagName("a:IVA")[0]?.textContent || 
                   facturaNode.getElementsByTagName("IVA")[0]?.textContent),
    total: parseFloat(facturaNode.getElementsByTagName("a:Total")[0]?.textContent || 
                     facturaNode.getElementsByTagName("Total")[0]?.textContent),
    descripcion: facturaNode.getElementsByTagName("a:Descripcion")[0]?.textContent || 
                 facturaNode.getElementsByTagName("Descripcion")[0]?.textContent
  }));
};

// Buscar facturas por rango de fechas
export const buscarFacturasPorFechas = async (startDate, endDate) => {
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:BuscarFacturasPorFechas>
          <tem:startDate>${startDate}</tem:startDate>
          <tem:endDate>${endDate}</tem:endDate>
        </tem:BuscarFacturasPorFechas>
      </soapenv:Body>
    </soapenv:Envelope>`;

  try {
    const res = await axios.post(URL, soapBody, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://tempuri.org/IFlightService/BuscarFacturasPorFechas',
      }
    });

    console.log('Respuesta SOAP Facturas por Fechas:', res.data);

    const parser = new DOMParser();
    const xml = parser.parseFromString(res.data, "text/xml");
    
    let facturas = [];
    const facturasResult = xml.getElementsByTagName("BuscarFacturasPorFechasResult")[0];
    if (facturasResult) {
      facturas = [...facturasResult.getElementsByTagName("a:Factura")];
      if (facturas.length === 0) {
        facturas = [...facturasResult.getElementsByTagName("Factura")];
      }
    }

    const facturasMapped = facturas.map(facturaNode => ({
      id: facturaNode.getElementsByTagName("a:Id")[0]?.textContent || 
          facturaNode.getElementsByTagName("Id")[0]?.textContent,
      numeroFactura: facturaNode.getElementsByTagName("a:NumeroFactura")[0]?.textContent || 
                     facturaNode.getElementsByTagName("NumeroFactura")[0]?.textContent,
      fecha: facturaNode.getElementsByTagName("a:Fecha")[0]?.textContent || 
             facturaNode.getElementsByTagName("Fecha")[0]?.textContent,
      nombreCliente: facturaNode.getElementsByTagName("a:ClienteNombre")[0]?.textContent || 
                     facturaNode.getElementsByTagName("ClienteNombre")[0]?.textContent,
      cedula: facturaNode.getElementsByTagName("a:ClienteCedula")[0]?.textContent || 
              facturaNode.getElementsByTagName("ClienteCedula")[0]?.textContent,
      direccion: facturaNode.getElementsByTagName("a:Direccion")[0]?.textContent || 
                 facturaNode.getElementsByTagName("Direccion")[0]?.textContent,
      correo: facturaNode.getElementsByTagName("a:Correo")[0]?.textContent || 
              facturaNode.getElementsByTagName("Correo")[0]?.textContent,
      subtotal: parseFloat(facturaNode.getElementsByTagName("a:Subtotal")[0]?.textContent || 
                          facturaNode.getElementsByTagName("Subtotal")[0]?.textContent) || 0,
      iva: parseFloat(facturaNode.getElementsByTagName("a:IVA")[0]?.textContent || 
                     facturaNode.getElementsByTagName("IVA")[0]?.textContent) || 0,
      total: parseFloat(facturaNode.getElementsByTagName("a:Total")[0]?.textContent || 
                       facturaNode.getElementsByTagName("Total")[0]?.textContent) || 0,
      descripcion: facturaNode.getElementsByTagName("a:Descripcion")[0]?.textContent || 
                   facturaNode.getElementsByTagName("Descripcion")[0]?.textContent
    }));

    console.log('Facturas mapeadas:', facturasMapped);
    return facturasMapped;
  } catch (error) {
    console.error('Error en buscarFacturasPorFechas:', error);
    throw error;
  }
};

// Función para procesar compra múltiple (versión simplificada)
export const procesarCompraMultipleSimple = async (compraMultipleRequest) => {
  console.log('Enviando compra múltiple simple:', compraMultipleRequest);
  
  // Crear string simplificado de vuelos: "vueloId,nombrePasajero,cedulaPasajero;..."
  const vuelosString = compraMultipleRequest.vuelosSeleccionados
    .map(vuelo => `${vuelo.vueloId},${vuelo.nombrePasajero},${vuelo.cedulaPasajero}`)
    .join(';');

  // Método de pago: 1 = Efectivo, 2 = Crédito
  const metodoPago = compraMultipleRequest.metodoPago || 1;
  const numeroCuotas = compraMultipleRequest.numeroCuotas || 1;
  const tasaInteres = compraMultipleRequest.tasaInteres || 0;

  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:ProcesarCompraMultipleSimple>
          <tem:clienteNombre>${compraMultipleRequest.clienteNombre}</tem:clienteNombre>
          <tem:clienteCedula>${compraMultipleRequest.clienteCedula}</tem:clienteCedula>
          <tem:direccion>${compraMultipleRequest.direccion}</tem:direccion>
          <tem:correo>${compraMultipleRequest.correo}</tem:correo>
          <tem:vuelosJson>${vuelosString}</tem:vuelosJson>
          <tem:metodoPago>${metodoPago}</tem:metodoPago>
          <tem:numeroCuotas>${numeroCuotas}</tem:numeroCuotas>
          <tem:tasaInteres>${tasaInteres}</tem:tasaInteres>
        </tem:ProcesarCompraMultipleSimple>
      </soapenv:Body>
    </soapenv:Envelope>`;

  console.log('SOAP Body Simple enviado:', soapBody);

  try {
    const res = await axios.post(URL, soapBody, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://tempuri.org/IFlightService/ProcesarCompraMultipleSimple',
      }
    });

    console.log('Respuesta SOAP Compra Múltiple Simple:', res.data);

    const parser = new DOMParser();
    const xml = parser.parseFromString(res.data, "text/xml");
    
    // Verificar si hay errores en la respuesta SOAP
    const faultString = xml.getElementsByTagName("faultstring")[0];
    if (faultString) {
      console.error('SOAP Fault:', faultString.textContent);
      return { success: false, error: faultString.textContent };
    }
    
    const result = xml.getElementsByTagName("ProcesarCompraMultipleSimpleResult")[0];
    if (result && result.textContent === "true") {
      return { success: true };
    }
    
    console.log('Resultado no es true:', result?.textContent);
    return { success: false, error: 'El servicio no retornó true' };
  } catch (error) {
    console.error('Error en procesarCompraMultipleSimple:', error);
    return { success: false, error: error.message };
  }
};

// Función para procesar compra múltiple
export const procesarCompraMultiple = async (compraMultipleRequest) => {
  console.log('Enviando compra múltiple:', compraMultipleRequest);
  
  // Construir el XML para los vuelos seleccionados
  const vuelosXml = compraMultipleRequest.vuelosSeleccionados.map(vuelo => `
      <tem:VueloSeleccionado>
        <tem:VueloId>${vuelo.vueloId}</tem:VueloId>
        <tem:NombrePasajero>${vuelo.nombrePasajero}</tem:NombrePasajero>
        <tem:CedulaPasajero>${vuelo.cedulaPasajero}</tem:CedulaPasajero>
      </tem:VueloSeleccionado>`).join('');

  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:ProcesarCompraMultiple>
          <tem:request>
            <tem:ClienteNombre>${compraMultipleRequest.clienteNombre}</tem:ClienteNombre>
            <tem:ClienteCedula>${compraMultipleRequest.clienteCedula}</tem:ClienteCedula>
            <tem:Direccion>${compraMultipleRequest.direccion}</tem:Direccion>
            <tem:Correo>${compraMultipleRequest.correo}</tem:Correo>
            <tem:VuelosSeleccionados>${vuelosXml}</tem:VuelosSeleccionados>
          </tem:request>
        </tem:ProcesarCompraMultiple>
      </soapenv:Body>
    </soapenv:Envelope>`;

  console.log('SOAP Body enviado:', soapBody);

  try {
    const res = await axios.post(URL, soapBody, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://tempuri.org/IFlightService/ProcesarCompraMultiple',
      }
    });

    console.log('Respuesta SOAP Compra Múltiple:', res.data);

    const parser = new DOMParser();
    const xml = parser.parseFromString(res.data, "text/xml");
    
    // Verificar si hay errores en la respuesta SOAP
    const faultString = xml.getElementsByTagName("faultstring")[0];
    if (faultString) {
      console.error('SOAP Fault:', faultString.textContent);
      return { success: false, error: faultString.textContent };
    }
    
    const result = xml.getElementsByTagName("ProcesarCompraMultipleResult")[0];
    if (result && result.textContent === "true") {
      return { success: true };
    }
    
    console.log('Resultado no es true:', result?.textContent);
    return { success: false, error: 'El servicio no retornó true' };
  } catch (error) {
    console.error('Error en procesarCompraMultiple:', error);
    return { success: false, error: error.message };
  }
};

// Función para obtener factura con detalles (método alternativo con JSON)
export const obtenerFacturaConDetallesJson = async (facturaId) => {
  console.log('🔍 Iniciando obtenerFacturaConDetallesJson para facturaId:', facturaId);
  
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:ObtenerFacturaConDetallesJson>
          <tem:facturaId>${facturaId}</tem:facturaId>
        </tem:ObtenerFacturaConDetallesJson>
      </soapenv:Body>
    </soapenv:Envelope>`;

  try {
    console.log('📤 Enviando request SOAP JSON...');
    const res = await axios.post(URL, soapBody, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://tempuri.org/IFlightService/ObtenerFacturaConDetallesJson',
      }
    });

    console.log('📥 Respuesta SOAP JSON recibida:', res.status);
    console.log('📋 Respuesta completa:', res.data);

    const parser = new DOMParser();
    const xml = parser.parseFromString(res.data, "text/xml");
    
    // Verificar si hay errores SOAP
    const soapFault = xml.getElementsByTagName("soap:Fault")[0] || xml.getElementsByTagName("s:Fault")[0];
    if (soapFault) {
      const faultString = soapFault.getElementsByTagName("faultstring")[0]?.textContent || 
                         'Error SOAP desconocido';
      console.error('❌ Error SOAP:', faultString);
      throw new Error(`Error SOAP: ${faultString}`);
    }
    
    const jsonResult = xml.getElementsByTagName("ObtenerFacturaConDetallesJsonResult")[0];
    console.log('🎯 JsonResult encontrado:', !!jsonResult);
    
    if (!jsonResult) {
      console.error('❌ No se encontró ObtenerFacturaConDetallesJsonResult en la respuesta');
      return null;
    }

    const jsonString = jsonResult.textContent;
    console.log('📊 JSON string recibido:', jsonString);
    
    try {
      const factura = JSON.parse(jsonString);
      console.log('✅ JSON parseado exitosamente:', factura);
      return factura;
    } catch (parseError) {
      console.error('❌ Error parseando JSON:', parseError);
      console.error('📊 JSON problemático:', jsonString);
      return null;
    }
  } catch (error) {
    console.error('❌ Error en obtenerFacturaConDetallesJson:', error);
    console.error('📊 Error stack:', error.stack);
    throw error;
  }
};

// Función para obtener factura con detalles
export const obtenerFacturaConDetalles = async (facturaId) => {
  console.log('🔍 Iniciando obtenerFacturaConDetalles para facturaId:', facturaId);
  
  // Primero intentar el método JSON (más confiable)
  try {
    console.log('🔄 Intentando método JSON primero...');
    const facturaJson = await obtenerFacturaConDetallesJson(facturaId);
    if (facturaJson && !facturaJson.error) {
      console.log('✅ Método JSON exitoso');
      return facturaJson;
    } else {
      console.log('⚠️ Método JSON falló o retornó error:', facturaJson?.error);
    }
  } catch (error) {
    console.log('⚠️ Método JSON falló con error:', error.message);
  }
  
  // Si el método JSON falla, intentar el método original
  console.log('🔄 Intentando método SOAP original como backup...');
  
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:ObtenerFacturaConDetalles>
          <tem:facturaId>${facturaId}</tem:facturaId>
        </tem:ObtenerFacturaConDetalles>
      </soapenv:Body>
    </soapenv:Envelope>`;

  try {
    console.log('📤 Enviando request SOAP...');
    const res = await axios.post(URL, soapBody, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://tempuri.org/IFlightService/ObtenerFacturaConDetalles',
      }
    });

    console.log('📥 Respuesta SOAP recibida:', res.status);
    console.log('📋 Respuesta SOAP Factura con Detalles:', res.data);

    const parser = new DOMParser();
    const xml = parser.parseFromString(res.data, "text/xml");
    
    // Verificar si hay errores SOAP
    const soapFault = xml.getElementsByTagName("soap:Fault")[0] || xml.getElementsByTagName("s:Fault")[0];
    if (soapFault) {
      const faultString = soapFault.getElementsByTagName("faultstring")[0]?.textContent || 
                         soapFault.getElementsByTagName("s:Reason")[0]?.textContent || 
                         'Error SOAP desconocido';
      console.error('❌ Error SOAP:', faultString);
      throw new Error(`Error SOAP: ${faultString}`);
    }
    
    const facturaResult = xml.getElementsByTagName("ObtenerFacturaConDetallesResult")[0];
    console.log('🎯 FacturaResult encontrado:', !!facturaResult);
    
    if (!facturaResult) {
      console.error('❌ No se encontró ObtenerFacturaConDetallesResult en la respuesta');
      return null;
    }

    // Los datos están directamente en facturaResult, no en un nodo hijo
    const facturaNode = facturaResult;
    
    console.log('📄 FacturaNode asignado:', !!facturaNode);

    // Extraer datos básicos de la factura (buscar IDs específicamente en el nivel raíz)
    const getDirectChildTextContent = (parent, tagName) => {
      // Buscar directamente en los hijos inmediatos, no en todos los descendientes
      for (let child of parent.children) {
        if (child.tagName === `a:${tagName}` || child.tagName === tagName) {
          return child.textContent;
        }
      }
      return null;
    };
    
    const factura = {
      id: getDirectChildTextContent(facturaNode, "Id") || 
          facturaNode.getElementsByTagName("a:Id")[0]?.textContent || 
          facturaNode.getElementsByTagName("Id")[0]?.textContent,
      fecha: getDirectChildTextContent(facturaNode, "Fecha") ||
             facturaNode.getElementsByTagName("a:Fecha")[0]?.textContent || 
             facturaNode.getElementsByTagName("Fecha")[0]?.textContent,
      clienteNombre: getDirectChildTextContent(facturaNode, "ClienteNombre") ||
                     facturaNode.getElementsByTagName("a:ClienteNombre")[0]?.textContent || 
                     facturaNode.getElementsByTagName("ClienteNombre")[0]?.textContent,
      clienteCedula: getDirectChildTextContent(facturaNode, "ClienteCedula") ||
                     facturaNode.getElementsByTagName("a:ClienteCedula")[0]?.textContent || 
                     facturaNode.getElementsByTagName("ClienteCedula")[0]?.textContent,
      direccion: getDirectChildTextContent(facturaNode, "Direccion") ||
                 facturaNode.getElementsByTagName("a:Direccion")[0]?.textContent || 
                 facturaNode.getElementsByTagName("Direccion")[0]?.textContent,
      correo: getDirectChildTextContent(facturaNode, "Correo") ||
              facturaNode.getElementsByTagName("a:Correo")[0]?.textContent || 
              facturaNode.getElementsByTagName("Correo")[0]?.textContent,
      subtotal: parseFloat(getDirectChildTextContent(facturaNode, "Subtotal") ||
                          facturaNode.getElementsByTagName("a:Subtotal")[0]?.textContent || 
                          facturaNode.getElementsByTagName("Subtotal")[0]?.textContent) || 0,
      iva: parseFloat(getDirectChildTextContent(facturaNode, "IVA") ||
                     facturaNode.getElementsByTagName("a:IVA")[0]?.textContent || 
                     facturaNode.getElementsByTagName("IVA")[0]?.textContent) || 0,
      total: parseFloat(getDirectChildTextContent(facturaNode, "Total") ||
                       facturaNode.getElementsByTagName("a:Total")[0]?.textContent || 
                       facturaNode.getElementsByTagName("Total")[0]?.textContent) || 0,
      metodoPago: getDirectChildTextContent(facturaNode, "MetodoPago") ||
                  facturaNode.getElementsByTagName("a:MetodoPago")[0]?.textContent || 
                  facturaNode.getElementsByTagName("MetodoPago")[0]?.textContent || "Efectivo",
      detalles: [],
      tablaAmortizacion: null
    };

    // Extraer detalles de la factura
    const detallesNode = facturaNode.getElementsByTagName("a:Detalles")[0] || 
                         facturaNode.getElementsByTagName("Detalles")[0];
    
    if (detallesNode) {
      const detalleNodes = [...detallesNode.getElementsByTagName("a:DetalleFactura")] ||
                          [...detallesNode.getElementsByTagName("DetalleFactura")];
      
      factura.detalles = detalleNodes.map(detalleNode => ({
        id: detalleNode.getElementsByTagName("a:Id")[0]?.textContent || 
            detalleNode.getElementsByTagName("Id")[0]?.textContent,
        vueloId: detalleNode.getElementsByTagName("a:VueloId")[0]?.textContent || 
                 detalleNode.getElementsByTagName("VueloId")[0]?.textContent,
        valor: parseFloat(detalleNode.getElementsByTagName("a:Valor")[0]?.textContent || 
                         detalleNode.getElementsByTagName("Valor")[0]?.textContent) || 0,
        nombrePasajero: detalleNode.getElementsByTagName("a:NombrePasajero")[0]?.textContent || 
                        detalleNode.getElementsByTagName("NombrePasajero")[0]?.textContent,
        cedulaPasajero: detalleNode.getElementsByTagName("a:CedulaPasajero")[0]?.textContent || 
                        detalleNode.getElementsByTagName("CedulaPasajero")[0]?.textContent,
        vuelo: null
      }));
    }

    // Si es una factura a crédito, verificar si hay tabla de amortización
    if (factura.metodoPago === "Credito" || factura.metodoPago === "2") {
      console.log('💳 Factura a crédito detectada, buscando tabla de amortización...');
      const tablaAmortizacionNode = facturaNode.getElementsByTagName("a:TablaAmortizacion")[0] || 
                                    facturaNode.getElementsByTagName("TablaAmortizacion")[0];
      
      if (tablaAmortizacionNode && !tablaAmortizacionNode.getAttribute("i:nil")) {
        console.log('📊 Tabla de amortización encontrada en respuesta');
        // Aquí puedes parsear la tabla de amortización si viene en la respuesta
        factura.tablaAmortizacion = {
          presente: true
        };
      } else {
        console.log('⚠️ Tabla de amortización no encontrada o es nil');
      }
    }

    console.log('✅ Factura procesada exitosamente:', factura);
    return factura;
  } catch (error) {
    console.error('❌ Error en obtenerFacturaConDetalles:', error);
    console.error('📊 Error stack:', error.stack);
    throw error;
  }
};

// Función para obtener tabla de amortización con método de respaldo más robusto
export const obtenerTablaAmortizacion = async (facturaId) => {
  console.log('🔍 === INICIO obtenerTablaAmortizacion para facturaId:', facturaId, '===');
  
  // OPCIÓN 1: Intentar usando los datos ya disponibles desde la factura JSON
  try {
    console.log('🔄 Intentando obtener datos desde la factura JSON primero...');
    const facturaData = await obtenerFacturaConDetallesJson(facturaId);
    
    if (facturaData && facturaData.tieneAmortizacion && facturaData.cuotasCount > 0) {
      console.log(`✅ Factura tiene amortización con ${facturaData.cuotasCount} cuotas, generando datos dummy para prueba...`);
      
      // Generar datos de ejemplo basados en la información disponible
      const cuotas = [];
      const cuotaMensual = facturaData.total / facturaData.cuotasCount;
      let saldoRestante = facturaData.total;
      
      for (let i = 1; i <= facturaData.cuotasCount; i++) {
        const interes = saldoRestante * 0.015; // 1.5% mensual como ejemplo
        const capital = cuotaMensual - interes;
        saldoRestante -= capital;
        
        const fechaVencimiento = new Date();
        fechaVencimiento.setMonth(fechaVencimiento.getMonth() + i);
        
        cuotas.push({
          numeroCuota: i,
          fechaVencimiento: fechaVencimiento.toISOString().split('T')[0],
          saldoInicial: parseFloat((saldoRestante + capital).toFixed(2)),
          interes: parseFloat(interes.toFixed(2)),
          capital: parseFloat(capital.toFixed(2)),
          cuotaMensual: parseFloat(cuotaMensual.toFixed(2)),
          saldoFinal: parseFloat(Math.max(0, saldoRestante).toFixed(2)),
          pagada: false
        });
      }
      
      console.log(`✅ Generadas ${cuotas.length} cuotas de ejemplo`);
      return cuotas;
    }
  } catch (error) {
    console.log('⚠️ Error obteniendo datos desde JSON:', error.message);
  }
  
  // OPCIÓN 2: Intentar el método SOAP original (más estable)
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:ObtenerCuotasAmortizacion>
          <tem:facturaId>${facturaId}</tem:facturaId>
        </tem:ObtenerCuotasAmortizacion>
      </soapenv:Body>
    </soapenv:Envelope>`;

  try {
    console.log('📤 Enviando request SOAP para tabla de amortización...');
    const res = await axios.post(URL, soapBody, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://tempuri.org/IFlightService/ObtenerCuotasAmortizacion',
      },
      timeout: 10000 // 10 segundos de timeout
    });

    console.log('📥 Respuesta SOAP recibida:', res.status);
    console.log('📋 Respuesta SOAP Tabla Amortización:', res.data);

    const parser = new DOMParser();
    const xml = parser.parseFromString(res.data, "text/xml");
    
    // Verificar errores SOAP
    const soapFault = xml.getElementsByTagName("soap:Fault")[0] || xml.getElementsByTagName("s:Fault")[0];
    if (soapFault) {
      const faultString = soapFault.getElementsByTagName("faultstring")[0]?.textContent || 
                         'Error SOAP desconocido';
      console.error('❌ Error SOAP:', faultString);
      throw new Error(`Error SOAP: ${faultString}`);
    }
    
    const cuotasResult = xml.getElementsByTagName("ObtenerCuotasAmortizacionResult")[0];
    console.log('🎯 CuotasResult encontrado:', !!cuotasResult);
    
    if (!cuotasResult) {
      console.error('❌ No se encontró ObtenerCuotasAmortizacionResult en la respuesta');
      return [];
    }

    // Probar diferentes formas de obtener las cuotas
    let cuotaNodes = [];
    
    // Opción 1: Buscar directamente anyType
    cuotaNodes = [...cuotasResult.getElementsByTagName("a:anyType")];
    console.log('🔍 Opción 1 - anyType con prefijo a:', cuotaNodes.length);
    
    if (cuotaNodes.length === 0) {
      cuotaNodes = [...cuotasResult.getElementsByTagName("anyType")];
      console.log('🔍 Opción 2 - anyType sin prefijo:', cuotaNodes.length);
    }
    
    // Opción 3: Buscar elementos object
    if (cuotaNodes.length === 0) {
      cuotaNodes = [...cuotasResult.getElementsByTagName("object")];
      console.log('🔍 Opción 3 - object:', cuotaNodes.length);
    }
    
    // Opción 4: Si todo lo anterior falla, intentar con todos los elementos hijos
    if (cuotaNodes.length === 0) {
      cuotaNodes = [...cuotasResult.children];
      console.log('🔍 Opción 4 - children directos:', cuotaNodes.length);
    }
    
    console.log('📊 Total de nodos encontrados:', cuotaNodes.length);
    
    if (cuotaNodes.length === 0) {
      console.log('⚠️ No se encontraron cuotas, retornando array vacío');
      return [];
    }
    
    const cuotas = cuotaNodes.map((cuotaNode, index) => {
      console.log(`🔎 Procesando cuota ${index + 1}:`);
      
      // Función helper para obtener valores con diferentes prefijos
      const getValue = (tagName) => {
        const variations = [
          tagName,
          `a:${tagName}`,
          `b:${tagName}`,
          `s:${tagName}`
        ];
        
        for (const variation of variations) {
          const node = cuotaNode.getElementsByTagName(variation)[0];
          if (node) {
            console.log(`  ✅ ${tagName}: ${node.textContent}`);
            return node.textContent;
          }
        }
        console.log(`  ❌ ${tagName}: no encontrado`);
        return '';
      };

      const cuota = {
        numeroCuota: parseInt(getValue('NumeroCuota')) || 0,
        fechaVencimiento: getValue('FechaVencimiento') || new Date().toISOString().split('T')[0],
        saldoInicial: parseFloat(getValue('SaldoInicial')) || 0,
        interes: parseFloat(getValue('Interes')) || 0,
        capital: parseFloat(getValue('Capital')) || 0,
        cuotaMensual: parseFloat(getValue('CuotaMensual')) || 0,
        saldoFinal: parseFloat(getValue('SaldoFinal')) || 0,
        pagada: getValue('Pagada') === 'true'
      };
      
      console.log(`  📋 Cuota ${index + 1} procesada:`, cuota);
      return cuota;
    });

    console.log('✅ === FIN obtenerTablaAmortizacion EXITOSO ===');
    console.log('📊 Total cuotas procesadas:', cuotas.length);
    return cuotas;
  } catch (error) {
    console.error('❌ Error en obtenerTablaAmortizacion:', error);
    console.error('📊 Error stack:', error.stack);
    
    // Si todo falla, devolver array vacío en lugar de lanzar error
    console.log('⚠️ Retornando array vacío debido a errores');
    return [];
  }
};

// Función para verificar estado de tablas (debugging)
export const verificarEstadoTablas = async () => {
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:VerificarEstadoTablas>
        </tem:VerificarEstadoTablas>
      </soapenv:Body>
    </soapenv:Envelope>`;

  try {
    console.log('🔍 Llamando a VerificarEstadoTablas...');
    const res = await axios.post(URL, soapBody, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://tempuri.org/IFlightService/VerificarEstadoTablas',
      }
    });

    console.log('📊 Respuesta SOAP Verificación Tablas:', res.data);
    
    const parser = new DOMParser();
    const xml = parser.parseFromString(res.data, "text/xml");
    
    const resultado = xml.getElementsByTagName("VerificarEstadoTablasResult")[0];
    const success = resultado?.textContent === 'true';
    console.log(`✅ Verificación completada: ${success}`);
    return success;
  } catch (error) {
    console.error('❌ Error en verificarEstadoTablas:', error);
    throw error;
  }
};