import { InMemoryCheckInRepository } from '../repositories/InMemoryCheckInRepository';
import { CheckIn } from '../../domain/entities/CheckIn';

const HABIT_ID = '550e8400-e29b-41d4-a716-446655440000';
const HABIT_ID_2 = '550e8400-e29b-41d4-a716-446655440001';

function makeCheckIn(
  id: string,
  habitId: string,
  dateStr: string,
  notes?: string,
): CheckIn {
  return CheckIn.create({
    id,
    habitId,
    date: CheckIn.parseDateString(dateStr),
    ...(notes !== undefined ? { notes } : {}),
  });
}

describe('InMemoryCheckInRepository', () => {
  let repo: InMemoryCheckInRepository;

  beforeEach(() => {
    repo = new InMemoryCheckInRepository();
  });

  // ─── create ──────────────────────────────────────────────────────────────

  it('creates and stores a check-in', async () => {
    const checkIn = makeCheckIn('id-1', HABIT_ID, '2024-03-15');
    await repo.create(checkIn);
    expect(repo.size).toBe(1);
  });

  it('throws when creating a duplicate (same habitId + date)', async () => {
    const checkIn1 = makeCheckIn('id-1', HABIT_ID, '2024-03-15');
    const checkIn2 = makeCheckIn('id-2', HABIT_ID, '2024-03-15');

    await repo.create(checkIn1);
    await expect(repo.create(checkIn2)).rejects.toThrow('UNIQUE constraint');
  });

  it('allows same date for different habits', async () => {
    await repo.create(makeCheckIn('id-1', HABIT_ID, '2024-03-15'));
    await repo.create(makeCheckIn('id-2', HABIT_ID_2, '2024-03-15'));
    expect(repo.size).toBe(2);
  });

  // ─── findByHabitAndDate ───────────────────────────────────────────────────

  it('finds a check-in by habitId and date', async () => {
    const checkIn = makeCheckIn('id-1', HABIT_ID, '2024-03-15');
    await repo.create(checkIn);

    const found = await repo.findByHabitAndDate(HABIT_ID, CheckIn.parseDateString('2024-03-15'));
    expect(found).not.toBeNull();
    expect(found?.id).toBe('id-1');
    expect(found?.date.toISOString()).toBe('2024-03-15T00:00:00.000Z');
  });

  it('returns null when no check-in matches', async () => {
    const result = await repo.findByHabitAndDate(HABIT_ID, CheckIn.parseDateString('2024-03-15'));
    expect(result).toBeNull();
  });

  // ─── findByHabitInRange ───────────────────────────────────────────────────

  it('returns check-ins within the inclusive date range', async () => {
    await repo.create(makeCheckIn('id-1', HABIT_ID, '2024-03-10'));
    await repo.create(makeCheckIn('id-2', HABIT_ID, '2024-03-15'));
    await repo.create(makeCheckIn('id-3', HABIT_ID, '2024-03-20'));
    // Outside range
    await repo.create(makeCheckIn('id-4', HABIT_ID, '2024-03-09'));
    await repo.create(makeCheckIn('id-5', HABIT_ID, '2024-03-21'));

    const results = await repo.findByHabitInRange(
      HABIT_ID,
      CheckIn.parseDateString('2024-03-10'),
      CheckIn.parseDateString('2024-03-20'),
    );

    expect(results).toHaveLength(3);
    const ids = results.map((r) => r.id).sort();
    expect(ids).toEqual(['id-1', 'id-2', 'id-3']);
  });

  it('returns empty array when range has no matches', async () => {
    await repo.create(makeCheckIn('id-1', HABIT_ID, '2024-03-15'));

    const results = await repo.findByHabitInRange(
      HABIT_ID,
      CheckIn.parseDateString('2024-01-01'),
      CheckIn.parseDateString('2024-01-31'),
    );

    expect(results).toHaveLength(0);
  });

  it('does not return check-ins from other habits', async () => {
    await repo.create(makeCheckIn('id-1', HABIT_ID, '2024-03-15'));
    await repo.create(makeCheckIn('id-2', HABIT_ID_2, '2024-03-15'));

    const results = await repo.findByHabitInRange(
      HABIT_ID,
      CheckIn.parseDateString('2024-03-01'),
      CheckIn.parseDateString('2024-03-31'),
    );

    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('id-1');
  });

  // ─── delete ───────────────────────────────────────────────────────────────

  it('deletes a check-in by id', async () => {
    const checkIn = makeCheckIn('id-1', HABIT_ID, '2024-03-15');
    await repo.create(checkIn);

    await repo.delete('id-1');
    expect(repo.size).toBe(0);

    const found = await repo.findByHabitAndDate(HABIT_ID, CheckIn.parseDateString('2024-03-15'));
    expect(found).toBeNull();
  });

  it('deleting a non-existent id is a no-op', async () => {
    await expect(repo.delete('ghost-id')).resolves.toBeUndefined();
  });

  it('only deletes the targeted check-in', async () => {
    await repo.create(makeCheckIn('id-1', HABIT_ID, '2024-03-14'));
    await repo.create(makeCheckIn('id-2', HABIT_ID, '2024-03-15'));

    await repo.delete('id-1');

    expect(repo.size).toBe(1);
    const remaining = await repo.findByHabitAndDate(
      HABIT_ID,
      CheckIn.parseDateString('2024-03-15'),
    );
    expect(remaining?.id).toBe('id-2');
  });

  // ─── notes ────────────────────────────────────────────────────────────────

  it('persists and retrieves optional notes', async () => {
    const checkIn = makeCheckIn('id-1', HABIT_ID, '2024-03-15', 'Felt great!');
    await repo.create(checkIn);

    const found = await repo.findByHabitAndDate(HABIT_ID, CheckIn.parseDateString('2024-03-15'));
    expect(found?.notes).toBe('Felt great!');
  });
});
