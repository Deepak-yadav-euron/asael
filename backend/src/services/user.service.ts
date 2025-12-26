// import { UserRepository } from "../repositories/user.repository";
// import { NotFoundError } from "../errors/not-found.error";
// import { IUser } from "../models/user.model";

// export class UserService {
//   private readonly userRepository: UserRepository;

//   constructor() {
//     this.userRepository = new UserRepository();
//   }

//   async updateUserSettings(userId: string, settings: Record<string, any>): Promise<IUser> {
//     const updatedUser = await this.userRepository.updateSettings(userId, settings);
//     if (!updatedUser) {
//       throw new NotFoundError("User not found");
//     }
//     return updatedUser;
//   }
// }
