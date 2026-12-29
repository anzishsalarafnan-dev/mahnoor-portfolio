import { getCerts } from "@/lib/certs";
import { getProjects } from "@/lib/projects";
import { getPhotos } from "@/lib/gallery";
import { getLabs } from "@/lib/labs";
import { getInfo } from "@/lib/info";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const all = await Promise.all([getCerts(), getProjects(), getPhotos(), getLabs(), getInfo()]);
  const names = ["Certificates", "Projects", "Photos", "Badges", "Bot notes"];
  return (
    <section className="admin">
      <h2>Dashboard</h2>
      <div className="grid">
        {names.map((n, i) => (
          <article key={n}><h3>{all[i].length}</h3><p>{n}</p></article>
        ))}
      </div>
      <p><a className="btn" target="_blank" href="https://vercel.com/anzishsalarafnan-devs-projects/mahnoor-portfolio/analytics">View visitors</a></p>
    </section>
  );
}
