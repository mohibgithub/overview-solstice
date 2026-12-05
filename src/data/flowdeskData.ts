export type NavTab =
  | 'overview'
  | 'projects'
  | 'tasks'
  | 'clients'
  | 'team'
  | 'transactions'
  | 'analytics'
  | 'settings';

export type ProjectStatus = 'Active' | 'In Review' | 'Completed' | 'On Hold';
export type ProjectPriority = 'High' | 'Medium' | 'Low';
export type TransactionStatus = 'Paid' | 'Processing' | 'Overdue';
export type ChartPeriod = '6m' | '12m';

export type TaskStatus = 'Backlog' | 'In Progress' | 'Review' | 'Done';
export type ClientTier = 'Enterprise' | 'Growth' | 'Retainer';
export type AvailabilityStatus = 'Available' | 'In Focus' | 'Away';

export interface ProjectItem {
  id: string;
  name: string;
  client: string;
  owner: string;
  ownerAvatar?: string;
  ownerInitials: string;
  category: 'Product' | 'Engineering' | 'Design' | 'Operations' | 'Marketing';
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  budget: number;
  dueDate: string;
}

export interface TransactionItem {
  id: string;
  client: string;
  email: string;
  avatarUrl?: string;
  initials: string;
  projectRef: string;
  plan: 'Enterprise' | 'Growth' | 'Retainer' | 'Sprint';
  date: string;
  status: TransactionStatus;
  amount: number;
}

export interface TaskItem {
  id: string;
  title: string;
  project: string;
  assignee: string;
  assigneeAvatar?: string;
  assigneeInitials: string;
  status: TaskStatus;
  priority: ProjectPriority;
  dueDate: string;
}

export interface ClientItem {
  id: string;
  company: string;
  contactName: string;
  email: string;
  avatarUrl?: string;
  initials: string;
  industry: string;
  tier: ClientTier;
  activeProjects: number;
  annualValue: number;
  status: 'Active' | 'Onboarding' | 'Paused';
}

export interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  department: 'Product' | 'Engineering' | 'Design' | 'Operations';
  email: string;
  avatarUrl?: string;
  initials: string;
  capacity: number;
  assignedTasks: number;
  availability: AvailabilityStatus;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  expenses: number;
}

