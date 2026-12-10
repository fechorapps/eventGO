import type { BlockProps } from '@/lib/invitation/types';
import { parseNames } from '@/lib/invitation/visibility';
import { CirioSection, texts } from './parts';

function People({ title, names, role }: { title: string; names: string[]; role: (idx: number) => string }) {
  if (names.length === 0) return null;
  return (
    <div className="cirio-people">
      <p className="cirio-people-title">{title}</p>
      {names.map((name, idx) => (
        <div key={idx} className="cirio-person">
          <p className="cirio-person-name">{name}</p><p className="cirio-person-role">{role(idx)}</p>
        </div>
      ))}
    </div>
  );
}

export default function FamilyCirio({ data }: { data: BlockProps['data'] }) {
  const parents = parseNames(data.event.parents);
  const godparents = parseNames(data.event.godparents);
  if (parents.length === 0 && godparents.length === 0) return null;

  return (
    <CirioSection id="family" garland>
      <h2 className="section-title">Con la bendición de Dios</h2>
      <p className="cirio-lead">{texts(data).familyIntro}</p>
      <People title="Mis papás" names={parents} role={(idx) => (idx === 0 ? 'Mamá' : idx === 1 ? 'Papá' : 'Familia')} />
      {parents.length > 0 && godparents.length > 0 && <div className="cirio-rule cirio-rule-short" />}
      <People title="Mis padrinos" names={godparents} role={(idx) => (idx % 2 === 0 ? 'Madrina' : 'Padrino')} />
    </CirioSection>
  );
}
