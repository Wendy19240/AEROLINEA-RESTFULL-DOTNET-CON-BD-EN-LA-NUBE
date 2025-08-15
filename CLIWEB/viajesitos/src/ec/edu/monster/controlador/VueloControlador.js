// src/ec/edu/monster/controlador/VueloControlador.js
import axios from 'axios';
import Vuelo from '../modelo/Vuelo';

const URL = 'http://localhost:5000/FlightService.svc';

export const buscarVuelos = async (origen, destino, fecha) => {
  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
      <soapenv:Header/>
      <soapenv:Body>
        <tem:GetFlights>
          <tem:ciudadOrigen>${origen}</tem:ciudadOrigen>
          <tem:ciudadDestino>${destino}</tem:ciudadDestino>
          <tem:fecha>${fecha}T00:00:00</tem:fecha>
        </tem:GetFlights>
      </soapenv:Body>
    </soapenv:Envelope>`;

  const res = await axios.post(URL, soapBody, {
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      SOAPAction: 'http://tempuri.org/IFlightService/GetFlights',
    }
  });

  // Mostrar la respuesta XML en consola para depuración
  console.log('Respuesta SOAP:', res.data);

  const parser = new DOMParser();
  const xml = parser.parseFromString(res.data, "text/xml");
  // Buscar el nodo correcto de vuelos considerando namespaces
  let vuelos = [];
  const vuelosResult = xml.getElementsByTagName("GetFlightsResult")[0];
  if (vuelosResult) {
    vuelos = [...vuelosResult.getElementsByTagName("a:Flight")];
    if (vuelos.length === 0) {
      // Intenta sin prefijo por si acaso
      vuelos = [...vuelosResult.getElementsByTagName("Flight")];
    }
  }
  const vuelosList = vuelos.map(nodo => {
    return new Vuelo(
      nodo.getElementsByTagName("a:Id")[0]?.textContent || nodo.getElementsByTagName("Id")[0]?.textContent,
      nodo.getElementsByTagName("a:CiudadOrigen")[0]?.textContent || nodo.getElementsByTagName("CiudadOrigen")[0]?.textContent,
      nodo.getElementsByTagName("a:CiudadDestino")[0]?.textContent || nodo.getElementsByTagName("CiudadDestino")[0]?.textContent,
      parseFloat(nodo.getElementsByTagName("a:Valor")[0]?.textContent || nodo.getElementsByTagName("Valor")[0]?.textContent),
      nodo.getElementsByTagName("a:HoraSalida")[0]?.textContent || nodo.getElementsByTagName("HoraSalida")[0]?.textContent
    );
  });

  return vuelosList;
};
