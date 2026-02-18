
import type { Account } from '../models/Account';
import type { Transaction, TipoTransaccion } from '../models/Transaction';
import type { User } from '../models/User';

export class AccountService {
  private accounts: Account[] = [];
  private transactions: Transaction[] = [];

  calcularComision(cuenta: Account, tipoOperacion: TipoTransaccion, monto: number): number {
    let comision = 0;

    // Múltiples condicionales que requieren modificación para nuevos tipos
    if (cuenta.tipo === 'ahorro') {
      if (tipoOperacion === 'retiro') {
        comision = 0; // Sin comisión
      } else if (tipoOperacion === 'transferencia') {
        comision = monto * 0.001; // 0.1%
      }
    } else if (cuenta.tipo === 'corriente') {
      if (tipoOperacion === 'retiro') {
        comision = 2.5; // Comisión fija
      } else if (tipoOperacion === 'transferencia') {
        comision = monto * 0.002; // 0.2%
      } else if (tipoOperacion === 'deposito') {
        comision = 0;
      }
    } else if (cuenta.tipo === 'inversion') {
      if (tipoOperacion === 'retiro') {
        comision = monto * 0.005; // 0.5%
      } else if (tipoOperacion === 'transferencia') {
        comision = monto * 0.003; // 0.3%
      }
    } else if (cuenta.tipo === 'prestamo') {
      if (tipoOperacion === 'pago_prestamo') {
        comision = 0;
      } else {
        comision = 5; 
      }
    }

    return comision;
  }

  calcularIntereses(cuenta: Account): number {
    let interes = 0;
    const saldo = cuenta.saldo;

    if (cuenta.tipo === 'ahorro') {
      if (saldo < 1000) {
        interes = saldo * 0.01; // 1%
      } else if (saldo < 5000) {
        interes = saldo * 0.02; // 2%
      } else if (saldo < 10000) {
        interes = saldo * 0.03; // 3%
      } else {
        interes = saldo * 0.04; // 4%
      }
    } else if (cuenta.tipo === 'corriente') {
      interes = 0; // No genera intereses
    } else if (cuenta.tipo === 'inversion') {
      if (saldo < 10000) {
        interes = saldo * 0.05; // 5%
      } else if (saldo < 50000) {
        interes = saldo * 0.07; // 7%
      } else {
        interes = saldo * 0.10; // 10%
      }
    } else if (cuenta.tipo === 'prestamo') {
      // Intereses negativos (deuda)
      interes = saldo * -0.15; // -15%
    }

    return interes;
  }

  validarOperacion(cuenta: Account, tipoOperacion: TipoTransaccion, monto: number): { valido: boolean; mensaje: string } {
    
    if (cuenta.estado !== 'activa') {
      return { valido: false, mensaje: 'La cuenta no está activa' };
    }

    // Lógica hard-coded para cada tipo de cuenta
    if (cuenta.tipo === 'ahorro') {
      if (tipoOperacion === 'retiro') {
        if (monto > cuenta.saldo) {
          return { valido: false, mensaje: 'Saldo insuficiente' };
        }
        if (monto > 5000) {
          return { valido: false, mensaje: 'Limite de retiro: $5000' };
        }
      } else if (tipoOperacion === 'transferencia') {
        if (monto > cuenta.saldo) {
          return { valido: false, mensaje: 'Saldo insuficiente' };
        }
        if (monto > 3000) {
          return { valido: false, mensaje: 'Limite de transferencia: $3000' };
        }
      }
    } else if (cuenta.tipo === 'corriente') {
      if (tipoOperacion === 'retiro') {
        // Permite sobregiro hasta -1000
        if (cuenta.saldo - monto < -1000) {
          return { valido: false, mensaje: 'Sobregiro máximo: $1000' };
        }
      } else if (tipoOperacion === 'transferencia') {
        if (cuenta.saldo - monto < -500) {
          return { valido: false, mensaje: 'Sobregiro máximo para transferencias: $500' };
        }
      }
    } else if (cuenta.tipo === 'inversion') {
      if (tipoOperacion === 'retiro') {
        if (monto > cuenta.saldo) {
          return { valido: false, mensaje: 'Saldo insuficiente' };
        }
        // Penalización por retiro antes de tiempo
        const dias = Math.floor((new Date().getTime() - cuenta.fechaApertura.getTime()) / (1000 * 60 * 60 * 24));
        if (dias < 90) {
          return { valido: false, mensaje: 'Debe esperar 90 días para retirar' };
        }
      }
    } else if (cuenta.tipo === 'prestamo') {
      if (tipoOperacion === 'retiro') {
        return { valido: false, mensaje: 'No se pueden hacer retiros de cuentas de préstamo' };
      }
    }

    return { valido: true, mensaje: 'Operación válida' };
  }

