import { Request, Response, NextFunction } from "express";

import ErrorHandler from "../utils/ErrorHandler";
import jwt, { JwtPayload } from "jsonwebtoken";
import { redis } from "../utils/redis";
import { CatchAsyncError } from "./catchAsyncError";

export const isAuthenticated = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    // 1. Get Token from Cookies
    const access_token = req.cookies.accessToken as string;

    // 2. Check for Token Existence
    if (!access_token) {
        return next(new ErrorHandler("Please login to access this resource", 400));
    }

    // 3. Verify Token
    const decoded = jwt.verify(access_token, process.env.ACCESS_TOKEN as string) as JwtPayload;

    if (!decoded) {
        return next(new ErrorHandler("access token is not valid", 400));
    }

    // 4. Retrieve User Session from Redis
    const user = await redis.get(decoded.id);

    if (!user) {
        return next(new ErrorHandler("user not found", 400));
    }

    // 5. Attach User to Request Object
    req.user = JSON.parse(user);

    next();
});

// validate user role
export const authorizeRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user?.role || '')) { 
      return next(new ErrorHandler(`Role: ${req.user?.role} is not allowed to access this resource`, 403));
    }
    next();
  };
};