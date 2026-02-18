export type TipoCuenta = 'ahorro' | 'corriente' | 'inversion' | 'prestamo';

export interface Account {
  id: string;
  numeroCuenta: string;
  userId: string;
  tipo: TipoCuenta;
  saldo: number;
  fechaApertura: Date;
  estado: 'activa' | 'bloqueada' | 'cerrada';
}

export class CuentaBancaria implements Account {
  id: string;
  numeroCuenta: string;
  userId: string;
  tipo: TipoCuenta;
  saldo: number;
  fechaApertura: Date;
  estado: 'activa' | 'bloqueada' | 'cerrada';

  constructor(
    id: string,
    numeroCuenta: string,
    userId: string,
    tipo: TipoCuenta,
    saldo: number = 0,
    fechaApertura: Date = new Date(),
    estado: 'activa' | 'bloqueada' | 'cerrada' = 'activa'
  ) {
    this.id = id;
    this.numeroCuenta = numeroCuenta;
    this.userId = userId;
    this.tipo = tipo;
    this.saldo = saldo;
    this.fechaApertura = fechaApertura;
    this.estado = estado;
  }
}
