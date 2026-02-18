export interface Loan {
  id: string;
  userId: string;
  cuentaId: string;
  montoSolicitado: number;
  montoAprobado: number;
  tasaInteres: number;
  plazoMeses: number;
  cuotaMensual: number;
  saldoPendiente: number;
  fechaSolicitud: Date;
  fechaAprobacion?: Date;
  estado: 'solicitado' | 'aprobado' | 'rechazado' | 'activo' | 'pagado';
}

export class Prestamo implements Loan {
  id: string;
  userId: string;
  cuentaId: string;
  montoSolicitado: number;
  montoAprobado: number;
  tasaInteres: number;
  plazoMeses: number;
  cuotaMensual: number;
  saldoPendiente: number;
  fechaSolicitud: Date;
  fechaAprobacion?: Date;
  estado: 'solicitado' | 'aprobado' | 'rechazado' | 'activo' | 'pagado';

  constructor(
    id: string,
    userId: string,
    cuentaId: string,
    montoSolicitado: number,
    tasaInteres: number,
    plazoMeses: number
  ) {
    this.id = id;
    this.userId = userId;
    this.cuentaId = cuentaId;
    this.montoSolicitado = montoSolicitado;
    this.montoAprobado = 0;
    this.tasaInteres = tasaInteres;
    this.plazoMeses = plazoMeses;
    this.cuotaMensual = 0;
    this.saldoPendiente = 0;
    this.fechaSolicitud = new Date();
    this.estado = 'solicitado';
  }

  calcularCuota(): number {
    const tasaMensual = this.tasaInteres / 12 / 100;
    const cuota = (this.montoAprobado * tasaMensual * Math.pow(1 + tasaMensual, this.plazoMeses)) /
                  (Math.pow(1 + tasaMensual, this.plazoMeses) - 1);
    return cuota;
  }
}