export const CURRENT_USER = {
  name: 'Clara Vance',
  role: 'Operations Director',
  email: 'clara@flowdesk.io',
  avatarUrl: '/src/assets/images/avatar_clara_1796077467632.jpg',
  initials: 'CV',
};

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'PRJ-101',
    name: 'Checkout Pipeline Redesign',
    client: 'Northstar Commerce',
    owner: 'Marcus Bellamy',
    ownerAvatar: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    ownerInitials: 'MB',
    category: 'Product',
    status: 'Active',
    priority: 'High',
    progress: 74,
    budget: 28500,
    dueDate: '2026-12-18',
  },
  {
    id: 'PRJ-102',
    name: 'Warehouse Inventory Sync',
    client: 'Kestrel Logistics',
    owner: 'David Chen',
    ownerAvatar: '/src/assets/images/avatar_david_1796077469284.jpg',
    ownerInitials: 'DC',
    category: 'Engineering',
    status: 'In Review',
    priority: 'High',
    progress: 92,
    budget: 34200,
    dueDate: '2026-12-06',
  },
  {
    id: 'PRJ-103',
    name: 'Brand Design System v3',
    client: 'Atelier Flow',
    owner: 'Elena Rostova',
    ownerAvatar: '/src/assets/images/avatar_elena_1796077468979.jpg',
    ownerInitials: 'ER',
    category: 'Design',
    status: 'Completed',
    priority: 'Medium',
    progress: 100,
    budget: 19400,
    dueDate: '2026-11-24',
  },
  {
    id: 'PRJ-104',
    name: 'Q4 Enterprise Onboarding',
    client: 'VerveCloud',
    owner: 'Priya Nair',
    ownerAvatar: '/src/assets/images/avatar_priya_1796077469741.jpg',
    ownerInitials: 'PN',
    category: 'Operations',
    status: 'Active',
    priority: 'High',
    progress: 58,
    budget: 22000,
    dueDate: '2026-12-28',
  },
  {
    id: 'PRJ-105',
    name: 'Mobile Billing Portal',
    client: 'FormCraft Studio',
    owner: 'Lucas Meyer',
    ownerAvatar: '/src/assets/images/avatar_lucas_1796077470105.jpg',
    ownerInitials: 'LM',
    category: 'Engineering',
    status: 'On Hold',
    priority: 'Low',
    progress: 35,
    budget: 14800,
    dueDate: '2027-01-15',
  },
  {
    id: 'PRJ-106',
    name: 'Partner Referral Campaign',
    client: 'Halcyon Labs',
    owner: 'Elena Rostova',
    ownerAvatar: '/src/assets/images/avatar_elena_1796077468979.jpg',
    ownerInitials: 'ER',
    category: 'Marketing',
    status: 'Active',
    priority: 'Medium',
    progress: 66,
    budget: 12600,
    dueDate: '2026-12-14',
  },
  {
    id: 'PRJ-107',
    name: 'SOC2 Compliance Automation',
    client: 'Solaris Pay',
    owner: 'David Chen',
    ownerAvatar: '/src/assets/images/avatar_david_1796077469284.jpg',
    ownerInitials: 'DC',
    category: 'Operations',
    status: 'Completed',
    priority: 'High',
    progress: 100,
    budget: 41000,
    dueDate: '2026-11-19',
  },
  {
    id: 'PRJ-108',
    name: 'Customer Health Scoring',
    client: 'LatticeWork AI',
    owner: 'Priya Nair',
    ownerAvatar: '/src/assets/images/avatar_priya_1796077469741.jpg',
    ownerInitials: 'PN',
    category: 'Product',
    status: 'In Review',
    priority: 'Medium',
    progress: 88,
    budget: 17900,
    dueDate: '2026-12-09',
  },
  {
    id: 'PRJ-109',
    name: 'Multi-Currency Ledger API',
    client: 'Meridian HQ',
    owner: 'Marcus Bellamy',
    ownerAvatar: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    ownerInitials: 'MB',
    category: 'Engineering',
    status: 'Active',
    priority: 'High',
    progress: 47,
    budget: 36500,
    dueDate: '2027-01-08',
  },
  {
    id: 'PRJ-110',
    name: 'Annual Report Microsite',
    client: 'Cairn Analytics',
    owner: 'Lucas Meyer',
    ownerAvatar: '/src/assets/images/avatar_lucas_1796077470105.jpg',
    ownerInitials: 'LM',
    category: 'Design',
    status: 'Completed',
    priority: 'Low',
    progress: 100,
    budget: 9800,
    dueDate: '2026-11-12',
  },
  {
    id: 'PRJ-111',
    name: 'Self-Serve Plan Upgrade Flow',
    client: 'Northstar Commerce',
    owner: 'Marcus Bellamy',
    ownerAvatar: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    ownerInitials: 'MB',
    category: 'Product',
    status: 'Active',
    priority: 'Medium',
    progress: 62,
    budget: 16400,
    dueDate: '2026-12-22',
  },
  {
    id: 'PRJ-112',
    name: 'Regional Warehouse Audit',
    client: 'Kestrel Logistics',
    owner: 'Priya Nair',
    ownerAvatar: '/src/assets/images/avatar_priya_1796077469741.jpg',
    ownerInitials: 'PN',
    category: 'Operations',
    status: 'On Hold',
    priority: 'Low',
    progress: 24,
    budget: 11200,
    dueDate: '2027-01-24',
  },
];

