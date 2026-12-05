import { useEffect, useRef, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { ClientsView } from './components/ClientsView';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import {
  MonthlyGoalCard,
  ProjectStatusChart,
  RevenueOverviewChart,
} from './components/DashboardCharts';
import { CloseIcon } from './components/Icons';
import { OverviewCards } from './components/OverviewCards';
import { ProjectFormModal } from './components/ProjectFormModal';
import { ProjectsTable } from './components/ProjectsTable';
import { Sidebar } from './components/Sidebar';
import { TasksView } from './components/TasksView';
import { TeamView } from './components/TeamView';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { TransactionFormModal } from './components/TransactionFormModal';
import { TransactionsView } from './components/TransactionsView';
import {
  AvailabilityStatus,
  ChartPeriod,
  ClientItem,
  INITIAL_CLIENTS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAM,
  INITIAL_TRANSACTIONS,
  NavTab,
  ProjectItem,
  TaskItem,
  TaskStatus,
  TeamMemberItem,
  TransactionItem,
} from './data/flowdeskData';
import { usePageTransition } from './hooks/useGsapTransition';

const STORAGE_KEYS = {
  theme: 'flowdesk_theme',
  projects: 'flowdesk_projects_v1',
  transactions: 'flowdesk_transactions_v1',
  tasks: 'flowdesk_tasks_v1',
  clients: 'flowdesk_clients_v1',
  team: 'flowdesk_team_v1',
  workspaceName: 'flowdesk_workspace_v1',
};

const TAB_TITLES: Record<NavTab, string> = {
  overview: 'Overview',
  projects: 'Projects',
  tasks: 'Tasks',
  clients: 'Clients',
  team: 'Team',
  transactions: 'Transactions',
  analytics: 'Analytics',
  settings: 'Settings',
};

function loadInitial<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.theme);
      if (stored === 'dark' || stored === 'light') return stored;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('12m');
  const [unreadAlerts, setUnreadAlerts] = useState(2);
  const [helpOpen, setHelpOpen] = useState(false);

  const [workspaceName, setWorkspaceName] = useState<string>(() =>
    loadInitial(STORAGE_KEYS.workspaceName, 'FlowDesk')
  );

  const [projects, setProjects] = useState<ProjectItem[]>(() =>
    loadInitial(STORAGE_KEYS.projects, INITIAL_PROJECTS)
  );
  const [transactions, setTransactions] = useState<TransactionItem[]>(() =>
    loadInitial(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [tasks, setTasks] = useState<TaskItem[]>(() =>
    loadInitial(STORAGE_KEYS.tasks, INITIAL_TASKS)
  );
  const [clients, setClients] = useState<ClientItem[]>(() =>
    loadInitial(STORAGE_KEYS.clients, INITIAL_CLIENTS)
  );
  const [team, setTeam] = useState<TeamMemberItem[]>(() =>
    loadInitial(STORAGE_KEYS.team, INITIAL_TEAM)
  );

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<ProjectItem | null>(null);

  const [txnModalOpen, setTxnModalOpen] = useState(false);
  const [editingTxn, setEditingTxn] = useState<TransactionItem | null>(null);
  const [deleteTxnTarget, setDeleteTxnTarget] = useState<TransactionItem | null>(null);

  const [deleteTaskTarget, setDeleteTaskTarget] = useState<TaskItem | null>(null);
  const [deleteClientTarget, setDeleteClientTarget] = useState<ClientItem | null>(null);
  const [deleteMemberTarget, setDeleteMemberTarget] = useState<TeamMemberItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pageContainerRef = useRef<HTMLDivElement>(null);

  // GSAP stagger transition whenever switching sidebar pages
  usePageTransition(pageContainerRef, activeTab);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(clients));
      localStorage.setItem(STORAGE_KEYS.team, JSON.stringify(team));
    } catch {
      // ignore
    }
  }, [projects, transactions, tasks, clients, team]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const handleOpenNewProject = () => {
    setEditingProject(null);
    setProjectModalOpen(true);
  };

  const handleSaveProject = (
    data: Omit<ProjectItem, 'id' | 'ownerInitials'> & { id?: string }
  ) => {
    const initials = data.owner
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    if (data.id) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === data.id ? { ...p, ...data, id: data.id, ownerInitials: initials } : p
        )
      );
      showToast(`Updated "${data.name}"`);
    } else {
      const nextNum =
        projects.reduce((max, p) => {
          const parsed = parseInt(p.id.replace(/\D/g, ''), 10);
          return Number.isFinite(parsed) && parsed > max ? parsed : max;
        }, 100) + 1;

      const created: ProjectItem = {
        ...data,
        id: `PRJ-${nextNum}`,
        ownerInitials: initials || 'FD',
      };
      setProjects((prev) => [created, ...prev]);
      showToast(`Created project "${data.name}"`);
    }
    setProjectModalOpen(false);
    setEditingProject(null);
  };

  const handleConfirmDeleteProject = () => {
    if (!deleteProjectTarget) return;
    const removedName = deleteProjectTarget.name;
    setProjects((prev) => prev.filter((p) => p.id !== deleteProjectTarget.id));
    setDeleteProjectTarget(null);
    showToast(`Deleted "${removedName}"`);
  };

  const handleSaveTransaction = (
    data: Omit<TransactionItem, 'id' | 'initials'> & { id?: string }
  ) => {
    const initials = data.client
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    if (data.id) {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === data.id ? { ...t, ...data, id: data.id, initials } : t
        )
      );
      showToast(`Updated invoice ${data.id}`);
    } else {
      const nextNum =
        transactions.reduce((max, t) => {
          const parsed = parseInt(t.id.replace(/\D/g, ''), 10);
          return Number.isFinite(parsed) && parsed > max ? parsed : max;
        }, 4820) + 1;

      const created: TransactionItem = {
        ...data,
        id: `INV-${nextNum}`,
        initials: initials || 'CL',
      };
      setTransactions((prev) => [created, ...prev]);
      showToast(`Added invoice ${created.id}`);
    }
    setTxnModalOpen(false);
    setEditingTxn(null);
  };

  const handleConfirmDeleteTransaction = () => {
    if (!deleteTxnTarget) return;
    const removedId = deleteTxnTarget.id;
    setTransactions((prev) => prev.filter((t) => t.id !== removedId));
    setDeleteTxnTarget(null);
    showToast(`Deleted invoice ${removedId}`);
  };

  // Tasks handlers
  const handleSaveTask = (
    data: Omit<TaskItem, 'id' | 'assigneeInitials'> & { id?: string }
  ) => {
    const initials = data.assignee
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    if (data.id) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === data.id ? { ...t, ...data, id: data.id, assigneeInitials: initials } : t
        )
      );
      showToast(`Updated task "${data.title}"`);
    } else {
      const created: TaskItem = {
        ...data,
        id: `TSK-${200 + tasks.length + 1}`,
        assigneeInitials: initials || 'TM',
      };
      setTasks((prev) => [created, ...prev]);
      showToast(`Created task "${data.title}"`);
    }
  };

  const handleMoveTaskStatus = (taskId: string, nextStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );
    showToast(`Moved task to ${nextStatus}`);
  };

  // Clients handlers
  const handleSaveClient = (
    data: Omit<ClientItem, 'id' | 'initials'> & { id?: string }
  ) => {
    const initials = data.company
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    if (data.id) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === data.id ? { ...c, ...data, id: data.id, initials } : c
        )
      );
      showToast(`Updated client "${data.company}"`);
    } else {
      const created: ClientItem = {
        ...data,
        id: `CL-${String(clients.length + 1).padStart(2, '0')}`,
        initials: initials || 'CL',
      };
      setClients((prev) => [created, ...prev]);
      showToast(`Added client "${data.company}"`);
    }
  };

  // Team handlers
  const handleAddMember = (data: Omit<TeamMemberItem, 'id' | 'initials'>) => {
    const initials = data.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const created: TeamMemberItem = {
      ...data,
      id: `TM-${String(team.length + 1).padStart(2, '0')}`,
      initials: initials || 'TM',
    };
    setTeam((prev) => [created, ...prev]);
    showToast(`Invited ${data.name} to ${data.department}`);
  };

  const handleChangeAvailability = (
    memberId: string,
    nextStatus: AvailabilityStatus
  ) => {
    setTeam((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, availability: nextStatus } : m))
    );
    showToast(`Updated availability to ${nextStatus}`);
  };

  const handleExportCsv = () => {
    const header = 'ID,Client,Email,Project,Plan,Date,Status,Amount\n';
    const body = transactions
      .map(
        (t) =>
          `${t.id},"${t.client}",${t.email},"${t.projectRef}",${t.plan},${t.date},${t.status},${t.amount}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'flowdesk-invoices.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported invoices to CSV');
  };

  const handleResetDemoData = () => {
    setProjects(INITIAL_PROJECTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setTasks(INITIAL_TASKS);
    setClients(INITIAL_CLIENTS);
    setTeam(INITIAL_TEAM);
    setWorkspaceName('FlowDesk');
    setSearchQuery('');
    showToast('Restored all default sample data');
  };

  const pageTitle = TAB_TITLES[activeTab];

  return (
    <div className="min-h-screen relative text-[#1c1512] dark:text-[#f7f2ef]">
      {/* Luminous Blossom-Coral + Dewy Mint + Amber Aurora Backdrop */}
      <div className="aurora-backdrop" aria-hidden="true" />
      <div className="aurora-bloom" aria-hidden="true" />

      <div className="max-w-[1440px] mx-auto p-4 sm:p-5 lg:p-6 flex gap-5 items-start">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
          onOpenHelp={() => setHelpOpen(true)}
        />

        <main className="flex-1 min-w-0 flex flex-col gap-5">
          <TopBar
            title={pageTitle}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            period={chartPeriod}
            onPeriodChange={setChartPeriod}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            onOpenNewProject={handleOpenNewProject}
            onOpenMobileNav={() => setMobileNavOpen(true)}
            searchInputRef={searchInputRef}
            unreadAlerts={unreadAlerts}
            onClearAlerts={() => setUnreadAlerts(0)}
          />

          {/* GSAP Animated Page Container */}
          <div ref={pageContainerRef} className="flex flex-col gap-5">
            {activeTab === 'overview' && (
              <>
                <OverviewCards projects={projects} transactions={transactions} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
                  <RevenueOverviewChart
                    period={chartPeriod}
                    onPeriodChange={setChartPeriod}
                  />
                  <ProjectStatusChart projects={projects} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
                  <ProjectsTable
                    projects={projects}
                    searchQuery={searchQuery}
                    onAddProject={handleOpenNewProject}
                    onEditProject={(project) => {
                      setEditingProject(project);
                      setProjectModalOpen(true);
                    }}
                    onDeleteProject={(project) => setDeleteProjectTarget(project)}
                    compactMode
                    onViewAll={() => setActiveTab('projects')}
                  />
                  <MonthlyGoalCard projects={projects} transactions={transactions} />
                </div>
              </>
            )}

            {activeTab === 'projects' && (
              <ProjectsTable
                projects={projects}
                searchQuery={searchQuery}
                onAddProject={handleOpenNewProject}
                onEditProject={(project) => {
                  setEditingProject(project);
                  setProjectModalOpen(true);
                }}
                onDeleteProject={(project) => setDeleteProjectTarget(project)}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksView
                tasks={tasks}
                searchQuery={searchQuery}
                onSaveTask={handleSaveTask}
                onMoveStatus={handleMoveTaskStatus}
                onDeleteTask={(task) => setDeleteTaskTarget(task)}
              />
            )}

            {activeTab === 'clients' && (
              <ClientsView
                clients={clients}
                searchQuery={searchQuery}
                onSaveClient={handleSaveClient}
                onDeleteClient={(client) => setDeleteClientTarget(client)}
              />
            )}

            {activeTab === 'team' && (
              <TeamView
                team={team}
                searchQuery={searchQuery}
                onAddMember={handleAddMember}
                onChangeAvailability={handleChangeAvailability}
                onDeleteMember={(member) => setDeleteMemberTarget(member)}
              />
            )}

            {activeTab === 'transactions' && (
              <TransactionsView
                transactions={transactions}
                searchQuery={searchQuery}
                onAddTransaction={() => {
                  setEditingTxn(null);
                  setTxnModalOpen(true);
                }}
                onEditTransaction={(txn) => {
                  setEditingTxn(txn);
                  setTxnModalOpen(true);
                }}
                onDeleteTransaction={(txn) => setDeleteTxnTarget(txn)}
                onExportCsv={handleExportCsv}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView
                projects={projects}
                transactions={transactions}
                period={chartPeriod}
                onPeriodChange={setChartPeriod}
              />
            )}

            {activeTab === 'settings' && (
              <section className="gsap-panel glass-card rounded-3xl p-6 max-w-2xl space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1c1512] dark:text-white">
                    Workspace settings
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5c5049] dark:text-[#cbbcb4] mt-0.5">
                    Configure your glass workspace appearance and default sample records.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="ws-name"
                    className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
                  >
                    Workspace display name
                  </label>
                  <input
                    id="ws-name"
                    type="text"
                    value={workspaceName}
                    onChange={(e) => {
                      setWorkspaceName(e.target.value);
                      try {
                        localStorage.setItem(
                          STORAGE_KEYS.workspaceName,
                          JSON.stringify(e.target.value)
                        );
                      } catch {
                        // ignore
                      }
                    }}
                    className="w-full sm:w-80 h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f2521b]"
                  />
                </div>

                <div className="flex items-center justify-between py-4 border-y border-white/60 dark:border-white/10">
                  <div>
                    <p className="text-sm font-semibold text-[#1c1512] dark:text-white">
                      Glass appearance
                    </p>
                    <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4]">
                      Switch between Frosted-White Light Glass and Smoked Dark Glass
                    </p>
                  </div>
                  <div className="flex items-center p-1 rounded-2xl glass-soft">
                    {(['light', 'dark'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTheme(mode)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors ${
                          theme === mode
                            ? 'coral-gradient text-white'
                            : 'text-[#5c5049] dark:text-[#cbbcb4]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#1c1512] dark:text-white">
                      Reset sample data
                    </p>
                    <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4]">
                      Restore all default projects, tasks, clients, team members, and invoices
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDemoData}
                    className="h-10 px-4 rounded-2xl glass-soft text-xs font-semibold text-[#1c1512] dark:text-white hover:bg-white/80 dark:hover:bg-white/15 transition-colors"
                  >
                    Restore defaults
                  </button>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      {/* Modals & Toast */}
      <ProjectFormModal
        open={projectModalOpen}
        editingProject={editingProject}
        onClose={() => {
          setProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
      />

      <TransactionFormModal
        open={txnModalOpen}
        editingTransaction={editingTxn}
        onClose={() => {
          setTxnModalOpen(false);
          setEditingTxn(null);
        }}
        onSave={handleSaveTransaction}
      />

      <ConfirmDeleteModal
        open={deleteProjectTarget !== null}
        title="Delete project?"
        description={
          deleteProjectTarget
            ? `Are you sure you want to remove "${deleteProjectTarget.name}" (${deleteProjectTarget.id})?`
            : ''
        }
        onCancel={() => setDeleteProjectTarget(null)}
        onConfirm={handleConfirmDeleteProject}
      />

      <ConfirmDeleteModal
        open={deleteTxnTarget !== null}
        title="Delete invoice?"
        description={
          deleteTxnTarget
            ? `Are you sure you want to remove invoice ${deleteTxnTarget.id} for ${deleteTxnTarget.client}?`
            : ''
        }
        onCancel={() => setDeleteTxnTarget(null)}
        onConfirm={handleConfirmDeleteTransaction}
      />

      <ConfirmDeleteModal
        open={deleteTaskTarget !== null}
        title="Delete task?"
        description={
          deleteTaskTarget
            ? `Remove "${deleteTaskTarget.title}" from your sprint board?`
            : ''
        }
        onCancel={() => setDeleteTaskTarget(null)}
        onConfirm={() => {
          if (!deleteTaskTarget) return;
          setTasks((prev) => prev.filter((t) => t.id !== deleteTaskTarget.id));
          showToast(`Deleted task "${deleteTaskTarget.title}"`);
          setDeleteTaskTarget(null);
        }}
      />

      <ConfirmDeleteModal
        open={deleteClientTarget !== null}
        title="Remove client?"
        description={
          deleteClientTarget
            ? `Remove "${deleteClientTarget.company}" from your client directory?`
            : ''
        }
        onCancel={() => setDeleteClientTarget(null)}
        onConfirm={() => {
          if (!deleteClientTarget) return;
          setClients((prev) => prev.filter((c) => c.id !== deleteClientTarget.id));
          showToast(`Removed client "${deleteClientTarget.company}"`);
          setDeleteClientTarget(null);
        }}
      />

      <ConfirmDeleteModal
        open={deleteMemberTarget !== null}
        title="Remove team member?"
        description={
          deleteMemberTarget
            ? `Remove ${deleteMemberTarget.name} from the team roster?`
            : ''
        }
        onCancel={() => setDeleteMemberTarget(null)}
        onConfirm={() => {
          if (!deleteMemberTarget) return;
          setTeam((prev) => prev.filter((m) => m.id !== deleteMemberTarget.id));
          showToast(`Removed ${deleteMemberTarget.name}`);
          setDeleteMemberTarget(null);
        }}
      />

      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Help and shortcuts"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1512]/30 backdrop-blur-sm"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="glass-popover rounded-3xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1c1512]/10 dark:border-white/10">
              <h3 className="font-display text-lg font-bold text-[#1c1512] dark:text-white">
                FlowDesk Shortcuts
              </h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close help"
                className="w-8 h-8 rounded-2xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4]"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="flex items-center justify-between p-2.5 rounded-2xl glass-soft">
                <span>Focus global search</span>
                <kbd className="font-mono text-xs font-semibold text-[#d8410f] dark:text-[#ff9c78]">
                  ⌘ K
                </kbd>
              </li>
              <li className="flex items-center justify-between p-2.5 rounded-2xl glass-soft">
                <span>Close active modal</span>
                <kbd className="font-mono text-xs font-semibold text-[#d8410f] dark:text-[#ff9c78]">
                  Esc
                </kbd>
              </li>
            </ul>
          </div>
        </div>
      )}

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
