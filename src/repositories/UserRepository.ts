import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import { RegisterDTO, UpdateProfileDTO, UserResponseDTO, UserStatus } from '@/interfaces/dtos/AuthDTO';
import { User, IUser } from '@/models/User';
import { PasswordUtils } from '@/utils/passwordUtils';

export class UserRepository implements IUserRepository {
  
  async create(userData: RegisterDTO): Promise<UserResponseDTO> {
    const hashedPassword = await PasswordUtils.hashPassword(userData.password);
    
    const user = await User.create({
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      password: hashedPassword
    });
    
    return this.mapToDTO(user);
  }

  async findById(id: string): Promise<UserResponseDTO | null> {
    const user = await User.findById(id);
    return user ? this.mapToDTO(user) : null;
  }

  async findByEmail(email: string): Promise<UserResponseDTO | null> {
    const user = await User.findOne({ email }).select('+password');
    return user ? this.mapToDTO(user) : null;
  }

  async update(id: string, updateData: UpdateProfileDTO): Promise<UserResponseDTO | null> {
    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    return user ? this.mapToDTO(user) : null;
  }

  async updateStatus(id: string, status: UserStatus): Promise<UserResponseDTO | null> {
    const user = await User.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    return user ? this.mapToDTO(user) : null;
  }

  async updatePassword(id: string, hashedPassword: string): Promise<boolean> {
    const result = await User.findByIdAndUpdate(
      id,
      { 
        password: hashedPassword,
        passwordResetToken: undefined,
        passwordResetExpires: undefined
      }
    );
    return !!result;
  }

  async updateLastLogin(id: string): Promise<boolean> {
    const result = await User.findByIdAndUpdate(
      id,
      { lastLoginAt: new Date() }
    );
    return !!result;
  }

  async verifyEmail(id: string): Promise<boolean> {
    const result = await User.findByIdAndUpdate(
      id,
      { 
        isEmailVerified: true,
        status: UserStatus.ACTIVE,
        emailVerificationToken: undefined,
        emailVerificationExpires: undefined
      }
    );
    return !!result;
  }

  async delete(id: string): Promise<boolean> {
    const result = await User.findByIdAndDelete(id);
    return !!result;
  }

  async findAll(page: number, limit: number): Promise<{
    users: UserResponseDTO[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      User.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments()
    ]);

    return {
      users: users.map(user => this.mapToDTO(user)),
      total,
      totalPages: Math.ceil(total / limit)
    };
  }

  private mapToDTO(user: IUser): UserResponseDTO {
    return {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      phoneNumber: user.phoneNumber,
      dateOfBirth: user.dateOfBirth,
      bio: user.bio,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}