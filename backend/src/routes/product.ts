import { Router } from 'express';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product';
import {
  createProductValidator,
  updateProductValidator,
  productIdValidator,
} from '../middlewares/validation';
import auth from '../middlewares/auth';

const productRouter = Router();

productRouter.get('/', getProducts);
productRouter.post('/', auth, createProductValidator, createProduct);
productRouter.patch(
  '/:productId',
  auth,
  productIdValidator,
  updateProductValidator,
  updateProduct,
);
productRouter.delete('/:productId', auth, productIdValidator, deleteProduct);

export default productRouter;
