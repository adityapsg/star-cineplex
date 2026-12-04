
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing.");
}

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    email: string;
  };
}

// Required authentication
export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
    return;
  }

  const token = authorization.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET!) as {
      userId: number;
      email: string;
    };

    if (
      !Number.isInteger(decoded.userId) ||
      decoded.userId <= 0
    ) {
      throw new Error("Invalid token.");
    }

    req.user = decoded;
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
    });
  }
}

// Optional authentication: guests can still book.
export function optionalAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authorization = req.headers.authorization;

  if (!authorization) {
    next();
    return;
  }

  if (!authorization.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Invalid authorization header.",
    });
    return;
  }

  const token = authorization.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET!) as {
      userId: number;
      email: string;
    };

    if (
      !Number.isInteger(decoded.userId) ||
      decoded.userId <= 0
    ) {
      throw new Error("Invalid token.");
    }

    req.user = decoded;
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
    });
  }
}
