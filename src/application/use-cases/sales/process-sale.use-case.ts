import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { Sale, PaymentMethod } from '../../../domain/entities/sale';
import { SaleRepository } from '../../../domain/repositories/sale.repository';
import { ProductRepository } from '../../../domain/repositories/product.repository.interface';
import { SALE_REPOSITORY, PRODUCT_REPOSITORY } from '../../../domain/tokens';
import { ApplyDiscountDto, ProcessPaymentDto } from '../../dtos/sales/sale.dto';

@Injectable()
export class ApplyDiscountUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(saleId: number, dto: ApplyDiscountDto): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (sale.status !== 'pending') {
        throw new BadRequestException('Cannot apply discount to a non-pending sale');
      }

      if (sale.isEmpty()) {
        throw new BadRequestException('Cannot apply discount to an empty sale');
      }

      // Apply discount
      sale.applyDiscount(dto.amount, dto.percentage);

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error applying discount: ${error.message}`);
    }
  }
}

@Injectable()
export class RemoveDiscountUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(saleId: number): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (sale.status !== 'pending') {
        throw new BadRequestException('Cannot remove discount from a non-pending sale');
      }

      // Remove discount
      sale.removeDiscount();

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error removing discount: ${error.message}`);
    }
  }
}

@Injectable()
export class ProcessSalePaymentUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(saleId: number, dto: ProcessPaymentDto): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (sale.status !== 'pending') {
        throw new BadRequestException('Cannot process payment for a non-pending sale');
      }

      if (sale.isEmpty()) {
        throw new BadRequestException('Cannot process payment for an empty sale');
      }

      // Process payment
      const success = sale.processPayment(dto.paymentMethod, dto.amountPaid);
      if (!success) {
        throw new BadRequestException('Insufficient payment amount');
      }

      // Update product stock for each item
      for (const item of sale.saleItems) {
        const product = await this.productRepository.findById(item.productId);
        if (product) {
          const newStock = product.stock - item.quantity;
          await this.productRepository.updateStock(product.id, newStock);
        }
      }

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error processing payment: ${error.message}`);
    }
  }
}

@Injectable()
export class CancelSaleUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(saleId: number): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (!sale.canBeCancelled()) {
        throw new BadRequestException('Sale cannot be cancelled');
      }

      // Cancel sale
      const success = sale.cancel();
      if (!success) {
        throw new BadRequestException('Error cancelling sale');
      }

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error cancelling sale: ${error.message}`);
    }
  }
}

@Injectable()
export class RefundSaleUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(saleId: number): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (!sale.canBeRefunded()) {
        throw new BadRequestException('Sale cannot be refunded');
      }

      // Restore product stock
      for (const item of sale.saleItems) {
        const product = await this.productRepository.findById(item.productId);
        if (product) {
          const newStock = product.stock + item.quantity;
          await this.productRepository.updateStock(product.id, newStock);
        }
      }

      // Refund sale
      const success = sale.refund();
      if (!success) {
        throw new BadRequestException('Error refunding sale');
      }

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error refunding sale: ${error.message}`);
    }
  }
}