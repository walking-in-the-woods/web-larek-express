import {
  Request,
  Response,
  NextFunction,
  CookieOptions,
} from 'express';
import { HydratedDocument } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import ms from 'ms';
import config from '../config';
import User, { IUser } from '../models/user';
import UnauthorizedError from '../errors/unauthorized-error';
import NotFoundError from '../errors/not-found-error';

interface IJwtPayload {
  _id: string;
}

interface IAuthBody {
  email: string;
  password: string;
  name?: string;
}

const signExpiry = (value: string): SignOptions['expiresIn'] => (
  value as SignOptions['expiresIn']
);

const buildTokens = (userId: string) => ({
  accessToken: jwt.sign(
    { _id: userId },
    config.JWT_SECRET,
    { expiresIn: signExpiry(config.AUTH_ACCESS_TOKEN_EXPIRY) },
  ),
  refreshToken: jwt.sign(
    { _id: userId },
    config.JWT_SECRET,
    { expiresIn: signExpiry(config.AUTH_REFRESH_TOKEN_EXPIRY) },
  ),
});

const buildRefreshCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  maxAge: ms(config.AUTH_REFRESH_TOKEN_EXPIRY),
  path: '/',
});

const sanitizeUser = (user: IUser) => ({
  email: user.email,
  name: user.name,
});

const sendAuthResponse = (
  res: Response,
  user: IUser,
  accessToken: string,
  refreshToken: string,
  status = 200,
): void => {
  res.cookie('refreshToken', refreshToken, buildRefreshCookieOptions());
  res.status(status).json({
    user: sanitizeUser(user),
    success: true,
    accessToken,
  });
};

const addRefreshToken = async (
  user: HydratedDocument<IUser>,
  refreshToken: string,
): Promise<void> => {
  user.set('tokens', [...(user.tokens || []), { token: refreshToken }]);
  await user.save();
};

const rotateRefreshToken = async (
  user: HydratedDocument<IUser>,
  oldToken: string,
  newToken: string,
): Promise<void> => {
  // Удаляем использованный refresh, чтобы он не оставался валидным
  const remaining = (user.tokens || []).filter((t) => t.token !== oldToken);
  user.set('tokens', [...remaining, { token: newToken }]);
  await user.save();
};

export const register = async (
  req: Request<object, object, IAuthBody>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, email, password } = req.body;
    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password: hash });

    const { accessToken, refreshToken } = buildTokens(String(user._id));
    await addRefreshToken(user, refreshToken);

    sendAuthResponse(res, user, accessToken, refreshToken, 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (
  req: Request<object, object, IAuthBody>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +tokens');
    if (!user) {
      next(new UnauthorizedError('Неправильные почта или пароль'));
      return;
    }

    const matched = await bcrypt.compare(password, user.password);
    if (!matched) {
      next(new UnauthorizedError('Неправильные почта или пароль'));
      return;
    }

    const { accessToken, refreshToken } = buildTokens(String(user._id));
    await addRefreshToken(user, refreshToken);

    sendAuthResponse(res, user, accessToken, refreshToken);
  } catch (err) {
    next(err);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = req.cookies as { refreshToken?: string };

    if (!refreshToken) {
      next(new UnauthorizedError('Необходима авторизация'));
      return;
    }

    let payload: IJwtPayload;
    try {
      payload = jwt.verify(refreshToken, config.JWT_SECRET) as IJwtPayload;
    } catch {
      next(new UnauthorizedError('Необходима авторизация'));
      return;
    }

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) {
      next(new NotFoundError('Пользователь не найден'));
      return;
    }

    user.tokens = (user.tokens || []).filter((t) => t.token !== refreshToken);
    await user.save();

    res.cookie('refreshToken', '', {
      ...buildRefreshCookieOptions(),
      maxAge: 0,
      expires: new Date(0),
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = req.cookies as { refreshToken?: string };

    if (!refreshToken) {
      next(new UnauthorizedError('Необходима авторизация'));
      return;
    }

    let payload: IJwtPayload;
    try {
      payload = jwt.verify(refreshToken, config.JWT_SECRET) as IJwtPayload;
    } catch {
      next(new UnauthorizedError('Не валидный токен'));
      return;
    }

    const user = await User.findById(payload._id).select('+tokens');
    if (!user || !user.tokens?.some((t) => t.token === refreshToken)) {
      next(new UnauthorizedError('Не валидный токен'));
      return;
    }

    const { accessToken, refreshToken: newRefresh } = buildTokens(
      String(user._id),
    );
    await rotateRefreshToken(user, refreshToken, newRefresh);

    sendAuthResponse(res, user, accessToken, newRefresh);
  } catch (err) {
    next(err);
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      next(new UnauthorizedError('Необходима авторизация'));
      return;
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      next(new NotFoundError('Пользователь не найден'));
      return;
    }

    res.json({ user: sanitizeUser(user), success: true });
  } catch (err) {
    next(err);
  }
};
