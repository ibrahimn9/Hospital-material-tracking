import type { InstanceOf } from "../models/types";
import type { CompteAttributes } from "../models/Compte";

declare global {
  namespace Express {
    interface Request {
      /** The signed-in account, set by the protect middleware. */
      user?: InstanceOf<CompteAttributes>;
    }
  }
}

export {};
