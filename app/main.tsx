import '@mantine/core/styles.css';
import '@mantine/spotlight/styles.css';
import './styles.css';

import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { MantineProvider, localStorageColorSchemeManager } from '@mantine/core';

import { resolver, theme } from './theme';
import { Shell } from './components/Shell';
import { Home } from './pages/Home';
import { Catchall } from './pages/Catchall';

// The first page is in the main bundle; every other section loads with its route.
const Projects = lazy(() => import('./pages/Projects').then((m) => ({ default: m.Projects })));
const ProjectPage = lazy(() => import('./pages/ProjectPage').then((m) => ({ default: m.ProjectPage })));
const Pulse = lazy(() => import('./pages/Pulse').then((m) => ({ default: m.Pulse })));
const Skills = lazy(() => import('./pages/Skills').then((m) => ({ default: m.Skills })));
const Experience = lazy(() => import('./pages/Experience').then((m) => ({ default: m.Experience })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const Roadmap = lazy(() => import('./pages/Roadmap').then((m) => ({ default: m.Roadmap })));
const Demos = lazy(() => import('./pages/Demos').then((m) => ({ default: m.Demos })));
const Writing = lazy(() => import('./pages/Writing').then((m) => ({ default: m.Writing })));
const QuestLog = lazy(() => import('./pages/Writing').then((m) => ({ default: m.QuestLog })));
const Tags = lazy(() => import('./pages/Library').then((m) => ({ default: m.Tags })));
const Search = lazy(() => import('./pages/Library').then((m) => ({ default: m.Search })));
const DocsHub = lazy(() => import('./pages/Library').then((m) => ({ default: m.DocsHub })));
const CollectionIndex = lazy(() => import('./pages/Library').then((m) => ({ default: m.CollectionIndex })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));

const colorSchemeManager = localStorageColorSchemeManager({ key: 'site_theme' });
const page = (node: React.ReactNode) => <Suspense fallback={<div style={{ minHeight: '70vh' }} aria-busy="true" />}>{node}</Suspense>;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} cssVariablesResolver={resolver} defaultColorScheme="auto" colorSchemeManager={colorSchemeManager}>
      <BrowserRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Home />} />
            <Route path="projects" element={page(<Projects />)} />
            <Route path="projects/:slug" element={page(<ProjectPage />)} />
            <Route path="pulse" element={page(<Pulse />)} />
            <Route path="skills" element={page(<Skills />)} />
            <Route path="experience" element={page(<Experience />)} />
            <Route path="profile" element={page(<Profile />)} />
            <Route path="roadmap" element={page(<Roadmap />)} />
            <Route path="demos" element={page(<Demos />)} />
            <Route path="posts" element={page(<Writing />)} />
            <Route path="quest-log" element={page(<QuestLog />)} />
            <Route path="tags" element={page(<Tags />)} />
            <Route path="search" element={page(<Search />)} />
            <Route path="docs" element={page(<DocsHub />)} />
            <Route path="notes" element={page(<CollectionIndex collection="notes" />)} />
            <Route path="notebooks" element={page(<CollectionIndex collection="notebooks" />)} />
            <Route path="hobbies" element={page(<CollectionIndex collection="hobbies" />)} />
            <Route path="about" element={page(<About />)} />
            {/* Everything else is a document, an address that moved, or not here. */}
            <Route path="*" element={<Catchall />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MantineProvider>
  </StrictMode>,
);
