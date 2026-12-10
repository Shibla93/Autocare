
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
export const findMechanics = async (): Promise<IUser[]> => {
  return await UserModel.find({ role: "MECHANIC", isBlocked: false })
    .select("username email mobilenumber")
    .sort({ createdAt: -1 });
};

export const findMechanicById = async (
  mechanicId: string
): Promise<IUser | null> => {
  return await UserModel.findOne({
    _id: mechanicId,
    role: "MECHANIC",
    isBlocked: false,
  });
};