  procesarTransaccion(transaccion: Transaction, cuentaOrigen: Account, cuentaDestino?: Account): boolean {
    const validacion = this.validarOperacion(cuentaOrigen, transaccion.tipo, transaccion.monto);
    
    if (!validacion.valido) {
      transaccion.estado = 'fallida';
      transaccion.descripcion += ` - ${validacion.mensaje}`;
      return false;
    }

    const comision = this.calcularComision(cuentaOrigen, transaccion.tipo, transaccion.monto);
    
    if (transaccion.tipo === 'deposito') {
      cuentaOrigen.saldo += transaccion.monto;
      transaccion.estado = 'completada';
    } else if (transaccion.tipo === 'retiro') {
      cuentaOrigen.saldo -= (transaccion.monto + comision);
      transaccion.estado = 'completada';
    } else if (transaccion.tipo === 'transferencia') {
      if (!cuentaDestino) {
        transaccion.estado = 'fallida';
        return false;
      }
      cuentaOrigen.saldo -= (transaccion.monto + comision);
      cuentaDestino.saldo += transaccion.monto;
      transaccion.estado = 'completada';
    } else if (transaccion.tipo === 'pago_prestamo') {
      cuentaOrigen.saldo -= transaccion.monto;
      transaccion.estado = 'completada';
    } else if (transaccion.tipo === 'interes') {
      const interes = this.calcularIntereses(cuentaOrigen);
      cuentaOrigen.saldo += interes;
      transaccion.estado = 'completada';
    }

    this.transactions.push(transaccion);
    return true;
  }

  aplicarBeneficiosCliente(usuario: User, cuenta: Account, monto: number): number {
    let descuento = 0;

    // Lógica hard-coded para cada tipo de cliente
    if (usuario.tipoCliente === 'regular') {
      descuento = 0; // Sin descuento
    } else if (usuario.tipoCliente === 'premium') {
      if (cuenta.tipo === 'ahorro') {
        descuento = monto * 0.5; // 50% de descuento en comisiones
      } else if (cuenta.tipo === 'corriente') {
        descuento = monto * 0.3; // 30% de descuento
      }
    } else if (usuario.tipoCliente === 'vip') {
      descuento = monto; // Sin comisiones
    }

    return descuento;
  }

  // Métodos auxiliares
  crearCuenta(cuenta: Account): void {
    if(this.accounts.find(acc => acc.numeroCuenta === cuenta.numeroCuenta)) {
        return; // Evitar crear cuentas con el mismo número
    }
    this.accounts.push(cuenta);
  }

  obtenerCuenta(id: string): Account | undefined {
    return this.accounts.find(acc => acc.id === id);
  }

  obtenerCuentasPorUsuario(userId: string): Account[] {
    return this.accounts.filter(acc => acc.userId === userId);
  }

  obtenerTransacciones(cuentaId: string): Transaction[] {
    return this.transactions.filter(t => 
      t.cuentaOrigenId === cuentaId || t.cuentaDestinoId === cuentaId
    );
  }
}
