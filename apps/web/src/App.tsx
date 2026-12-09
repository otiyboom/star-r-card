import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Studio } from './pages/Studio';
import { Templates } from './pages/Templates';
import { Manage } from './pages/Manage';
import { BadgeProto } from './pages/BadgeProto';
import { CardPack } from './pages/CardPack';
import { EditorPage } from './editor/EditorPage';

export const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/editor" element={<EditorPage />} />
        <Route path="/badge" element={<BadgeProto />} />
        <Route path="/card-pack" element={<CardPack />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="studio" element={<Studio />} />
          <Route path="templates" element={<Templates />} />
          <Route path="manage" element={<Manage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