export const INITIAL_TRANSACTIONS: TransactionItem[] = [
  {
    id: 'INV-4821',
    client: 'Northstar Commerce',
    email: 'billing@northstar.co',
    avatarUrl: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    initials: 'NC',
    projectRef: 'Checkout Pipeline Redesign',
    plan: 'Enterprise',
    date: '2026-11-30',
    status: 'Paid',
    amount: 14250,
  },
  {
    id: 'INV-4820',
    client: 'Kestrel Logistics',
    email: 'ap@kestrelops.dev',
    avatarUrl: '/src/assets/images/avatar_david_1796077469284.jpg',
    initials: 'KL',
    projectRef: 'Warehouse Inventory Sync',
    plan: 'Enterprise',
    date: '2026-11-28',
    status: 'Processing',
    amount: 11400,
  },
  {
    id: 'INV-4819',
    client: 'Atelier Flow',
    email: 'elena@atelierflow.io',
    avatarUrl: '/src/assets/images/avatar_elena_1796077468979.jpg',
    initials: 'AF',
    projectRef: 'Brand Design System v3',
    plan: 'Retainer',
    date: '2026-11-25',
    status: 'Paid',
    amount: 9700,
  },
  {
    id: 'INV-4818',
    client: 'VerveCloud',
    email: 'finance@vervecloud.com',
    avatarUrl: '/src/assets/images/avatar_priya_1796077469741.jpg',
    initials: 'VC',
    projectRef: 'Q4 Enterprise Onboarding',
    plan: 'Growth',
    date: '2026-11-22',
    status: 'Overdue',
    amount: 7300,
  },
  {
    id: 'INV-4817',
    client: 'FormCraft Studio',
    email: 'lucas@formcraft.studio',
    avatarUrl: '/src/assets/images/avatar_lucas_1796077470105.jpg',
    initials: 'FS',
    projectRef: 'Mobile Billing Portal',
    plan: 'Sprint',
    date: '2026-11-20',
    status: 'Paid',
    amount: 4950,
  },
  {
    id: 'INV-4816',
    client: 'Solaris Pay',
    email: 'accounts@solarispay.mx',
    initials: 'SP',
    projectRef: 'SOC2 Compliance Automation',
    plan: 'Enterprise',
    date: '2026-11-18',
    status: 'Paid',
    amount: 20500,
  },
  {
    id: 'INV-4815',
    client: 'Halcyon Labs',
    email: 'sofia@halcyonlabs.se',
    initials: 'HL',
    projectRef: 'Partner Referral Campaign',
    plan: 'Growth',
    date: '2026-11-15',
    status: 'Processing',
    amount: 6300,
  },
  {
    id: 'INV-4814',
    client: 'LatticeWork AI',
    email: 'hannah@latticework.ai',
    initials: 'LW',
    projectRef: 'Customer Health Scoring',
    plan: 'Retainer',
    date: '2026-11-12',
    status: 'Paid',
    amount: 8950,
  },
  {
    id: 'INV-4813',
    client: 'Meridian HQ',
    email: 'nadia@meridianhq.io',
    initials: 'MH',
    projectRef: 'Multi-Currency Ledger API',
    plan: 'Enterprise',
    date: '2026-11-08',
    status: 'Overdue',
    amount: 12150,
  },
  {
    id: 'INV-4812',
    client: 'Cairn Analytics',
    email: 'liam@cairnanalytics.uk',
    initials: 'CA',
    projectRef: 'Annual Report Microsite',
    plan: 'Sprint',
    date: '2026-11-04',
    status: 'Paid',
    amount: 4900,
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'TSK-201',
    title: 'Finalize Apple Pay checkout validation',
    project: 'Checkout Pipeline Redesign',
    assignee: 'Marcus Bellamy',
    assigneeAvatar: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    assigneeInitials: 'MB',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-03',
  },
  {
    id: 'TSK-202',
    title: 'QA webhook retry queue for WMS sync',
    project: 'Warehouse Inventory Sync',
    assignee: 'David Chen',
    assigneeAvatar: '/src/assets/images/avatar_david_1796077469284.jpg',
    assigneeInitials: 'DC',
    status: 'Review',
    priority: 'High',
    dueDate: '2026-12-04',
  },
  {
    id: 'TSK-203',
    title: 'Publish Figma token spec to engineering',
    project: 'Brand Design System v3',
    assignee: 'Elena Rostova',
    assigneeAvatar: '/src/assets/images/avatar_elena_1796077468979.jpg',
    assigneeInitials: 'ER',
    status: 'Done',
    priority: 'Medium',
    dueDate: '2026-11-28',
  },
  {
    id: 'TSK-204',
    title: 'Prepare SSO onboarding checklist',
    project: 'Q4 Enterprise Onboarding',
    assignee: 'Priya Nair',
    assigneeAvatar: '/src/assets/images/avatar_priya_1796077469741.jpg',
    assigneeInitials: 'PN',
    status: 'Backlog',
    priority: 'Medium',
    dueDate: '2026-12-10',
  },
  {
    id: 'TSK-205',
    title: 'Audit FX rounding edge cases in JPY/EUR',
    project: 'Multi-Currency Ledger API',
    assignee: 'Marcus Bellamy',
    assigneeAvatar: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    assigneeInitials: 'MB',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-07',
  },
  {
    id: 'TSK-206',
    title: 'Review mobile invoice PDF export layout',
    project: 'Mobile Billing Portal',
    assignee: 'Lucas Meyer',
    assigneeAvatar: '/src/assets/images/avatar_lucas_1796077470105.jpg',
    assigneeInitials: 'LM',
    status: 'Backlog',
    priority: 'Low',
    dueDate: '2026-12-15',
  },
  {
    id: 'TSK-207',
    title: 'Sign-off telemetry weightings with CS team',
    project: 'Customer Health Scoring',
    assignee: 'Priya Nair',
    assigneeAvatar: '/src/assets/images/avatar_priya_1796077469741.jpg',
    assigneeInitials: 'PN',
    status: 'Review',
    priority: 'Medium',
    dueDate: '2026-12-05',
  },
  {
    id: 'TSK-208',
    title: 'Archive SOC2 evidence logs for Q4 audit',
    project: 'SOC2 Compliance Automation',
    assignee: 'David Chen',
    assigneeAvatar: '/src/assets/images/avatar_david_1796077469284.jpg',
    assigneeInitials: 'DC',
    status: 'Done',
    priority: 'High',
    dueDate: '2026-11-26',
  },
];

