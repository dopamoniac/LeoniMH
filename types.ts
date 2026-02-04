
export type Status = 'G' | 'O' | 'R'; // Green, Orange, Red
export type Dept = 'OPEX' | 'Quality' | 'Production' | 'HR' | 'Logistics' | 'Finance' | 'Maintenance' | 'HSE';

export interface KPIEntry {
  id: string;
  date: string;
  shift: 'S1' | 'S2' | 'S3';
  line: string;
  
  // Basic Inputs
  plannedHC: number;
  actualHC: number;
  absentHC: number;
  plannedMinutes: number;
  unplannedDowntime: number;
  actualOutput: number;
  scrapQty: number;
  reworkQty: number;
  
  // Master Data at time of entry
  stdCycleTime: number; // seconds
  unitCost: number; // €
  laborCostPerMin: number; // €
}

export interface ComputedKPI {
  id: string;
  date: string;
  efficiency: number;
  scrapRate: number;
  scrapCost: number;
  reworkRate: number;
  absenteeismRate: number;
  downtimeRate: number;
  status: Status;
}

export interface Action {
  id: string;
  title: string;
  owner: string;
  department: Dept;
  dueDate: string;
  status: 'Open' | 'Closed' | 'Overdue' | 'In Progress';
  priority: 'L1' | 'L2' | 'L3';
  abnormalityId?: string;
  createdAt: string;
}

export interface Abnormality {
  id: string;
  type: 'Safety' | 'Quality' | 'Delivery' | 'Cost' | 'Morale';
  description: string;
  zone: string;
  shift: string;
  escalation: 'L1' | 'L2' | 'L3';
  timestamp: string;
  resolved: boolean;
}

export interface CIProject {
  id: string;
  title: string;
  owner: string;
  status: 'Idea' | 'A3' | 'Execution' | 'Standardize' | 'Sustained';
  expectedSavings: number;
  realizedSavings: number;
  impactedKPI: string;
}

export interface VSMStep {
  id: string;
  name: string;
  cycleTime: number;
  changeover: number;
  uptime: number;
  scrap: number;
  wip: number;
  operators: number;
}
