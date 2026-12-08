import { Request, Response, NextFunction } from 'express';
import { faker } from '@faker-js/faker';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { items, total } = req.body as { items: string[]; total: number };

    const products = await Product.find({ _id: { $in: items } });

    if (products.length !== items.length) {
      const foundIds = products.map((p) => String(p._id));
      const missingId = items.find((id) => !foundIds.includes(id));
      next(new BadRequestError(`Товар с id ${missingId} не найден`));
      return;
    }

    const notForSale = products.find((p) => p.price === null);
    if (notForSale) {
      next(new BadRequestError(`Товар с id ${notForSale._id} не продается`));
      return;
    }

    const calculatedTotal = products.reduce(
      (sum, p) => sum + (p.price as number),
      0,
    );
    if (calculatedTotal !== total) {
      next(new BadRequestError('Неверная сумма заказа'));
      return;
    }

    res.json({ id: faker.string.uuid(), total });
  } catch (err) {
    next(err);
  }
};

export default createOrder;
