import { useState, useEffect } from 'react'
import './App.css'
import { userService } from './services/UserService';
import { AccountService } from './services/AccountService';
import { LoanService } from './services/LoanService';
import { CuentaBancaria } from './models/Account';
import { Transaccion } from './models/Transaction';
import { Prestamo, type Loan } from './models/Loan';
import type { User } from './models/User';


function App() {
  const [accountService] = useState(new AccountService());
  const [loanService] = useState(new LoanService());
  const [usuarioActual, setUsuarioActual] = useState<User | null>(null);
  const [vistaActual, setVistaActual] = useState<'dashboard' | 'transferir' | 'prestamos'>('dashboard');

  // Estados para transferencias
  const [cuentaOrigen, setCuentaOrigen] = useState('');
  const [cuentaDestino, setCuentaDestino] = useState('');
  const [montoTransferencia, setMontoTransferencia] = useState('');
  const [mensajeTransferencia, setMensajeTransferencia] = useState('');

  // Estados para préstamos
  const [cuentaIdPrestamo, setCuentaIdPrestamo] = useState('');
  const [montoPrestamo, setMontoPrestamo] = useState('');
  const [plazoPrestamo, setPlazoPrestamo] = useState('12');
  const [mensajePrestamo, setMensajePrestamo] = useState('');
  const [prestamos, setPrestamos] = useState<Loan[]>([]);

  // Inicializar datos de ejemplo
  useEffect(() => {
    userService.inicializarDatosEjemplo();
    const usuario = userService.obtenerUsuario('1');
    
    if (usuario) {
      setUsuarioActual(usuario);
      
      // Crear cuentas de ejemplo
      const cuentaAhorro = new CuentaBancaria('c1', '1234-5678-9012-3456', usuario.id, 'ahorro', 5000);
      const cuentaCorriente = new CuentaBancaria('c2', '9876-5432-1098-7654', usuario.id, 'corriente', 2500);
      const cuentaInversion = new CuentaBancaria('c3', '1111-2222-3333-4444', usuario.id, 'inversion', 15000);
      
      accountService.crearCuenta(cuentaAhorro);
      accountService.crearCuenta(cuentaCorriente);
      accountService.crearCuenta(cuentaInversion);

      // Crear algunas transacciones de ejemplo
      const trans1 = new Transaccion('t1', 'c1', 'deposito', 1000, 'Depósito inicial');
      const trans2 = new Transaccion('t2', 'c2', 'retiro', 500, 'Retiro cajero');
      accountService.procesarTransaccion(trans1, cuentaAhorro);
      accountService.procesarTransaccion(trans2, cuentaCorriente);
    }
  }, [accountService]);

  // Cargar préstamos cuando se cambia a la vista de préstamos
  useEffect(() => {
    if (vistaActual === 'prestamos' && usuarioActual) {
      setPrestamos(loanService.obtenerPrestamosPorUsuario(usuarioActual.id));
    }
  }, [vistaActual, usuarioActual, loanService]);

  const formatearMoneda = (monto: number): string => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'USD'
    }).format(monto);
  };

  const renderDashboard = () => {
    if (!usuarioActual) return null;

    const cuentas = accountService.obtenerCuentasPorUsuario(usuarioActual.id);
    const saldoTotal = cuentas.reduce((sum, cuenta) => sum + cuenta.saldo, 0);

    return (
      <div className="dashboard">
        <div className="header-section">
          <h1>Bienvenido, {usuarioActual.nombre} {usuarioActual.apellido}</h1>
          <p className="subtitle">Cliente {usuarioActual.tipoCliente.toUpperCase()}</p>
        </div>

        <div className="saldo-total-card">
          <h2>Saldo Total</h2>
          <p className="amount-large">{formatearMoneda(saldoTotal)}</p>
          <p className="cuenta-count">{cuentas.length} cuenta(s) activa(s)</p>
        </div>

        <h2>Mis Cuentas</h2>
        <div className="cuentas-grid">
          {cuentas.map(cuenta => (
            <div key={cuenta.id} className="cuenta-card">
              <div className="cuenta-header">
                <span className="cuenta-icono">
                  {cuenta.tipo === 'ahorro' ? '💰' : cuenta.tipo === 'corriente' ? '💳' : '📈'}
                </span>
                <span className={`estado-badge ${cuenta.estado}`}>
                  {cuenta.estado.toUpperCase()}
                </span>
              </div>
              <h3>Cuenta {cuenta.tipo}</h3>
              <p className="cuenta-numero">{cuenta.numeroCuenta}</p>
              <div className="saldo-section">
                <p className="label">Saldo Disponible</p>
                <p className="amount">{formatearMoneda(cuenta.saldo)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="acciones-grid">
          <button className="accion-btn transferir" onClick={() => setVistaActual('transferir')}>
            <h3>📤 Transferir</h3>
            <p>Enviar dinero</p>
          </button>
          <button className="accion-btn prestamos" onClick={() => setVistaActual('prestamos')}>
            <h3>💵 Préstamos</h3>
            <p>Solicitar préstamo</p>
          </button>
        </div>
      </div>
    );
  };

  const renderTransferir = () => {
    const realizarTransferencia = (e: React.FormEvent) => {
      e.preventDefault();
      
      const origen = accountService.obtenerCuenta(cuentaOrigen);
      const destino = accountService.obtenerCuenta(cuentaDestino);

      if (!origen || !destino) {
        setMensajeTransferencia('Cuenta no encontrada');
        return;
      }

      const montoNum = parseFloat(montoTransferencia);
      const transaccion = new Transaccion(
        Date.now().toString(),
        origen.id,
        'transferencia',
        montoNum,
        'Transferencia bancaria',
        destino.id
      );

      const exito = accountService.procesarTransaccion(transaccion, origen, destino);
      setMensajeTransferencia(exito ? '✅ Transferencia exitosa' : '❌ Transferencia fallida');
      if (exito) {
        setMontoTransferencia('');
      }
    };

    const cuentas = usuarioActual ? accountService.obtenerCuentasPorUsuario(usuarioActual.id) : [];

    return (
      <div className="transferir-section">
        <button className="btn-volver" onClick={() => setVistaActual('dashboard')}>← Volver</button>
        <h1>💸 Realizar Transferencia</h1>
        
        <form onSubmit={realizarTransferencia} className="formulario">
          <div className="form-group">
            <label>Cuenta de Origen</label>
            <select value={cuentaOrigen} onChange={(e) => setCuentaOrigen(e.target.value)} required>
              <option value="">Seleccionar cuenta</option>
              {cuentas.map(cuenta => (
                <option key={cuenta.id} value={cuenta.id}>
                  {cuenta.numeroCuenta} - {cuenta.tipo} ({formatearMoneda(cuenta.saldo)})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Cuenta Destino</label>
            <select value={cuentaDestino} onChange={(e) => setCuentaDestino(e.target.value)} required>
              <option value="">Seleccionar cuenta</option>
              {cuentas.filter(c => c.id !== cuentaOrigen).map(cuenta => (
                <option key={cuenta.id} value={cuenta.id}>
                  {cuenta.numeroCuenta} - {cuenta.tipo}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Monto</label>
            <input
              type="number"
              value={montoTransferencia}
              onChange={(e) => setMontoTransferencia(e.target.value)}
              placeholder="0.00"
              step="0.01"
              required
            />
          </div>

          {mensajeTransferencia && <div className="mensaje">{mensajeTransferencia}</div>}

          <button type="submit" className="btn-submit">Transferir</button>
        </form>
      </div>
    );
  };

  const renderPrestamos = () => {
    const solicitarPrestamo = (e: React.FormEvent) => {
      e.preventDefault();

      const cuenta = accountService.obtenerCuenta(cuentaIdPrestamo);
      if (!cuenta || !usuarioActual) {
        setMensajePrestamo('❌ Seleccione una cuenta válida');
        return;
      }

      const montoNum = parseFloat(montoPrestamo);
      const plazoNum = parseInt(plazoPrestamo);
      const tasa = loanService.calcularTasaInteres(usuarioActual, montoNum, plazoNum);
      
      const prestamo = new Prestamo(
        Date.now().toString(),
        usuarioActual.id,
        cuenta.id,
        montoNum,
        tasa,
        plazoNum
      );

      loanService.solicitarPrestamo(prestamo);
      const aprobado = loanService.evaluarSolicitud(prestamo, usuarioActual, cuenta);

      if (aprobado) {
        setMensajePrestamo(`✅ ¡Préstamo aprobado! Monto: ${formatearMoneda(prestamo.montoAprobado)}, Tasa: ${prestamo.tasaInteres}%`);
        setPrestamos([...prestamos, prestamo]);
        setMontoPrestamo('');
      } else {
        setMensajePrestamo('❌ Préstamo rechazado. No cumple con los requisitos.');
      }
    };

    const cuentas = usuarioActual ? accountService.obtenerCuentasPorUsuario(usuarioActual.id) : [];

    return (
      <div className="prestamos-section">
        <button className="btn-volver" onClick={() => setVistaActual('dashboard')}>← Volver</button>
        <h1>💵 Préstamos</h1>
        
        <form onSubmit={solicitarPrestamo} className="formulario">
          <div className="form-group">
            <label>Cuenta para Depósito</label>
            <select value={cuentaIdPrestamo} onChange={(e) => setCuentaIdPrestamo(e.target.value)} required>
              <option value="">Seleccionar cuenta</option>
              {cuentas.map(cuenta => (
                <option key={cuenta.id} value={cuenta.id}>
                  {cuenta.numeroCuenta} - {cuenta.tipo}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Monto Solicitado</label>
            <input
              type="number"
              value={montoPrestamo}
              onChange={(e) => setMontoPrestamo(e.target.value)}
              placeholder="Ej: 10000"
              step="100"
              required
            />
          </div>

          <div className="form-group">
            <label>Plazo (meses)</label>
            <select value={plazoPrestamo} onChange={(e) => setPlazoPrestamo(e.target.value)} required>
              <option value="6">6 meses</option>
              <option value="12">12 meses</option>
              <option value="24">24 meses</option>
              <option value="36">36 meses</option>
            </select>
          </div>

          {mensajePrestamo && <div className="mensaje">{mensajePrestamo}</div>}

          <button type="submit" className="btn-submit">Solicitar Préstamo</button>
        </form>

        <h2 style={{ marginTop: '40px' }}>Mis Préstamos</h2>
        <div className="prestamos-grid">
          {prestamos.map(prestamo => (
            <div key={prestamo.id} className="prestamo-card">
              <div className="prestamo-header">
                <h3>Préstamo #{prestamo.id.substring(0, 8)}</h3>
                <span className={`estado-badge ${prestamo.estado}`}>
                  {prestamo.estado.toUpperCase()}
                </span>
              </div>
              <div className="prestamo-detalles">
                <div className="detalle-item">
                  <span className="label">Monto Aprobado</span>
                  <span className="value">{formatearMoneda(prestamo.montoAprobado)}</span>
                </div>
                <div className="detalle-item">
                  <span className="label">Tasa de Interés</span>
                  <span className="value">{prestamo.tasaInteres}%</span>
                </div>
                <div className="detalle-item">
                  <span className="label">Cuota Mensual</span>
                  <span className="value">{formatearMoneda(prestamo.cuotaMensual)}</span>
                </div>
                <div className="detalle-item">
                  <span className="label">Saldo Pendiente</span>
                  <span className="value error">{formatearMoneda(prestamo.saldoPendiente)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="app">
      <nav className="navbar">
        <h1>🏦 Banco Digital</h1>
        {usuarioActual && (
          <div className="user-info">
            <span>{usuarioActual.email}</span>
          </div>
        )}
      </nav>

      <main className="main-content">
        {vistaActual === 'dashboard' && renderDashboard()}
        {vistaActual === 'transferir' && renderTransferir()}
        {vistaActual === 'prestamos' && renderPrestamos()}
      </main>
    </div>
  )
}

export default App