export const INITIAL_CLIENTS: ClientItem[] = [
  {
    id: 'CL-01',
    company: 'Northstar Commerce',
    contactName: 'Marcus Bellamy',
    email: 'marcus@northstar.co',
    avatarUrl: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    initials: 'NC',
    industry: 'E-Commerce Infrastructure',
    tier: 'Enterprise',
    activeProjects: 2,
    annualValue: 84000,
    status: 'Active',
  },
  {
    id: 'CL-02',
    company: 'Kestrel Logistics',
    contactName: 'David Chen',
    email: 'dchen@kestrelops.dev',
    avatarUrl: '/src/assets/images/avatar_david_1796077469284.jpg',
    initials: 'KL',
    industry: 'Supply Chain Tech',
    tier: 'Enterprise',
    activeProjects: 2,
    annualValue: 68500,
    status: 'Active',
  },
  {
    id: 'CL-03',
    company: 'Atelier Flow',
    contactName: 'Elena Rostova',
    email: 'elena@atelierflow.io',
    avatarUrl: '/src/assets/images/avatar_elena_1796077468979.jpg',
    initials: 'AF',
    industry: 'Design SaaS',
    tier: 'Retainer',
    activeProjects: 1,
    annualValue: 42000,
    status: 'Active',
  },
  {
    id: 'CL-04',
    company: 'VerveCloud',
    contactName: 'Priya Nair',
    email: 'priya@vervecloud.com',
    avatarUrl: '/src/assets/images/avatar_priya_1796077469741.jpg',
    initials: 'VC',
    industry: 'Cloud Operations',
    tier: 'Growth',
    activeProjects: 1,
    annualValue: 36000,
    status: 'Onboarding',
  },
  {
    id: 'CL-05',
    company: 'FormCraft Studio',
    contactName: 'Lucas Meyer',
    email: 'lucas@formcraft.studio',
    avatarUrl: '/src/assets/images/avatar_lucas_1796077470105.jpg',
    initials: 'FS',
    industry: 'Workflow Automation',
    tier: 'Growth',
    activeProjects: 1,
    annualValue: 24800,
    status: 'Paused',
  },
  {
    id: 'CL-06',
    company: 'Solaris Pay',
    contactName: 'Mateo Alvarez',
    email: 'mateo@solarispay.mx',
    initials: 'SP',
    industry: 'Fintech Payments',
    tier: 'Enterprise',
    activeProjects: 1,
    annualValue: 92000,
    status: 'Active',
  },
];

