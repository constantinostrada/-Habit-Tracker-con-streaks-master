import type { CheckIn } from '../../domain/entities/CheckIn';
import type { CheckInDto } from '../dtos/CheckInDto';

/**
 * CheckInMapper — translates between CheckIn domain entities and DTOs.
 */
export class CheckInMapper {
  static toDto(checkIn: CheckIn): CheckInDto {
    const dto: CheckInDto = {
      id: checkIn.id,
      habitId: checkIn.habitId,
      date: checkIn.date.toISOString(),
      createdAt: checkIn.createdAt.toISOString(),
    };
    if (checkIn.notes !== undefined) {
      dto.notes = checkIn.notes;
    }
    return dto;
  }

  static toDtoList(checkIns: CheckIn[]): CheckInDto[] {
    return checkIns.map((c) => CheckInMapper.toDto(c));
  }
}
