import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { CashRegister, CashMovement } from './entities/cash-register.entity';

// Services
import { CashRegisterService } from './services/cash-register.service';

// Use Cases
import { OpenCashRegisterUseCase } from './use-cases/open-cash-register.use-case';
import { CloseCashRegisterUseCase } from './use-cases/close-cash-register.use-case';
import { RecordCashMovementUseCase } from './use-cases/record-cash-movement.use-case';
import { GetCashRegistersUseCase } from './use-cases/get-cash-registers.use-case';
import { GetCashRegisterByIdUseCase } from './use-cases/get-cash-register-by-id.use-case';
import { GetCashRegisterAuditUseCase } from './use-cases/get-cash-register-audit.use-case';
import { GetCashMovementsUseCase } from './use-cases/get-cash-movements.use-case';
import { SuspendCashRegisterUseCase } from './use-cases/suspend-cash-register.use-case';
import { ResumeCashRegisterUseCase } from './use-cases/resume-cash-register.use-case';

// Controllers
import { CashRegisterController } from './cash-register.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([CashRegister, CashMovement]),
  ],
  controllers: [CashRegisterController],
  providers: [
    // Services
    CashRegisterService,
    
    // Use Cases
    OpenCashRegisterUseCase,
    CloseCashRegisterUseCase,
    RecordCashMovementUseCase,
    GetCashRegistersUseCase,
    GetCashRegisterByIdUseCase,
    GetCashRegisterAuditUseCase,
    GetCashMovementsUseCase,
    SuspendCashRegisterUseCase,
    ResumeCashRegisterUseCase,
  ],
  exports: [
    SuspendCashRegisterUseCase,
    ResumeCashRegisterUseCase,
  ],
})
export class CashRegisterModule {}