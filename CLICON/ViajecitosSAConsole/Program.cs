using System;
using System.Linq;
using System.Collections.Generic;
using System.Net.Http;
using ViajecitosSAConsole.Services;
using System.ServiceModel;

namespace ViajecitosSAConsole
{
    class Program
    {
        private static readonly string ServiceUrl = "http://localhost:5000/FlightService.svc";

        static void Main(string[] args)
        {
            while (true)
            {
                Console.WriteLine("\n" + new string('=', 60));
                Console.WriteLine("           🛫 VIAJECITOS SA - CLIENTE CONSOLA 🛫");
                Console.WriteLine(new string('=', 60));
                Console.WriteLine("1. Buscar vuelos");
                Console.WriteLine("2. Registrar compra individual");
                Console.WriteLine("3. 🆕 Compra múltiple de vuelos");
                Console.WriteLine("4. 🆕 Ver tabla de amortización");
                Console.WriteLine("5. Ver reservas");
                Console.WriteLine("6. Ver facturas por nombre");
                Console.WriteLine("7. Ver facturas por fecha");
                Console.WriteLine("8. Salir");
                Console.WriteLine(new string('=', 60));
                Console.Write("Seleccione una opción (1-8): ");
                string opcion = Console.ReadLine()?.Trim();

                try
                {
                    switch (opcion)
                    {
                        case "1": BuscarVuelos(); break;
                        case "2": RegistrarCompra(); break;
                        case "3": CompraMultiple(); break;
                        case "4": VerTablaAmortizacion(); break;
                        case "5": VerReservas(); break;
                        case "6": VerFacturasPorNombre(); break;
                        case "7": VerFacturasPorFecha(); break;
                        case "8":
                            Console.WriteLine("\n🎉 ¡Gracias por usar Viajecitos SA! 🎉");
                            return;
                        default: 
                            Console.WriteLine("❌ Opción inválida. Por favor seleccione 1-8."); 
                            break;
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Error: {ex.Message}");
                }
            }
        }

        private static FlightServiceClient CrearCliente()
        {
            var binding = new BasicHttpBinding();
            var endpoint = new EndpointAddress(ServiceUrl);
            return new FlightServiceClient(binding, endpoint);
        }

        static void BuscarVuelos()
        {
            using var client = CrearCliente();

            Console.Write("Origen (3 letras): ");
            string origen = Console.ReadLine()?.ToUpper().Trim();
            Console.Write("Destino (3 letras): ");
            string destino = Console.ReadLine()?.ToUpper().Trim();
            Console.Write("Fecha (YYYY-MM-DD): ");
            if (!DateTime.TryParse(Console.ReadLine(), out var fecha))
            {
                Console.WriteLine("Fecha inválida.");
                return;
            }

            var vuelos = client.GetFlights(origen, destino, fecha);
            if (vuelos.Length == 0)
            {
                Console.WriteLine("No hay vuelos disponibles.");
                return;
            }

            Console.WriteLine($"\nVuelos encontrados (ordenados por precio descendente):");

            foreach (var vuelo in vuelos.OrderByDescending(v => v.Valor))
            {
                Console.WriteLine("----------------------------------");
                Console.WriteLine($"ID: {vuelo.Id}");
                Console.WriteLine($"Origen: {vuelo.CiudadOrigen}");
                Console.WriteLine($"Destino: {vuelo.CiudadDestino}");
                Console.WriteLine($"Hora salida: {vuelo.HoraSalida:g}");
                Console.WriteLine($"Precio: {vuelo.Valor:C}");
            }
        }


        static void RegistrarCompra()
        {
            using var client = CrearCliente();

            Console.Write("ID del vuelo: ");
            if (!int.TryParse(Console.ReadLine(), out int id))
            {
                Console.WriteLine("ID inválido.");
                return;
            }

            Console.Write("Nombre del pasajero: ");
            string nombre = Console.ReadLine()?.Trim();
            if (string.IsNullOrEmpty(nombre))
            {
                Console.WriteLine("Nombre requerido.");
                return;
            }

            bool ok = client.RegisterPurchase(id, nombre);
            if (ok)
            {
                Console.WriteLine("Compra registrada exitosamente.");

                Console.WriteLine("\nAhora vamos a generar la factura...");

                Console.Write("Cédula: ");
                string cedula = Console.ReadLine()?.Trim();
                Console.Write("Dirección: ");
                string direccion = Console.ReadLine()?.Trim();
                Console.Write("Correo: ");
                string correo = Console.ReadLine()?.Trim();

                bool facturaOk = client.GenerarFactura(id, nombre, cedula, direccion, correo);
                Console.WriteLine(facturaOk ? "Factura generada exitosamente." : "Error al generar factura.");
            }
            else
            {
                Console.WriteLine("Error al registrar la compra.");
            }
        }


        static void VerReservas()
        {
            using var client = CrearCliente();

            Console.Write("Nombre del pasajero: ");
            string nombre = Console.ReadLine()?.Trim();

            var reservas = client.GetPurchasesByPassengerName(nombre);
            if (reservas.Length == 0)
            {
                Console.WriteLine("No se encontraron reservas.");
                return;
            }

            foreach (var r in reservas)
            {
                Console.WriteLine($"ID: {r.Id}, Vuelo: {r.Flight?.CiudadOrigen} → {r.Flight?.CiudadDestino}, Fecha: {r.PurchaseDate:g}, Valor: {r.Flight?.Valor}");
            }
        }

        static void GenerarFactura()
        {
            using var client = CrearCliente();

            Console.Write("ID del vuelo: ");
            if (!int.TryParse(Console.ReadLine(), out int id)) { Console.WriteLine("ID inválido."); return; }

            Console.Write("Nombre del cliente: ");
            string nombre = Console.ReadLine()?.Trim();
            Console.Write("Cédula: ");
            string cedula = Console.ReadLine()?.Trim();
            Console.Write("Dirección: ");
            string direccion = Console.ReadLine()?.Trim();
            Console.Write("Correo: ");
            string correo = Console.ReadLine()?.Trim();

            bool ok = client.GenerarFactura(id, nombre, cedula, direccion, correo);
            Console.WriteLine(ok ? "Factura generada exitosamente." : "Error al generar factura.");
        }

        static void VerFacturasPorNombre()
        {
            using var client = CrearCliente();

            Console.Write("Nombre del cliente: ");
            string nombre = Console.ReadLine()?.Trim();

            var facturas = client.BuscarFacturasPorNombre(nombre);
            if (facturas.Length == 0)
            {
                Console.WriteLine("No hay facturas con ese nombre.");
                return;
            }

            foreach (var f in facturas)
            {
                Console.WriteLine("----- FACTURA -----");
                Console.WriteLine($"ID: {f.Id}");
                Console.WriteLine($"Fecha: {f.Fecha:g}");
                Console.WriteLine($"Cliente: {f.ClienteNombre}");
                Console.WriteLine($"Cédula: {f.ClienteCedula}");
                Console.WriteLine($"Dirección: {f.Direccion}");
                Console.WriteLine($"Correo: {f.Correo}");
                Console.WriteLine($"Subtotal: {f.Subtotal}");
                Console.WriteLine($"IVA: {f.IVA}");
                Console.WriteLine($"Total: {f.Total}");
                Console.WriteLine();
            }

        }

        static void VerFacturasPorFecha()
        {
            using var client = CrearCliente();

            Console.Write("Fecha inicio (YYYY-MM-DD): ");
            if (!DateTime.TryParse(Console.ReadLine(), out var inicio)) { Console.WriteLine("Fecha inválida."); return; }

            Console.Write("Fecha fin (YYYY-MM-DD): ");
            if (!DateTime.TryParse(Console.ReadLine(), out var fin)) { Console.WriteLine("Fecha inválida."); return; }

            var facturas = client.BuscarFacturasPorFechas(inicio, fin);
            if (facturas.Length == 0)
            {
                Console.WriteLine("No hay facturas en ese rango.");
                return;
            }

            foreach (var f in facturas)
            {
                Console.WriteLine("----- FACTURA -----");
                Console.WriteLine($"Fecha: {f.Fecha:g}");
                Console.WriteLine($"Cliente: {f.ClienteNombre}");
                Console.WriteLine($"Cédula: {f.ClienteCedula}");
                Console.WriteLine($"Dirección: {f.Direccion}");
                Console.WriteLine($"Correo: {f.Correo}");
                Console.WriteLine($"Subtotal: {f.Subtotal}");
                Console.WriteLine($"IVA: {f.IVA}");
                Console.WriteLine($"Total: {f.Total}");
                Console.WriteLine();
            }
        }

        // 🆕 NUEVA FUNCIONALIDAD: Compra múltiple de vuelos
        static void CompraMultiple()
        {
            Console.WriteLine("\n" + new string('=', 50));
            Console.WriteLine("          🛒 COMPRA MÚLTIPLE DE VUELOS");
            Console.WriteLine(new string('=', 50));

            // Información del cliente
            Console.WriteLine("\n👤 INFORMACIÓN DEL CLIENTE:");
            Console.Write("Nombre del cliente: ");
            string clienteNombre = Console.ReadLine()?.Trim();
            if (string.IsNullOrEmpty(clienteNombre))
            {
                Console.WriteLine("❌ Nombre del cliente es requerido.");
                return;
            }

            Console.Write("Cédula: ");
            string clienteCedula = Console.ReadLine()?.Trim();
            Console.Write("Dirección: ");
            string direccion = Console.ReadLine()?.Trim();
            Console.Write("Correo electrónico: ");
            string correo = Console.ReadLine()?.Trim();

            // Selección de vuelos
            var vuelos = new List<(int vueloId, string nombrePasajero, string cedulaPasajero)>();
            
            Console.WriteLine("\n✈️ SELECCIÓN DE VUELOS:");
            while (true)
            {
                Console.WriteLine($"\n📋 Vuelos agregados: {vuelos.Count}");
                
                Console.Write("ID del vuelo: ");
                if (!int.TryParse(Console.ReadLine(), out int vueloId))
                {
                    Console.WriteLine("❌ ID de vuelo inválido.");
                    continue;
                }

                Console.Write("Nombre del pasajero: ");
                string nombrePasajero = Console.ReadLine()?.Trim();
                if (string.IsNullOrEmpty(nombrePasajero))
                {
                    Console.WriteLine("❌ Nombre del pasajero es requerido.");
                    continue;
                }

                Console.Write("Cédula del pasajero: ");
                string cedulaPasajero = Console.ReadLine()?.Trim();
                if (string.IsNullOrEmpty(cedulaPasajero))
                {
                    Console.WriteLine("❌ Cédula del pasajero es requerida.");
                    continue;
                }

                vuelos.Add((vueloId, nombrePasajero, cedulaPasajero));
                Console.WriteLine($"✅ Vuelo {vueloId} para {nombrePasajero} agregado exitosamente.");

                Console.Write("\n¿Desea agregar otro vuelo? (s/n): ");
                string continuar = Console.ReadLine()?.ToLower().Trim();
                if (continuar != "s" && continuar != "si")
                    break;
            }

            if (vuelos.Count == 0)
            {
                Console.WriteLine("❌ Debe agregar al menos un vuelo.");
                return;
            }

            // Selección de método de pago
            Console.WriteLine("\n💳 MÉTODO DE PAGO:");
            Console.WriteLine("1. Efectivo");
            Console.WriteLine("2. Crédito (con tabla de amortización)");
            Console.Write("Seleccione método de pago (1-2): ");
            
            if (!int.TryParse(Console.ReadLine(), out int metodoPago) || (metodoPago != 1 && metodoPago != 2))
            {
                Console.WriteLine("❌ Método de pago inválido.");
                return;
            }

            int numeroCuotas = 0;
            decimal tasaInteres = 0;

            if (metodoPago == 2) // Crédito
            {
                Console.WriteLine("\n📊 CONFIGURACIÓN DE CRÉDITO:");
                Console.Write("Número de cuotas (6-24): ");
                if (!int.TryParse(Console.ReadLine(), out numeroCuotas) || numeroCuotas < 6 || numeroCuotas > 24)
                {
                    Console.WriteLine("❌ Número de cuotas inválido. Debe ser entre 6 y 24.");
                    return;
                }

                Console.Write("Tasa de interés anual (ejemplo: 12 para 12%): ");
                if (!decimal.TryParse(Console.ReadLine(), out tasaInteres) || tasaInteres < 0 || tasaInteres > 50)
                {
                    Console.WriteLine("❌ Tasa de interés inválida. Debe ser entre 0 y 50.");
                    return;
                }
            }

            // Procesar la compra múltiple
            try
            {
                Console.WriteLine("\n⏳ Procesando compra múltiple...");

                // Construir JSON de vuelos
                string vuelosJson = string.Join(";", vuelos.Select(v => $"{v.vueloId},{v.nombrePasajero},{v.cedulaPasajero}"));

                using var client = CrearCliente();
                
                // Usar el método directo del servicio SOAP
                bool resultado = ProcesarCompraMultipleDirecta(client, clienteNombre, clienteCedula, direccion, correo, vuelosJson, metodoPago, numeroCuotas, tasaInteres);

                if (resultado)
                {
                    Console.WriteLine("\n🎉 ¡COMPRA MÚLTIPLE PROCESADA EXITOSAMENTE!");
                    Console.WriteLine($"✅ Cliente: {clienteNombre}");
                    Console.WriteLine($"✅ Vuelos: {vuelos.Count}");
                    Console.WriteLine($"✅ Método de pago: {(metodoPago == 1 ? "Efectivo" : "Crédito")}");
                    
                    if (metodoPago == 2)
                    {
                        Console.WriteLine($"✅ Cuotas: {numeroCuotas}");
                        Console.WriteLine($"✅ Tasa: {tasaInteres}% anual");
                        Console.WriteLine("\n💡 Use la opción '4. Ver tabla de amortización' para ver los detalles del crédito.");
                    }
                }
                else
                {
                    Console.WriteLine("\n❌ Error al procesar la compra múltiple.");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"\n❌ Error: {ex.Message}");
            }
        }

        // Método auxiliar para procesar compra múltiple usando llamadas HTTP directas
        static bool ProcesarCompraMultipleDirecta(FlightServiceClient client, string clienteNombre, string clienteCedula, string direccion, string correo, string vuelosJson, int metodoPago, int numeroCuotas, decimal tasaInteres)
        {
            try
            {
                // Como el ServiceReference puede no tener el método actualizado, 
                // vamos a usar HttpClient para hacer la llamada SOAP directamente
                using var httpClient = new System.Net.Http.HttpClient();
                
                string soapEnvelope = $@"<?xml version=""1.0"" encoding=""utf-8""?>
<soap:Envelope xmlns:xsi=""http://www.w3.org/2001/XMLSchema-instance"" xmlns:xsd=""http://www.w3.org/2001/XMLSchema"" xmlns:soap=""http://schemas.xmlsoap.org/soap/envelope/"">
  <soap:Body>
    <ProcesarCompraMultipleSimple xmlns=""http://tempuri.org/"">
      <clienteNombre>{System.Security.SecurityElement.Escape(clienteNombre)}</clienteNombre>
      <clienteCedula>{System.Security.SecurityElement.Escape(clienteCedula)}</clienteCedula>
      <direccion>{System.Security.SecurityElement.Escape(direccion)}</direccion>
      <correo>{System.Security.SecurityElement.Escape(correo)}</correo>
      <vuelosJson>{System.Security.SecurityElement.Escape(vuelosJson)}</vuelosJson>
      <metodoPago>{metodoPago}</metodoPago>
      <numeroCuotas>{numeroCuotas}</numeroCuotas>
      <tasaInteres>{tasaInteres}</tasaInteres>
    </ProcesarCompraMultipleSimple>
  </soap:Body>
</soap:Envelope>";

                var content = new System.Net.Http.StringContent(soapEnvelope, System.Text.Encoding.UTF8, "text/xml");
                content.Headers.Add("SOAPAction", "http://tempuri.org/IFlightService/ProcesarCompraMultipleSimple");

                var response = httpClient.PostAsync("http://localhost:5000/FlightService.svc", content).Result;
                string responseContent = response.Content.ReadAsStringAsync().Result;

                // Parsear respuesta SOAP
                return responseContent.Contains("<ProcesarCompraMultipleSimpleResult>true</ProcesarCompraMultipleSimpleResult>");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error en llamada SOAP: {ex.Message}");
                return false;
            }
        }

        // 🆕 NUEVA FUNCIONALIDAD: Ver tabla de amortización
        static void VerTablaAmortizacion()
        {
            Console.WriteLine("\n" + new string('=', 50));
            Console.WriteLine("          📊 TABLA DE AMORTIZACIÓN");
            Console.WriteLine(new string('=', 50));

            Console.Write("ID de la factura: ");
            if (!int.TryParse(Console.ReadLine(), out int facturaId))
            {
                Console.WriteLine("❌ ID de factura inválido.");
                return;
            }

            try
            {
                Console.WriteLine("⏳ Obteniendo tabla de amortización...");

                // Usar HttpClient para obtener la tabla de amortización
                using var httpClient = new System.Net.Http.HttpClient();
                
                string soapEnvelope = $@"<?xml version=""1.0"" encoding=""utf-8""?>
<soap:Envelope xmlns:xsi=""http://www.w3.org/2001/XMLSchema-instance"" xmlns:xsd=""http://www.w3.org/2001/XMLSchema"" xmlns:soap=""http://schemas.xmlsoap.org/soap/envelope/"">
  <soap:Body>
    <ObtenerTablaAmortizacionJson xmlns=""http://tempuri.org/"">
      <facturaId>{facturaId}</facturaId>
    </ObtenerTablaAmortizacionJson>
  </soap:Body>
</soap:Envelope>";

                var content = new System.Net.Http.StringContent(soapEnvelope, System.Text.Encoding.UTF8, "text/xml");
                content.Headers.Add("SOAPAction", "http://tempuri.org/IFlightService/ObtenerTablaAmortizacionJson");

                var response = httpClient.PostAsync("http://localhost:5000/FlightService.svc", content).Result;
                string responseContent = response.Content.ReadAsStringAsync().Result;

                // Extraer el JSON de la respuesta SOAP
                var startTag = "<ObtenerTablaAmortizacionJsonResult>";
                var endTag = "</ObtenerTablaAmortizacionJsonResult>";
                var startIndex = responseContent.IndexOf(startTag);
                var endIndex = responseContent.IndexOf(endTag);

                if (startIndex == -1 || endIndex == -1)
                {
                    Console.WriteLine("❌ No se pudo obtener la tabla de amortización.");
                    return;
                }

                startIndex += startTag.Length;
                string jsonResult = responseContent.Substring(startIndex, endIndex - startIndex);
                jsonResult = System.Net.WebUtility.HtmlDecode(jsonResult); // Decodificar entidades HTML

                // Parsear y mostrar la tabla
                MostrarTablaAmortizacion(jsonResult);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error: {ex.Message}");
            }
        }

        // Método auxiliar para mostrar la tabla de amortización
        static void MostrarTablaAmortizacion(string jsonData)
        {
            try
            {
                // Parse manual del JSON (sin dependencias externas)
                if (jsonData.Contains("\"error\""))
                {
                    Console.WriteLine("❌ No se encontró tabla de amortización para esta factura.");
                    return;
                }

                Console.WriteLine("\n💰 DETALLES DE LA TABLA DE AMORTIZACIÓN:");
                Console.WriteLine(new string('-', 80));

                // Extraer valores principales
                var montoTotal = ExtraerValorJson(jsonData, "montoTotal");
                var cuotaMensual = ExtraerValorJson(jsonData, "cuotaMensual");
                var numeroCuotas = ExtraerValorJson(jsonData, "numeroCuotas");
                var tasaInteresAnual = ExtraerValorJson(jsonData, "tasaInteresAnual");

                Console.WriteLine($"💵 Monto Total: ${montoTotal}");
                Console.WriteLine($"📅 Cuota Mensual: ${cuotaMensual}");
                Console.WriteLine($"🔢 Número de Cuotas: {numeroCuotas}");
                Console.WriteLine($"📈 Tasa de Interés Anual: {tasaInteresAnual}%");

                Console.WriteLine("\n📋 DETALLE DE CUOTAS:");
                Console.WriteLine(new string('-', 80));
                Console.WriteLine($"{"No.",-4} {"Fecha Venc.",-12} {"Cuota",-10} {"Capital",-10} {"Interés",-10} {"Saldo",-10}");
                Console.WriteLine(new string('-', 80));

                // Extraer y mostrar cuotas
                var cuotasSection = ExtraerSeccionCuotas(jsonData);
                
                if (!string.IsNullOrEmpty(cuotasSection))
                {
                    var cuotas = ParsearCuotas(cuotasSection);
                    
                    if (cuotas.Count > 0)
                    {
                        foreach (var cuota in cuotas)
                        {
                            Console.WriteLine($"{cuota.numero,-4} {cuota.fecha,-12} ${cuota.cuotaMensual,-9:F2} ${cuota.capital,-9:F2} ${cuota.interes,-9:F2} ${cuota.saldoFinal,-9:F2}");
                        }
                    }
                    else
                    {
                        Console.WriteLine("❌ No se pudieron parsear las cuotas del JSON.");
                    }
                }
                else
                {
                    Console.WriteLine("❌ No se pudieron extraer las cuotas del JSON.");
                }

                Console.WriteLine(new string('-', 80));
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error al mostrar tabla: {ex.Message}");
            }
        }

        // Métodos auxiliares para parsear JSON manualmente
        static string ExtraerValorJson(string json, string campo)
        {
            try
            {
                var patron = $"\"{campo}\":";
                var inicio = json.IndexOf(patron);
                if (inicio == -1) return "N/A";

                inicio += patron.Length;
                
                // Saltar espacios en blanco
                while (inicio < json.Length && char.IsWhiteSpace(json[inicio])) inicio++;
                
                // Si empieza con comilla, es string
                if (inicio < json.Length && json[inicio] == '"')
                {
                    inicio++; // Saltar la comilla inicial
                    var fin = inicio;
                    while (fin < json.Length && json[fin] != '"') fin++;
                    return json.Substring(inicio, fin - inicio);
                }
                else
                {
                    // Es un número o boolean
                    var fin = inicio;
                    while (fin < json.Length && json[fin] != ',' && json[fin] != '}' && json[fin] != ']' && !char.IsWhiteSpace(json[fin])) fin++;
                    return json.Substring(inicio, fin - inicio);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error extrayendo '{campo}': {ex.Message}");
                return "ERROR";
            }
        }

        static string ExtraerSeccionCuotas(string json)
        {
            try
            {
                // Buscar diferentes variantes del patrón
                var patrones = new[] { "\"cuotas\":[", "\"cuotas\": [", "\"cuotas\" :[", "\"cuotas\" : [" };
                int inicio = -1;
                
                foreach (var patron in patrones)
                {
                    inicio = json.IndexOf(patron);
                    if (inicio != -1) break;
                }
                
                if (inicio == -1) return "";
                
                // Buscar el inicio del array [
                var posicionCorchete = json.IndexOf('[', inicio);
                if (posicionCorchete == -1) return "";
                
                var posicionArray = posicionCorchete + 1;
                var contador = 1; // Ya encontramos el primer [
                var pos = posicionArray;
                
                while (pos < json.Length && contador > 0)
                {
                    if (json[pos] == '[') contador++;
                    else if (json[pos] == ']') contador--;
                    pos++;
                }
                
                if (contador == 0)
                {
                    return json.Substring(posicionArray, pos - posicionArray - 1);
                }
                
                return "";
            }
            catch
            {
                return "";
            }
        }

        static List<(string numero, string fecha, string cuotaMensual, string capital, string interes, string saldoFinal)> ParsearCuotas(string cuotasJson)
        {
            var cuotas = new List<(string, string, string, string, string, string)>();
            
            try
            {
                // Buscar objetos entre llaves
                var objetosEncontrados = new List<string>();
                var nivel = 0;
                var inicioObjeto = -1;
                
                for (int i = 0; i < cuotasJson.Length; i++)
                {
                    if (cuotasJson[i] == '{')
                    {
                        if (nivel == 0) inicioObjeto = i;
                        nivel++;
                    }
                    else if (cuotasJson[i] == '}')
                    {
                        nivel--;
                        if (nivel == 0 && inicioObjeto != -1)
                        {
                            var objeto = cuotasJson.Substring(inicioObjeto, i - inicioObjeto + 1);
                            objetosEncontrados.Add(objeto);
                            inicioObjeto = -1;
                        }
                    }
                }
                
                foreach (var objeto in objetosEncontrados)
                {
                    var numero = ExtraerValorJson(objeto, "numeroCuota");
                    var fecha = ExtraerValorJson(objeto, "fechaVencimiento");
                    var cuotaMensual = ExtraerValorJson(objeto, "cuotaMensual");
                    var capital = ExtraerValorJson(objeto, "capital");
                    var interes = ExtraerValorJson(objeto, "interes");
                    var saldoFinal = ExtraerValorJson(objeto, "saldoFinal");
                    
                    // Formatear fecha si es necesario
                    if (fecha.Length > 10) fecha = fecha.Substring(0, 10);
                    
                    cuotas.Add((numero, fecha, cuotaMensual, capital, interes, saldoFinal));
                }
            }
            catch
            {
                // Si hay error, devolver lista vacía
            }
            
            return cuotas;
        }
    }
}
