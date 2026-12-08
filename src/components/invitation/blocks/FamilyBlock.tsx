import type { BlockProps } from '@/lib/invitation/types';
import { parseNames } from '@/lib/invitation/visibility';

export default function FamilyBlock({ data }: BlockProps) {
  const { event } = data;
  const parentsList = parseNames(event.parents);
  const godparentsList = parseNames(event.godparents);

  if (parentsList.length === 0 && godparentsList.length === 0) return null;

  return (
    <section className="section-card reveal" id="family">
      <h2 className="section-title">Padres y Padrinos</h2>

      <div className="section-divider">
        <span className="divider-symbol">✦</span>
      </div>

      <div className="people-grid">
        {parentsList.length > 0 && (
          <div>
            <h3 className="people-group-title">Mis Padres</h3>
            <ul className="people-names">
              {parentsList.map((name, idx) => (
                <li key={idx}>
                  {name}
                  <span>{idx === 0 ? 'Mamá' : idx === 1 ? 'Papá' : 'Padre'}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {godparentsList.length > 0 && (
          <div>
            <h3 className="people-group-title">Mis Padrinos</h3>
            <ul className="people-names">
              {godparentsList.map((name, idx) => (
                <li key={idx}>
                  {name}
                  <span>{idx % 2 === 0 ? 'Madrina' : 'Padrino'}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
