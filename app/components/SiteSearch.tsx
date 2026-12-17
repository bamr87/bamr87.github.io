// The command palette: one search over every section, project and document.
// `/` or Ctrl/⌘-K opens it (UPS-FE-21).
import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Spotlight, type SpotlightActionData, type SpotlightActionGroupData } from '@mantine/spotlight';
import { IconBook2, IconBox, IconCompass, IconSearch } from '@tabler/icons-react';
import { PRIMARY, SECONDARY } from '../nav';
import { docs } from '../data/content';
import { useFleet } from '../data/live';

export function SiteSearch() {
  const navigate = useNavigate();
  const { fleet } = useFleet();

  const actions = useMemo<SpotlightActionGroupData[]>(() => {
    const go = (to: string) => () => navigate(to);
    const sections: SpotlightActionData[] = [...PRIMARY, ...SECONDARY].map((i) => ({
      id: `nav:${i.to}`,
      label: i.label,
      description: i.blurb,
      onClick: go(i.to),
      leftSection: <IconCompass size={20} stroke={1.5} aria-hidden />,
    }));
    const projects: SpotlightActionData[] = fleet.projects.map((p) => ({
      id: `project:${p.name}`,
      label: p.name,
      description: p.blurb ?? p.description,
      keywords: [...p.stack, ...p.topics, p.group],
      onClick: go(`/projects/${p.slug}/`),
      leftSection: <IconBox size={20} stroke={1.5} aria-hidden />,
    }));
    const pages: SpotlightActionData[] = docs
      .filter((d) => !d.stub)
      .map((d) => ({
        id: `doc:${d.url}`,
        label: d.title,
        description: [d.section, d.description].filter(Boolean).join(' · '),
        keywords: [...d.tags, ...d.categories],
        onClick: go(d.url),
        leftSection: <IconBook2 size={20} stroke={1.5} aria-hidden />,
      }));
    return [
      { group: 'Sections', actions: sections },
      { group: 'Projects', actions: projects },
      { group: 'Writing and docs', actions: pages },
    ];
  }, [fleet.projects, navigate]);

  return (
    <Spotlight
      actions={actions}
      shortcut={['mod + K', '/']}
      limit={8}
      highlightQuery
      scrollable
      maxHeight={440}
      nothingFound="Nothing matches. Try a project name, a technology or a topic."
      searchProps={{ leftSection: <IconSearch size={18} stroke={1.5} aria-hidden />, placeholder: 'Search projects, posts and docs…', 'aria-label': 'Search the site' }}
    />
  );
}
