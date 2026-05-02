import Link from 'next/link';
import styles from './dashboard.module.css';

/**
 * Dashboard page — server component that explains how to use the app.
 *
 * In a full implementation this would fetch the user's habits via server-side
 * data fetching and render them. For the scaffold, it shows the UI skeleton
 * and API usage guide.
 */
export default function DashboardPage(): React.JSX.Element {
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>🔥</span>
          <span className={styles.brandName}>HabitTracker</span>
        </div>
        <nav className={styles.nav}>
          <Link href="/dashboard" className={`${styles.navLink} ${styles.navLinkActive}`}>
            📋 My Habits
          </Link>
          <Link href="/dashboard" className={styles.navLink}>
            📊 Streaks
          </Link>
          <Link href="/dashboard" className={styles.navLink}>
            ⚙️ Settings
          </Link>
        </nav>
      </aside>

      <main className={styles.content}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.heading}>My Habits</h1>
            <p className={styles.subheading}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <button className={styles.addBtn}>+ New Habit</button>
        </header>

        <section className={styles.statsRow}>
          <StatCard icon="🔥" label="Best Streak" value="—" />
          <StatCard icon="✅" label="Done Today" value="—" />
          <StatCard icon="📅" label="Total Habits" value="—" />
          <StatCard icon="📈" label="Avg Streak" value="—" />
        </section>

        <section className={styles.habitList}>
          <div className={styles.emptyState}>
            <p className={styles.emptyIcon}>🌱</p>
            <h2 className={styles.emptyTitle}>No habits yet</h2>
            <p className={styles.emptyDesc}>
              Create your first habit to start tracking your streaks.
            </p>
            <p className={styles.emptyHint}>
              Use the <strong>POST /api/habits</strong> endpoint or click{' '}
              <strong>+ New Habit</strong> above.
            </p>
          </div>
        </section>

        <section className={styles.apiHint}>
          <h3>Quick API reference</h3>
          <p>
            All requests require the <code>X-User-Id</code> header with your user ID.
          </p>
          <pre className={styles.code}>{`# Create a habit
curl -X POST /api/habits \\
  -H "X-User-Id: user-123" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Read 20 min","frequencyType":"daily","description":""}'

# Mark it done
curl -X POST /api/habits/<id>/completions \\
  -H "X-User-Id: user-123"

# View your streak summary
curl /api/streaks -H "X-User-Id: user-123"`}</pre>
        </section>
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}): React.JSX.Element {
  return (
    <div className={styles.statCard}>
      <span className={styles.statIcon}>{icon}</span>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}
