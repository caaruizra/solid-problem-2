import type { Account } from '../models/Account';
import type { Transaction } from '../models/Transaction';
import type { Loan } from '../models/Loan';

export interface IAccountOperations {
  // Operaciones básicas
  depositar(monto: number): void;
  retirar(monto: number): boolean;
  consultarSaldo(): number;
  
  // Operaciones de transferencia
  transferir(cuentaDestino: string, monto: number): boolean;
  recibirTransferencia(monto: number): void;
  
  // Operaciones de préstamo (NO todas las cuentas necesitan esto)
  solicitarPrestamo(monto: number, plazoMeses: number): Loan;
  pagarCuotaPrestamo(prestamoId: string, monto: number): boolean;
  consultarPrestamosActivos(): Loan[];
  
  // Operaciones de inversión (NO todas las cuentas necesitan esto)
  invertir(monto: number, tipoInversion: string): boolean;
  consultarRendimientos(): number;
  retirarInversion(inversionId: string): boolean;
  
  // Operaciones de tarjeta de crédito (NO todas las cuentas necesitan esto)
  solicitarTarjetaCredito(): boolean;
  consultarLimiteCredito(): number;
  ajustarLimiteCredito(nuevoLimite: number): void;
  
  // Reportes y análisis (NO todas las cuentas necesitan análisis complejos)
  generarEstadoCuenta(fechaInicio: Date, fechaFin: Date): Transaction[];
  calcularInteresesGenerados(): number;
  obtenerAnalisisGastos(): Record<string, number>;
  proyectarSaldoFuturo(meses: number): number;
  
  // Operaciones de bloqueo y seguridad
  bloquearCuenta(razon: string): void;
  desbloquearCuenta(): void;
  cambiarPIN(pinAnterior: string, pinNuevo: string): boolean;
}

// Las cuentas de ahorro simple se ven obligadas a implementar TODO
export class CuentaAhorro implements IAccountOperations {
  private cuenta: Account;
  private transacciones: Transaction[] = [];
  
  constructor(cuenta: Account) {
    this.cuenta = cuenta;
  }
  
  depositar(monto: number): void {
    this.cuenta.saldo += monto;
  }
  
  retirar(monto: number): boolean {
    if (this.cuenta.saldo >= monto) {
      this.cuenta.saldo -= monto;
      return true;
    }
    return false;
  }
  
  consultarSaldo(): number {
    return this.cuenta.saldo;
  }
  
  transferir(_cuentaDestino: string, monto: number): boolean {
    return this.retirar(monto);
  }
  
  recibirTransferencia(monto: number): void {
    this.depositar(monto);
  }
  
  // ¡Esto no tiene sentido para una cuenta de ahorro!
  solicitarPrestamo(_monto: number, _plazoMeses: number): Loan {
    throw new Error("Las cuentas de ahorro no pueden solicitar préstamos directamente");
  }
  
  pagarCuotaPrestamo(_prestamoId: string, _monto: number): boolean {
    throw new Error("Las cuentas de ahorro no manejan préstamos");
  }
  
  consultarPrestamosActivos(): Loan[] {
    throw new Error("Las cuentas de ahorro no manejan préstamos");
  }
  
  // ¡Esto tampoco tiene sentido para una cuenta de ahorro simple!
  invertir(_monto: number, _tipoInversion: string): boolean {
    throw new Error("Las cuentas de ahorro no manejan inversiones");
  }
  
  consultarRendimientos(): number {
    throw new Error("Las cuentas de ahorro no manejan inversiones");
  }
  
  retirarInversion(_inversionId: string): boolean {
    throw new Error("Las cuentas de ahorro no manejan inversiones");
  }
  
  // ¡Una cuenta de ahorro no necesita tarjeta de crédito!
  solicitarTarjetaCredito(): boolean {
    throw new Error("Las cuentas de ahorro no emiten tarjetas de crédito");
  }
  
  consultarLimiteCredito(): number {
    throw new Error("Las cuentas de ahorro no tienen límite de crédito");
  }
  
  ajustarLimiteCredito(_nuevoLimite: number): void {
    throw new Error("Las cuentas de ahorro no tienen límite de crédito");
  }
  
