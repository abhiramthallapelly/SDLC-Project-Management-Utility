import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, Activity, GitBranch, Shield, ArrowRight, Kanban as KanbanIcon, Sparkles } from 'lucide-react';

const Home = () => {
  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-16 sm:px-12 sm:py-24 shadow-2xl border border-indigo-900/40">
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full filter blur-[80px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full filter blur-[80px] pointer-events-none"></div>

        <div className="relative max-w-3xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 shadow-inner">
            <Sparkles className="h-4 w-4 text-brand-400 animate-pulse" />
            <span className="text-xs font-semibold tracking-wide text-brand-200">SDLC Utility Version 1.0</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-white via-slate-100 to-brand-300 bg-clip-text text-transparent">
            Visualize & Manage Your SDLC Projects
          </h1>

          <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Track tasks across all software development phases. Support Agile sprint cycles, Kanban visual pipelines, and Waterfall sequential workflows in a unified platform.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
            <Link
              to="/tasks"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-base font-bold rounded-xl text-white bg-brand-500 hover:bg-brand-650 dark:bg-brand-500 dark:hover:bg-brand-600 shadow-lg shadow-brand-500/20 transition duration-150 transform hover:-translate-y-0.5"
            >
              Go to Kanban Board
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              to="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-base font-bold rounded-xl text-slate-200 bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 transition duration-150"
            >
              View Analytics
            </Link>
          </div>
        </div>
      </section>

      {/* Methodology Section */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Supported Methodologies
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Adapt the visual task columns to suit the structural workflow of your specific engineering project.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Agile Card */}
          <div className="flex flex-col p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 hover:shadow-xl transition duration-300">
            <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 border border-blue-200/50 dark:border-blue-900/30">
              <Activity className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-2">Agile Scrum</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4 flex-grow">
              Focuses on sprint cycles, rapid iterations, and constant client feedback. Perfect for fast-paced development cycles that adapt to evolving requirements.
            </p>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">Iterative Development &bull; Sprints</span>
          </div>

          {/* Kanban Card */}
          <div className="flex flex-col p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 hover:shadow-xl transition duration-300">
            <div className="h-12 w-12 rounded-xl bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-5 border border-purple-200/50 dark:border-purple-900/30">
              <KanbanIcon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-2">Kanban Flow</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4 flex-grow">
              Emphasizes continuous delivery and visual progress boards. Excellent for tracking operational throughput, support pipelines, and resource capacities.
            </p>
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">Continuous Flow &bull; WIP Management</span>
          </div>

          {/* Waterfall Card */}
          <div className="flex flex-col p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 hover:shadow-xl transition duration-300">
            <div className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5 border border-indigo-200/50 dark:border-indigo-900/30">
              <GitBranch className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-2">Waterfall Cascade</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4 flex-grow">
              Executes in structured, sequential phases. Highly suited for large enterprise requirements with pre-defined goals, compliance standards, and fixed timelines.
            </p>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Sequential Phases &bull; Milestone Tracking</span>
          </div>
        </div>
      </section>

      {/* Feature Highlight Section */}
      <section className="bg-slate-100 dark:bg-slate-800/40 rounded-3xl p-8 sm:p-12 border border-slate-200/30 dark:border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="space-y-4 max-w-xl">
          <div className="h-10 w-10 rounded-lg bg-brand-50 dark:bg-brand-950/40 text-brand-605 dark:text-brand-405 flex items-center justify-center">
            <Shield className="h-5 w-5" />
          </div>
          <h3 className="text-2xl font-bold text-slate-950 dark:text-white">Full SDLC Audit Logging</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Our backend automatically writes audit trail entries in <code>TaskHistory</code> for every single task status transition or edit. Trace exact dates, previous phases, new phases, and identify who completed the action.
          </p>
          <div className="pt-2">
            <Link to="/history" className="text-xs font-bold text-brand-600 dark:text-brand-400 inline-flex items-center hover:underline">
              View Audit logs
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Visual Mock of Kanban Board */}
        <div className="w-full lg:w-96 p-5 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/60 space-y-4 select-none">
          <div className="flex justify-between items-center text-xs border-b border-slate-100 dark:border-slate-700/50 pb-2">
            <span className="font-bold text-slate-700 dark:text-slate-350 flex items-center"><Layers className="h-3.5 w-3.5 mr-1" /> SDLC PHASES</span>
            <span className="text-brand-500 font-bold bg-brand-50 dark:bg-brand-950/40 px-1.5 py-0.5 rounded">Active</span>
          </div>
          <div className="space-y-2">
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-250/20 dark:border-slate-850/25 rounded-lg flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">1. Analysis Phase</span>
              <span className="h-2 w-2 rounded-full bg-emerald-505"></span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-250/20 dark:border-slate-850/25 rounded-lg flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">2. Design Phase</span>
              <span className="h-2 w-2 rounded-full bg-blue-505"></span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-brand-500/30 bg-brand-500/5 rounded-lg flex items-center justify-between border-dashed animate-pulse">
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-450">3. Development</span>
              <span className="h-2 w-2 rounded-full bg-brand-500"></span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
