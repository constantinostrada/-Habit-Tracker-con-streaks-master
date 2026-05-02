/**
 * IIdGenerator — port interface for generating unique identifiers.
 *
 * Defined in application so use cases can depend on it without knowing
 * the concrete implementation (uuid, nanoid, database sequence, etc.).
 */
export interface IIdGenerator {
  generate(): string;
}
