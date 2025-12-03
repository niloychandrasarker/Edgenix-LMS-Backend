import { Request } from "express";
import { IUser } from "../models/user.model"; // Assuming IUser interface is defined here

declare global {
  namespace Express {
    interface Request {
      user?: IUser
    }
  }
}