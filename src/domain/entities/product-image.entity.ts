export class ProductImage {
  constructor(
    public readonly id: number,
    public readonly product_id: number,
    public readonly image_path: string,
    public readonly image_url: string,
    public readonly is_primary: boolean,
    public readonly sort_order: number,
    public readonly file_size: number | null,
    public readonly mime_type: string | null,
    public readonly created_at: Date,
  ) {}

  static create(data: {
    product_id: number;
    image_path: string;
    image_url: string;
    is_primary?: boolean;
    sort_order?: number;
    file_size?: number;
    mime_type?: string;
  }) {
    return new ProductImage(
      0,
      data.product_id,
      data.image_path,
      data.image_url,
      data.is_primary || false,
      data.sort_order || 0,
      data.file_size || null,
      data.mime_type || null,
      new Date(),
    );
  }
}