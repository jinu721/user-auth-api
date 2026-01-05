import { RegisterDTO, UpdateProfileDTO, UserResponseDTO, UserStatus } from '@/interfaces/dtos/AuthDTO';

export interface IUserRepository {
  create(userData: RegisterDTO): Promise<UserResponseDTO>;
  findById(id: string): Promise<UserResponseDTO | null>;
  findByEmail(email: string): Promise<UserResponseDTO | null>;
  update(id: string, updateData: UpdateProfileDTO): Promise<UserResponseDTO | null>;
  updateStatus(id: string, status: UserStatus): Promise<UserResponseDTO | null>;
  updatePassword(id: string, hashedPassword: string): Promise<boolean>;
  updateLastLogin(id: string): Promise<boolean>;
  verifyEmail(id: string): Promise<boolean>;
  delete(id: string): Promise<boolean>;
  findAll(page: number, limit: number): Promise<{
    users: UserResponseDTO[];
    total: number;
    totalPages: number;
  }>;
}