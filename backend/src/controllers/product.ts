import { Request, Response, NextFunction } from 'express';
import fs from 'fs/promises';
import path from 'path';
import Product, { IProduct } from '../models/product';
import config from '../config';
import NotFoundError from '../errors/not-found-error';

type ProductBody = Omit<IProduct, '_id'>;
type ProductUpdate = Partial<ProductBody>;

const moveImageFromTemp = async (fileName: string): Promise<void> => {
  const base = path.basename(fileName);
  const src = path.join(config.TEMP_PATH, base);
  const dest = path.join(config.PUBLIC_PATH, fileName);

  try {
    await fs.access(src);
    await fs.copyFile(src, dest);
    await fs.unlink(src);
  } catch {
    // файла во временной папке нет — считаем, что картинка уже на месте
  }
};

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
    const { body } = req;
    if (body.image?.fileName) {
      await moveImageFromTemp(body.image.fileName);
    }
    const product = await Product.create(body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (
  req: Request<{ productId: string }, object, ProductUpdate>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { productId } = req.params;
    const { body } = req;

    if (body.image?.fileName) {
      await moveImageFromTemp(body.image.fileName);
    }

    const product = await Product.findByIdAndUpdate(productId, body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      next(new NotFoundError('Нет товара по заданному id'));
      return;
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (
  req: Request<{ productId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const product = await Product.findByIdAndDelete(req.params.productId);

    if (!product) {
      next(new NotFoundError('Нет товара по заданному id'));
      return;
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
};
