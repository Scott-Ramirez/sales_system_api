import { Injectable } from '@nestjs/common';

// Nota: En una implementación real, aquí se podría:
// - Invalidar tokens en una blacklist (Redis)
// - Eliminar refresh tokens de base de datos
// - Notificar a otros servicios del logout
// - Registrar el evento de logout en auditoría

@Injectable()
export class LogoutUseCase {
  async execute(userId: number): Promise<{ message: string }> {
    // Por ahora, simplemente retornamos un mensaje de éxito
    // En el futuro se puede implementar:
    // - Blacklist de tokens
    // - Limpieza de sesiones
    // - Logs de auditoría
    
    return { message: 'Logout exitoso' };
  }
}