export const INITIAL_TEAM: TeamMemberItem[] = [
  {
    id: 'TM-01',
    name: 'Clara Vance',
    role: 'Operations Director',
    department: 'Operations',
    email: 'clara@flowdesk.io',
    avatarUrl: '/src/assets/images/avatar_clara_1796077467632.jpg',
    initials: 'CV',
    capacity: 82,
    assignedTasks: 5,
    availability: 'Available',
  },
  {
    id: 'TM-02',
    name: 'Marcus Bellamy',
    role: 'Principal Product Lead',
    department: 'Product',
    email: 'marcus@flowdesk.io',
    avatarUrl: '/src/assets/images/avatar_marcus_1796077468181.jpg',
    initials: 'MB',
    capacity: 90,
    assignedTasks: 7,
    availability: 'In Focus',
  },
  {
    id: 'TM-03',
    name: 'Elena Rostova',
    role: 'Creative Director',
    department: 'Design',
    email: 'elena@flowdesk.io',
    avatarUrl: '/src/assets/images/avatar_elena_1796077468979.jpg',
    initials: 'ER',
    capacity: 74,
    assignedTasks: 4,
    availability: 'Available',
  },
  {
    id: 'TM-04',
    name: 'David Chen',
    role: 'Staff Systems Engineer',
    department: 'Engineering',
    email: 'david@flowdesk.io',
    avatarUrl: '/src/assets/images/avatar_david_1796077469284.jpg',
    initials: 'DC',
    capacity: 86,
    assignedTasks: 6,
    availability: 'In Focus',
  },
  {
    id: 'TM-05',
    name: 'Priya Nair',
    role: 'Delivery Operations Lead',
    department: 'Operations',
    email: 'priya@flowdesk.io',
    avatarUrl: '/src/assets/images/avatar_priya_1796077469741.jpg',
    initials: 'PN',
    capacity: 68,
    assignedTasks: 4,
    availability: 'Available',
  },
  {
    id: 'TM-06',
    name: 'Lucas Meyer',
    role: 'Senior UI Engineer',
    department: 'Design',
    email: 'lucas@flowdesk.io',
    avatarUrl: '/src/assets/images/avatar_lucas_1796077470105.jpg',
    initials: 'LM',
    capacity: 52,
    assignedTasks: 3,
    availability: 'Away',
  },
];

export const MONTHLY_REVENUE_SERIES: MonthlyRevenuePoint[] = [
  { month: 'Dec', revenue: 54200, expenses: 31800 },
  { month: 'Jan', revenue: 58900, expenses: 33100 },
  { month: 'Feb', revenue: 61400, expenses: 34200 },
  { month: 'Mar', revenue: 66800, expenses: 35600 },
  { month: 'Apr', revenue: 64500, expenses: 34900 },
  { month: 'May', revenue: 72300, expenses: 37400 },
  { month: 'Jun', revenue: 76900, expenses: 38200 },
  { month: 'Jul', revenue: 81400, expenses: 39800 },
  { month: 'Aug', revenue: 85100, expenses: 41000 },
  { month: 'Sep', revenue: 89700, expenses: 42300 },
  { month: 'Oct', revenue: 94200, expenses: 43800 },
  { month: 'Nov', revenue: 100400, expenses: 45100 },
];
