import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Product, ProductDocument } from "./schemas/product.schema";

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private readonly productModel: Model<ProductDocument>) {}

  // Mongosh equivalent:
  //   db.products.find(
  //     { $and: [
  //       { price: { $gte: 100, $lte: 1000 } },
  //       { category: { $in: ["electronics", "appliances"] } }
  //     ]},
  //     { name: 1, price: 1, _id: 0 }
  //   ).sort({ price: -1 }).limit(5)
  //
  // Demonstrates: $and, $gte, $lte, $in, projection, sort(), limit().
  findInPriceRangeByCategories(
    minPrice: number,
    maxPrice: number,
    categories: string[],
    limit = 5,
  ): Promise<Array<Pick<Product, "name" | "price">>> {
    return this.productModel
      .find(
        {
          $and: [
            { price: { $gte: minPrice, $lte: maxPrice } },
            { category: { $in: categories } },
          ],
        },
        { name: 1, price: 1, _id: 0 },
      )
      .sort({ price: -1 })
      .limit(limit)
      .lean()
      .exec();
  }

  // Mongosh equivalent: db.products.insertMany([...])
  insertMany(products: Array<Partial<Product>>): Promise<ProductDocument[]> {
    return this.productModel.insertMany(products);
  }

  // Mongosh equivalent: db.products.countDocuments({ category })
  countByCategory(category: string): Promise<number> {
    return this.productModel.countDocuments({ category }).exec();
  }

  // Mongosh equivalent: db.products.deleteMany({})
  deleteAll(): Promise<{ deletedCount: number }> {
    return this.productModel.deleteMany({}).exec();
  }
}
