import { Request, Response, NextFunction } from 'express';
import Product, { IProduct } from '../models/product';

type ProductBody = Omit<IProduct, '_id'>;

export const getProducts = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const items = await Product.find({});
    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (
  req: Request<object, object, ProductBody>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};
