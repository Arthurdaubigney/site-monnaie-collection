import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section"><div className="wrap" style={{ maxWidth: 640 }}>
      <p className="eyebrow">Erreur 404</p><h1>Cette archive n’existe pas</h1>
      <p className="lead">La fiche a peut-être été renommée. Retrouvez-la dans le catalogue.</p>
      <Link href="/archives" className="btn">Consulter les archives</Link>
    </div></section>
  );
}
