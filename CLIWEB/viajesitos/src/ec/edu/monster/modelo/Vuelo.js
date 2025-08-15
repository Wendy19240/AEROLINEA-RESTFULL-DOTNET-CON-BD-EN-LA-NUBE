// src/ec/edu/monster/modelo/Vuelo.js
export default class Vuelo {
  constructor(id, ciudadOrigen, ciudadDestino, valor, horaSalida) {
    this.id = id;
    this.ciudadOrigen = ciudadOrigen;
    this.ciudadDestino = ciudadDestino;
    this.valor = valor;
    this.horaSalida = horaSalida;
  }
}
