import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Product, ProductDocument } from "./schemas/product.schema";

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  // uses of compound index
  findTopByCategory(category: string, limit = 10): Promise<ProductDocument[]> {
    return this.productModel.find({ category }).sort({ price: -1 }).limit(limit).exec();
  }

  // explain() for findTopByCategory()
  explainFindTopByCategory(category: string, limit = 10): Promise<unknown> {
    return this.productModel
      .find({ category })
      .sort({ price: -1 })
      .limit(limit)
      .explain("executionStats");
  }

  // getIndexes()
  listIndexes(): Promise<unknown[]> {
    return this.productModel.collection.listIndexes().toArray();
  }

  // delete index by index name
  dropIndex(indexName: string): Promise<unknown> {
    return this.productModel.collection.dropIndex(indexName);
  }
}
