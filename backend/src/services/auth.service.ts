
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  findUserByEmail,
  createUser,
} from "../repositories/user.repository";

interface RegisterUserData {
  username: string;
  email: string;
  password: string;
  mobilenumber: string;
}

export const registerUser = async (userData: RegisterUserData) => {
  const { username, email, password, mobilenumber } = userData;

  // Check whether email already exists
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new Error("Email already registered");
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Save new user to MongoDB
  const newUser = await createUser({
    username,
    email,
    password: hashedPassword,
    mobilenumber,
    role: "CUSTOMER",
  });

  // Return safe user details
  return {
    id: newUser._id,
    username: newUser.username,
    email: newUser.email,
    mobilenumber: newUser.mobilenumber,
    role: newUser.role,
  };
};

interface LoginUserData {
  email: string;
  password: string;
}


export const loginUser = async (
  userData: LoginUserData
) => {
  const { email, password } = userData;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    throw new Error("Invalid email or password");
  }

  const user = await findUserByEmail(
    email.trim().toLowerCase(),
    true
  );

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  
  if (user.isBlocked) {
    throw new Error("Account is blocked");
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    {
      userId: String(user._id),
      role: user.role,
    },
    jwtSecret,
    { expiresIn: "1d" }
  );

  return {
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  };

};
