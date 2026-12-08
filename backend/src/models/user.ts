import mongoose, { Schema } from 'mongoose';
import validator from 'validator';

export interface IUserToken {
  token: string;
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  tokens: IUserToken[];
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      minlength: [2, 'Минимальная длина поля "name" - 2'],
      maxlength: [30, 'Максимальная длина поля "name" - 30'],
      default: 'Ё-мое',
    },
    email: {
      type: String,
      required: [true, 'Поле "email" должно быть заполнено'],
      unique: true,
      validate: {
        validator: (v: string) => validator.isEmail(v),
        message: 'Некорректный email',
      },
    },
    password: {
      type: String,
      required: [true, 'Поле "password" должно быть заполнено'],
      minlength: [6, 'Минимальная длина поля "password" - 6'],
      select: false,
    },
    tokens: {
      type: [{ token: String }],
      select: false,
      default: [],
    },
  },
  { versionKey: false },
);

export default mongoose.model<IUser>('user', userSchema);
