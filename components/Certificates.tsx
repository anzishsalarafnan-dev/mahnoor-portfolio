import data from "../data/certificates.json";

type Cert = { title?: string; issuer?: string; image?: string; link?: string };

export default function Certificates() {
  const certs = data as Cert[];
  return (
    <section id="certificates">
      <h2>Certificates</h2>
      {certs.length === 0 && <p>Certificates coming soon.</p>}
      <div className="grid">
        {certs.map((c, i) => (
          <article key={i}>
            {c.image && <img src={c.image} alt={c.title ?? "Certificate"} />}
            <h3>{c.title}</h3>
            <p>{c.issuer}</p>
            {c.link && <a className="btn" href={c.link} target="_blank" rel="noreferrer">Show credential</a>}
          </article>
        ))}
      </div>
    </section>
  );
}
