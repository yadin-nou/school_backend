/*TypeScript only allows properties that the type says exist. 
Express's Request type has body, params, headers and so on, but not userInfo.
At runtime JavaScript lets you add any property to any object, so the code works.
TypeScript doesn't, because it checks against the type,
and the declaration adds your property to that type:

typeof getUserByFilter   →  the function itself, as a type
ReturnType<...>          →  Promise<UserDocument | null>
Awaited<...>             →  UserDocument | null
NonNullable<...>         →  UserDocument

So AuthUser means "a user document that really exists". It's the type of user after your if (user?._id) check passes, which is the value you put into req.userInfo.

An everyday comparison: you order a parcel (the function). 
The tracking page says "a box, or nothing, will arrive later" (Promise<Box | null>). 
You wait for it (Awaited), then you decide to only care about the case where a box actually arrived (NonNullable).
 AuthUser is that box.
*/

import type { getUserByFilter } from "../models/userModel.js";
type AuthUser = NonNullable<Awaited<ReturnType<typeof getUserByFilter>>>;

declare global {
  namespace Express {
    interface Request {
      userInfo?: AuthUser;
    }
  }
}

export {};
