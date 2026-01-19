import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { Sale } from '../../../domain/entities/sale';
import { SaleItem } from '../../../domain/entities/sale-item';
import { SaleRepository } from '../../../domain/repositories/sale.repository';
import { ProductRepository } from '../../../domain/repositories/product.repository.interface';
import { SALE_REPOSITORY, PRODUCT_REPOSITORY } from '../../../domain/tokens';
import { CreateSaleDto, AddSaleItemDto } from '../../dtos/sales/sale.dto';

@Injectable()
export class CreateSaleUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(dto: CreateSaleDto, userId: number): Promise<Sale> {
    try {
      const sale = Sale.create(
        userId,
        dto.customerId,
        dto.customerName,
        dto.customerEmail,
        dto.notes,
      );

      return await this.saleRepository.create(sale);
    } catch (error) {
      throw new BadRequestException(`Error creating sale: ${error.message}`);
    }
  }
}

@Injectable()
export class AddSaleItemUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(saleId: number, dto: AddSaleItemDto): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (sale.status !== 'pending') {
        throw new BadRequestException('Cannot add items to a non-pending sale');
      }

      // Find the product
      const product = await this.productRepository.findById(dto.productId);
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      if (!product.is_active) {
        throw new BadRequestException('Product is not active');
      }

      // Check stock
      if (product.stock < dto.quantity) {
        throw new BadRequestException(
          `Insufficient stock. Available: ${product.stock}, Requested: ${dto.quantity}`,
        );
      }

      // Use custom price if provided, otherwise use product price
      const unitPrice = dto.unitPrice !== undefined ? dto.unitPrice : product.sale_price;

      // Create sale item
      const saleItem = SaleItem.create(
        saleId,
        product.id!,
        product.name,
        product.sku || 'N/A',
        dto.quantity,
        unitPrice,
      );

      // Add item to sale
      sale.addItem(saleItem);

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error adding item to sale: ${error.message}`);
    }
  }
}

@Injectable()
export class RemoveSaleItemUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(saleId: number, productId: number): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (sale.status !== 'pending') {
        throw new BadRequestException('Cannot remove items from a non-pending sale');
      }

      // Remove item from sale
      const success = sale.removeItem(productId);
      if (!success) {
        throw new NotFoundException('Item not found in sale');
      }

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error removing item from sale: ${error.message}`);
    }
  }
}

@Injectable()
export class UpdateSaleItemQuantityUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(saleId: number, productId: number, quantity: number): Promise<Sale> {
    try {
      // Find the sale
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        throw new NotFoundException('Sale not found');
      }

      if (sale.status !== 'pending') {
        throw new BadRequestException('Cannot update items in a non-pending sale');
      }

      // Check if item exists in sale
      const item = sale.saleItems.find(item => item.productId === productId);
      if (!item) {
        throw new NotFoundException('Item not found in sale');
      }

      // Check stock
      const product = await this.productRepository.findById(productId);
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      if (product.stock < quantity) {
        throw new BadRequestException(
          `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`,
        );
      }

      // Update quantity
      const success = sale.updateItemQuantity(productId, quantity);
      if (!success) {
        throw new BadRequestException('Error updating item quantity');
      }

      // Update sale
      return await this.saleRepository.update(sale);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error updating item quantity: ${error.message}`);
    }
  }
}