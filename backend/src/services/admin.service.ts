
import bcrypt from "bcrypt";
import { createUser, findUserByEmail } from "../repositories/user.repository";

interface CreateMechanicData {
  username: string;
  email: string;
  password: string;
  mobilenumber: string;
}

export const createMechanicService = async (
  userData: CreateMechanicData
) => {
  const { username, email, password, mobilenumber } = userData;

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const mechanic = await createUser({
    username,
    email,
    password: hashedPassword,
    mobilenumber,
    role: "MECHANIC",
  });

  return {
    id: mechanic._id,
    username: mechanic.username,
    email: mechanic.email,
    mobilenumber: mechanic.mobilenumber,
    role: mechanic.role,
  };
};
