export interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  fechaNacimiento: Date;
  direccion: string;
  tipoCliente: 'regular' | 'premium' | 'vip';
}

export class Cliente implements User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  fechaNacimiento: Date;
  direccion: string;
  tipoCliente: 'regular' | 'premium' | 'vip';

  constructor(
    id: string,
    nombre: string,
    apellido: string,
    email: string,
    telefono: string,
    fechaNacimiento: Date,
    direccion: string,
    tipoCliente: 'regular' | 'premium' | 'vip' = 'regular'
  ) {
    this.id = id;
    this.nombre = nombre;
    this.apellido = apellido;
    this.email = email;
    this.telefono = telefono;
    this.fechaNacimiento = fechaNacimiento;
    this.direccion = direccion;
    this.tipoCliente = tipoCliente;
  }

  getNombreCompleto(): string {
    return `${this.nombre} ${this.apellido}`;
  }
}