  generarEstadoCuenta(fechaInicio: Date, fechaFin: Date): Transaction[] {
    return this.transacciones.filter(t => 
      t.fecha >= fechaInicio && t.fecha <= fechaFin
    );
  }
  
  calcularInteresesGenerados(): number {
    return this.cuenta.saldo * 0.02; // 2% anual simple
  }
  
  obtenerAnalisisGastos(): Record<string, number> {
    // Implementación simple que no necesita tanta complejidad
    return {};
  }
  
  proyectarSaldoFuturo(_meses: number): number {
    // Implementación simple que no necesita tanta complejidad
    return this.cuenta.saldo;
  }
  
  bloquearCuenta(_razon: string): void {
    this.cuenta.estado = 'bloqueada';
  }
  
  desbloquearCuenta(): void {
    this.cuenta.estado = 'activa';
  }
  
  cambiarPIN(_pinAnterior: string, _pinNuevo: string): boolean {
    // Implementación simplificada
    return true;
  }
}

// Las cuentas corrientes TAMBIÉN se ven obligadas a implementar métodos innecesarios
export class CuentaCorriente implements IAccountOperations {
  private cuenta: Account;
  private transacciones: Transaction[] = [];
  
  constructor(cuenta: Account) {
    this.cuenta = cuenta;
  }
  
  depositar(monto: number): void {
    this.cuenta.saldo += monto;
  }
  
  retirar(monto: number): boolean {
    // Permite sobregiro
    this.cuenta.saldo -= monto;
    return true;
  }
  
  consultarSaldo(): number {
    return this.cuenta.saldo;
  }
  
  transferir(_cuentaDestino: string, monto: number): boolean {
    this.cuenta.saldo -= monto;
    return true;
  }
  
  recibirTransferencia(monto: number): void {
    this.depositar(monto);
  }
  
  // Una cuenta corriente tampoco debería manejar préstamos directamente
  solicitarPrestamo(_monto: number, _plazoMeses: number): Loan {
    throw new Error("Usar el servicio de préstamos del banco");
  }
  
  pagarCuotaPrestamo(_prestamoId: string, monto: number): boolean {
    // Esto sí podría tener sentido, pero mezclamos responsabilidades
    return this.retirar(monto);
  }
  
  consultarPrestamosActivos(): Loan[] {
    throw new Error("Consultar con el servicio de préstamos");
  }
  
  invertir(_monto: number, _tipoInversion: string): boolean {
    throw new Error("Las cuentas corrientes no manejan inversiones");
  }
  
  consultarRendimientos(): number {
    throw new Error("Las cuentas corrientes no generan rendimientos");
  }
  
  retirarInversion(_inversionId: string): boolean {
    throw new Error("Las cuentas corrientes no manejan inversiones");
  }
  
  solicitarTarjetaCredito(): boolean {
    // Esto podría tener sentido, pero no debería estar en la interfaz de cuenta
    return true;
  }
  
  consultarLimiteCredito(): number {
    throw new Error("Consultar con el servicio de tarjetas");
  }
  
  ajustarLimiteCredito(_nuevoLimite: number): void {
    throw new Error("Consultar con el servicio de tarjetas");
  }
  
  generarEstadoCuenta(fechaInicio: Date, fechaFin: Date): Transaction[] {
    return this.transacciones.filter(t => 
      t.fecha >= fechaInicio && t.fecha <= fechaFin
    );
  }
  
  calcularInteresesGenerados(): number {
    return 0; // No genera intereses
  }
  
  obtenerAnalisisGastos(): Record<string, number> {
    const analisis: Record<string, number> = {};
    this.transacciones.forEach(t => {
      if (t.tipo === 'retiro') {
        analisis[t.descripcion] = (analisis[t.descripcion] || 0) + t.monto;
      }
    });
    return analisis;
  }
  
  proyectarSaldoFuturo(_meses: number): number {
    return this.cuenta.saldo;
  }
  
  bloquearCuenta(_razon: string): void {
    this.cuenta.estado = 'bloqueada';
  }
  
  desbloquearCuenta(): void {
    this.cuenta.estado = 'activa';
  }
  
  cambiarPIN(_pinAnterior: string, _pinNuevo: string): boolean {
    return true;
  }
}
