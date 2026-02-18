
import type { Loan } from '../models/Loan';
import type { User } from '../models/User';
import type { Account } from '../models/Account';

export class LoanService {
  private loans: Loan[] = [];

  evaluarSolicitud(prestamo: Loan, usuario: User, cuenta: Account): boolean {
    let aprobado = false;

    if (usuario.tipoCliente === 'regular') {
      if (prestamo.montoSolicitado <= 10000) {
        if (cuenta.saldo >= prestamo.montoSolicitado * 0.2) {
          aprobado = true;
          prestamo.montoAprobado = prestamo.montoSolicitado;
        }
      } else if (prestamo.montoSolicitado <= 20000) {
        if (cuenta.saldo >= prestamo.montoSolicitado * 0.3) {
          aprobado = true;
          prestamo.montoAprobado = prestamo.montoSolicitado * 0.8; // Solo 80%
        }
      }
    } else if (usuario.tipoCliente === 'premium') {
      if (prestamo.montoSolicitado <= 50000) {
        if (cuenta.saldo >= prestamo.montoSolicitado * 0.15) {
          aprobado = true;
          prestamo.montoAprobado = prestamo.montoSolicitado;
        }
      } else if (prestamo.montoSolicitado <= 100000) {
        if (cuenta.saldo >= prestamo.montoSolicitado * 0.2) {
          aprobado = true;
          prestamo.montoAprobado = prestamo.montoSolicitado * 0.9; // Solo 90%
        }
      }
    } else if (usuario.tipoCliente === 'vip') {
      if (prestamo.montoSolicitado <= 200000) {
        aprobado = true;
        prestamo.montoAprobado = prestamo.montoSolicitado;
      } else if (prestamo.montoSolicitado <= 500000) {
        if (cuenta.saldo >= prestamo.montoSolicitado * 0.1) {
          aprobado = true;
          prestamo.montoAprobado = prestamo.montoSolicitado;
        }
      }
    }

    if (aprobado) {
      prestamo.estado = 'aprobado';
      prestamo.fechaAprobacion = new Date();
      prestamo.saldoPendiente = prestamo.montoAprobado;
      // Calcular cuota mensual
      const tasaMensual = prestamo.tasaInteres / 12 / 100;
      prestamo.cuotaMensual = (prestamo.montoAprobado * tasaMensual * Math.pow(1 + tasaMensual, prestamo.plazoMeses)) /
                              (Math.pow(1 + tasaMensual, prestamo.plazoMeses) - 1);
    } else {
      prestamo.estado = 'rechazado';
    }

    return aprobado;
  }

  // Agregar nuevo tipo de préstamo requiere modificar este método
  calcularTasaInteres(usuario: User, montoPrestamo: number, plazoMeses: number): number {
    let tasa = 0;

    // Más lógica condicional que necesita modificación
    if (usuario.tipoCliente === 'regular') {
      if (montoPrestamo < 10000) {
        tasa = 15; // 15% anual
      } else if (montoPrestamo < 30000) {
        tasa = 18; // 18% anual
      } else {
        tasa = 22; // 22% anual
      }
    } else if (usuario.tipoCliente === 'premium') {
      if (montoPrestamo < 50000) {
        tasa = 12; // 12% anual
      } else if (montoPrestamo < 100000) {
        tasa = 14; // 14% anual
      } else {
        tasa = 16; // 16% anual
      }
    } else if (usuario.tipoCliente === 'vip') {
      if (montoPrestamo < 100000) {
        tasa = 8; // 8% anual
      } else if (montoPrestamo < 300000) {
        tasa = 10; //  10% anual
      } else {
        tasa = 12; // 12% anual
      }
    }

    // Ajuste por plazo
    if (plazoMeses > 36) {
      tasa += 2; // +2% para plazos largos
    } else if (plazoMeses > 24) {
      tasa += 1; // +1% para plazos medios
    }

    return tasa;
  }

  validarPago(prestamo: Loan, montoPago: number, usuario: User): { valido: boolean; mensaje: string } {
    
    if (prestamo.estado !== 'activo' && prestamo.estado !== 'aprobado') {
      return { valido: false, mensaje: 'El préstamo no está activo' };
    }

    if (montoPago <= 0) {
      return { valido: false, mensaje: 'El monto debe ser mayor a cero' };
    }

    // Reglas según tipo de cliente que requieren modificación
    if (usuario.tipoCliente === 'regular') {
      if (montoPago < prestamo.cuotaMensual * 0.5) {
        return { valido: false, mensaje: 'El pago mínimo es 50% de la cuota' };
      }
    } else if (usuario.tipoCliente === 'premium') {
      if (montoPago < prestamo.cuotaMensual * 0.3) {
        return { valido: false, mensaje: 'El pago mínimo es 30% de la cuota' };
      }
    } else if (usuario.tipoCliente === 'vip') {
      // VIP puede pagar cualquier monto
    }

    if (montoPago > prestamo.saldoPendiente) {
      return { valido: false, mensaje: 'El monto excede el saldo pendiente' };
    }

    return { valido: true, mensaje: 'Pago válido' };
  }

  procesarPago(prestamo: Loan, montoPago: number, usuario: User): boolean {
    const validacion = this.validarPago(prestamo, montoPago, usuario);
    
    if (!validacion.valido) {
      return false;
    }

    prestamo.saldoPendiente -= montoPago;

    // Lógica hard-coded para diferentes escenarios
    if (prestamo.saldoPendiente <= 0) {
      prestamo.saldoPendiente = 0;
      prestamo.estado = 'pagado';
    } else {
      prestamo.estado = 'activo';
    }

    return true;
  }

  calcularPenalizacion(prestamo: Loan, usuario: User, diasRetraso: number): number {
    let penalizacion = 0;

    if (usuario.tipoCliente === 'regular') {
      if (diasRetraso <= 5) {
        penalizacion = 0;
      } else if (diasRetraso <= 15) {
        penalizacion = prestamo.cuotaMensual * 0.05; // 5%
      } else if (diasRetraso <= 30) {
        penalizacion = prestamo.cuotaMensual * 0.10; // 10%
      } else {
        penalizacion = prestamo.cuotaMensual * 0.20; // 20%
      }
    } else if (usuario.tipoCliente === 'premium') {
      if (diasRetraso <= 10) {
        penalizacion = 0;
      } else if (diasRetraso <= 20) {
        penalizacion = prestamo.cuotaMensual * 0.03; // 3%
      } else {
        penalizacion = prestamo.cuotaMensual * 0.08; // 8%
      }
    } else if (usuario.tipoCliente === 'vip') {
      if (diasRetraso <= 15) {
        penalizacion = 0;
      } else {
        penalizacion = prestamo.cuotaMensual * 0.02; // 2%
      }
    }

    return penalizacion;
  }

  // Métodos auxiliares
  solicitarPrestamo(prestamo: Loan): void {
    this.loans.push(prestamo);
  }

  obtenerPrestamo(id: string): Loan | undefined {
    return this.loans.find(loan => loan.id === id);
  }

  obtenerPrestamosPorUsuario(userId: string): Loan[] {
    return this.loans.filter(loan => loan.userId === userId);
  }

  obtenerPrestamosActivos(userId: string): Loan[] {
    return this.loans.filter(loan => 
      loan.userId === userId && (loan.estado === 'activo' || loan.estado === 'aprobado')
    );
  }
}
