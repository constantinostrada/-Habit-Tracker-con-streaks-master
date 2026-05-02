import Link from 'next/link';
import styles from './page.module.css';

export default function HomePage(): React.JSX.Element {
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.badge}>🔥 Streak Tracker</div>
        <h1 className={styles.title}>
          Build habits.
          <br />
          <span className={styles.accent}>Keep streaks.</span>
        </h1>
        <p className={styles.subtitle}>
          A clean, distraction-free habit tracker that rewards consistency with
          unbreakable streaks.
        </p>
        <div className={styles.actions}>
          <Link href="/dashboard" className={styles.btnPrimary}>
            Go to Dashboard →
          </Link>
          <Link href="/api/habits" className={styles.btnSecondary}>
            Explore API
          </Link>
        </div>
      </section>

      <section className={styles.features}>
        <FeatureCard
          icon="📋"
          title="Flexible Habits"
          description="Track daily, weekly, or custom-day habits. Every habit adapts to your life."
        />
        <FeatureCard
          icon="🔥"
          title="Streak Engine"
          description="Automatic streak calculation with current & longest streak history."
        />
        <FeatureCard
          icon="📊"
          title="Progress Overview"
          description="See your completion rate, top streaks, and daily summary at a glance."
        />
        <FeatureCard
          icon="🏗️"
          title="Clean Architecture"
          description="Domain, Application, Infrastructure, and Interfaces layers — properly separated."
        />
      </section>

      <section className={styles.apiSection}>
        <h2>REST API Endpoints</h2>
        <div className={styles.endpointGrid}>
          <Endpoint method="GET" path="/api/habits" desc="List all habits" />
          <Endpoint method="POST" path="/api/habits" desc="Create a habit" />
          <Endpoint method="GET" path="/api/habits/:id" desc="Get habit detail" />
          <Endpoint method="PATCH" path="/api/habits/:id" desc="Update a habit" />
          <Endpoint method="DELETE" path="/api/habits/:id" desc="Delete a habit" />
          <Endpoint method="POST" path="/api/habits/:id/completions" desc="Mark completed" />
          <Endpoint method="DELETE" path="/api/habits/:id/completions" desc="Unmark completed" />
          <Endpoint method="GET" path="/api/streaks" desc="Streak summary" />
        </div>
      </section>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}): React.JSX.Element {
  return (
    <div className={styles.card}>
      <div className={styles.cardIcon}>{icon}</div>
      <h3 className={styles.cardTitle}>{title}</h3>
      <p className={styles.cardDesc}>{description}</p>
    </div>
  );
}

function Endpoint({
  method,
  path,
  desc,
}: {
  method: string;
  path: string;
  desc: string;
}): React.JSX.Element {
  const methodClass = styles[`method${method}`] ?? styles.methodGET;
  return (
    <div className={styles.endpoint}>
      <span className={`${styles.method} ${methodClass}`}>{method}</span>
      <code className={styles.path}>{path}</code>
      <span className={styles.endpointDesc}>{desc}</span>
    </div>
  );
}
