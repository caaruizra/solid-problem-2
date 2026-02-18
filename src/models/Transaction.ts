export type TipoTransaccion = 'deposito' | 'retiro' | 'transferencia' | 'pago_prestamo' | 'interes';

export interface Transaction {
  id: string;
  cuentaOrigenId: string;
  cuentaDestinoId?: string;
  tipo: TipoTransaccion;
  monto: number;
  fecha: Date;
  descripcion: string;
  estado: 'pendiente' | 'completada' | 'fallida';
}

export class Transaccion implements Transaction {
  id: string;
  cuentaOrigenId: string;
  cuentaDestinoId?: string;
  tipo: TipoTransaccion;
  monto: number;
  fecha: Date;
  descripcion: string;
  estado: 'pendiente' | 'completada' | 'fallida';

  constructor(
    id: string,
    cuentaOrigenId: string,
    tipo: TipoTransaccion,
    monto: number,
    descripcion: string,
    cuentaDestinoId?: string,
    fecha: Date = new Date(),
    estado: 'pendiente' | 'completada' | 'fallida' = 'pendiente'
  ) {
    this.id = id;
    this.cuentaOrigenId = cuentaOrigenId;
    this.cuentaDestinoId = cuentaDestinoId;
    this.tipo = tipo;
    this.monto = monto;
    this.fecha = fecha;
    this.descripcion = descripcion;
    this.estado = estado;
  }
}
