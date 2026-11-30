import { PageHeader } from "@/components/chrome";
import { Leaderboard } from "@/components/leaderboard";
import { getVersions } from "@/lib/data";
import { t } from "@/lib/i18n";

export default function HomePage() {
  const versions = getVersions();
  return (
    <>
      <PageHeader title={t.leaderboard.title}>
        <p>{t.tagline}</p>
        <p className="mt-1">{t.leaderboard.intro}</p>
      </PageHeader>
      <Leaderboard versions={versions} />
    </>
  );
}
