/**
 * Main Application Shell
 * Orchestrates sidebar navigation, context header, and view switching.
 */

import React from 'react';
import { useMachineStore } from './store/useMachineStore';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardView } from './components/views/DashboardView';
import { MachineEditorView } from './components/views/MachineEditorView';
import { MealyToMooreView } from './components/views/MealyToMooreView';
import { MooreToMealyView } from './components/views/MooreToMealyView';
import { GraphStudioView } from './components/views/GraphStudioView';
import { TransitionTablesView } from './components/views/TransitionTablesView';
import { StringSimulatorView } from './components/views/StringSimulatorView';
import { EquivalenceTestingView } from './components/views/EquivalenceTestingView';
import { DocumentationHelpView } from './components/views/DocumentationHelpView';

export const App: React.FC = () => {
  const { currentView } = useMachineStore();

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'editor':
        return <MachineEditorView />;
      case 'mealy-to-moore':
        return <MealyToMooreView />;
      case 'moore-to-mealy':
        return <MooreToMealyView />;
      case 'graph':
        return <GraphStudioView />;
      case 'tables':
        return <TransitionTablesView />;
      case 'simulator':
        return <StringSimulatorView />;
      case 'equivalence':
        return <EquivalenceTestingView />;
      case 'docs':
        return <DocumentationHelpView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;
