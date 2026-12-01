
import UserModel, { type IUser } from "../models/user.model";

export const findUserByEmail = async (
  email: string,
  includePassword: boolean = false
): Promise<IUser | null> => {
  const query = UserModel.findOne({ email });

  if (includePassword) {
    query.select("+password");
  }

  return await query;
};

export const createUser = async (
  userData: Partial<IUser>
): Promise<IUser> => {
  return await UserModel.create(userData);
};
