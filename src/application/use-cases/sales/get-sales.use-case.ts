import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Sale } from '../../../domain/entities/sale';
import { SaleRepository, SaleFilters, SalePagination, SaleSummary, TopProduct } from '../../../domain/repositories/sale.repository';
import { SALE_REPOSITORY } from '../../../domain/tokens';
import { SaleFiltersDto, SalesReportDto, TopProductsDto, ProductSalesReportDto, UserSalesReportDto } from '../../dtos/sales/sale-filters.dto';

@Injectable()
export class GetSalesUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(dto: SaleFiltersDto): Promise<{ sales: Sale[]; total: number }> {
    const filters: SaleFilters = {
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      status: dto.status,
      userId: dto.userId,
      customerId: dto.customerId,
      customerName: dto.customerName,
      saleNumber: dto.saleNumber,
      paymentMethod: dto.paymentMethod,
      minAmount: dto.minAmount,
      maxAmount: dto.maxAmount,
    };

    const pagination: SalePagination = {
      page: dto.page || 1,
      limit: dto.limit || 10,
    };

    return await this.saleRepository.findAll(filters, pagination);
  }
}

@Injectable()
export class GetSaleByIdUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(id: number): Promise<Sale> {
    const sale = await this.saleRepository.findById(id);
    if (!sale) {
      throw new NotFoundException('Sale not found');
    }
    return sale;
  }
}

@Injectable()
export class GetSaleBySaleNumberUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(saleNumber: string): Promise<Sale> {
    const sale = await this.saleRepository.findBySaleNumber(saleNumber);
    if (!sale) {
      throw new NotFoundException('Sale not found');
    }
    return sale;
  }
}

@Injectable()
export class GetSalesByDateRangeUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(startDate: Date, endDate: Date): Promise<Sale[]> {
    return await this.saleRepository.findByDateRange(startDate, endDate);
  }
}

@Injectable()
export class GetSalesByCustomerUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(customerId: number): Promise<Sale[]> {
    return await this.saleRepository.findByCustomer(customerId);
  }
}

@Injectable()
export class GetSalesByUserUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(userId: number): Promise<Sale[]> {
    return await this.saleRepository.findByUser(userId);
  }
}

@Injectable()
export class GetSalesSummaryUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(startDate?: Date, endDate?: Date): Promise<SaleSummary> {
    return await this.saleRepository.getSalesSummary(startDate, endDate);
  }
}

@Injectable()
export class GetTopProductsUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(dto: TopProductsDto): Promise<TopProduct[]> {
    const startDate = dto.startDate ? new Date(dto.startDate) : undefined;
    const endDate = dto.endDate ? new Date(dto.endDate) : undefined;
    return await this.saleRepository.getTopProducts(startDate, endDate, dto.limit);
  }
}

@Injectable()
export class GetDailySalesUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(date: Date): Promise<Sale[]> {
    return await this.saleRepository.getDailySales(date);
  }
}

@Injectable()
export class GetMonthlySalesUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(year: number, month: number): Promise<Sale[]> {
    return await this.saleRepository.getMonthlySales(year, month);
  }
}

@Injectable()
export class GetSalesReportUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(dto: SalesReportDto): Promise<Sale[]> {
    const filters: SaleFilters = {
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      status: dto.status,
      userId: dto.userId,
      customerId: dto.customerId,
      paymentMethod: dto.paymentMethod,
    };

    return await this.saleRepository.getSalesReport(filters);
  }
}

@Injectable()
export class GetProductSalesReportUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(dto: ProductSalesReportDto): Promise<Sale[]> {
    const startDate = dto.startDate ? new Date(dto.startDate) : undefined;
    const endDate = dto.endDate ? new Date(dto.endDate) : undefined;
    
    return await this.saleRepository.getProductSalesReport(dto.productId, startDate, endDate);
  }
}

@Injectable()
export class GetUserSalesReportUseCase {
  constructor(
    @Inject(SALE_REPOSITORY)
    private readonly saleRepository: SaleRepository,
  ) {}

  async execute(dto: UserSalesReportDto): Promise<Sale[]> {
    const startDate = dto.startDate ? new Date(dto.startDate) : undefined;
    const endDate = dto.endDate ? new Date(dto.endDate) : undefined;
    
    return await this.saleRepository.getUserSalesReport(dto.userId, startDate, endDate);
  }
}