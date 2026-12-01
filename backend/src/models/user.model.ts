
import mongoose, { Schema, Document } from "mongoose";

export type UserRole =
  | "SUPER_ADMIN"
  | "SERVICE_CENTER_ADMIN"
  | "MECHANIC"
  | "CUSTOMER";

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  mobilenumber: string;
  role: UserRole;
  isBlocked: boolean;
  is_verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    mobilenumber: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      enum: [
        "SUPER_ADMIN",
        "SERVICE_CENTER_ADMIN",
        "MECHANIC",
        "CUSTOMER",
      ],
      default: "CUSTOMER",
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },

    is_verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const UserModel = mongoose.model<IUser>("User", userSchema);

export default UserModel;
