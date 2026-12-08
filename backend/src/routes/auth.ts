import { Router } from 'express';
import {
  login,
  register,
  logout,
  refreshAccessToken,
  getCurrentUser,
} from '../controllers/auth';
import auth from '../middlewares/auth';
import { loginValidator, registerValidator } from '../middlewares/validation';

const authRouter = Router();

authRouter.post('/login', loginValidator, login);
authRouter.post('/register', registerValidator, register);
authRouter.get('/token', refreshAccessToken);
authRouter.get('/logout', logout);
authRouter.get('/user', auth, getCurrentUser);

export default authRouter;
