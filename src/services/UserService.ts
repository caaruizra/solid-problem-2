// Servicio para gestión de usuarios
import type { User } from '../models/User';
import { Cliente } from '../models/User';

export class UserService {
  private users: User[] = [];

  crearUsuario(usuario: User): void {
    this.users.push(usuario);
  }

  obtenerUsuario(id: string): User | undefined {
    return this.users.find(user => user.id === id);
  }

  obtenerUsuarioPorEmail(email: string): User | undefined {
    return this.users.find(user => user.email === email);
  }

  actualizarUsuario(id: string, datosActualizados: Partial<User>): boolean {
    const usuario = this.obtenerUsuario(id);
    if (usuario) {
      Object.assign(usuario, datosActualizados);
      return true;
    }
    return false;
  }

  obtenerTodosLosUsuarios(): User[] {
    return this.users;
  }

  // Método para inicializar datos de ejemplo
  inicializarDatosEjemplo(): void {
    const usuario1 = new Cliente(
      '1',
      'Juan',
      'Pérez',
      'juan.perez@email.com',
      '123456789',
      new Date('1990-05-15'),
      'Calle Principal 123',
      'regular'
    );

    const usuario2 = new Cliente(
      '2',
      'María',
      'González',
      'maria.gonzalez@email.com',
      '987654321',
      new Date('1985-08-20'),
      'Avenida Central 456',
      'premium'
    );

    const usuario3 = new Cliente(
      '3',
      'Carlos',
      'Rodríguez',
      'carlos.rodriguez@email.com',
      '555123456',
      new Date('1978-12-10'),
      'Boulevard Norte 789',
      'vip'
    );

    this.users.push(usuario1, usuario2, usuario3);
  }
}

// Singleton
export const userService = new UserService();
