import { v4 as uuidv4 } from 'uuid';
import type { IIdGenerator } from '../../application/ports/IIdGenerator';

/**
 * UuidGenerator — concrete implementation of IIdGenerator using uuid v4.
 * Infrastructure concern: the choice of uuid library lives only here.
 */
export class UuidGenerator implements IIdGenerator {
  generate(): string {
    return uuidv4();
  }
}
