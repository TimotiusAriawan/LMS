import { BadRequestException } from '@nestjs/common';

export function assertPasswordLength(password: string) {
  // bcrypt considers at most 72 UTF-8 bytes; reject rather than silently truncate.
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new BadRequestException(
      'Kata sandi terlalu panjang. Coba kata sandi yang lebih singkat.',
    );
  }
}
