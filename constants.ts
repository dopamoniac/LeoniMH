
import { KPIEntry, Action, Abnormality, CIProject, VSMStep } from './types';

export const INITIAL_ENTRIES: KPIEntry[] = [
  {
    id: '1',
    date: '2024-05-20',
    shift: 'S1',
    line: 'L_MH_01',
    plannedHC: 42,
    actualHC: 40,
    absentHC: 2,
    plannedMinutes: 480,
    unplannedDowntime: 15,
    actualOutput: 1180,
    scrapQty: 8,
    reworkQty: 35,
    stdCycleTime: 22,
    unitCost: 15.5,
    laborCostPerMin: 0.25
  },
  {
    id: '2',
    date: '2024-05-21',
    shift: 'S1',
    line: 'L_MH_01',
    plannedHC: 42,
    actualHC: 38,
    absentHC: 4,
    plannedMinutes: 480,
    unplannedDowntime: 55,
    actualOutput: 980,
    scrapQty: 22,
    reworkQty: 65,
    stdCycleTime: 22,
    unitCost: 15.5,
    laborCostPerMin: 0.25
  },
  {
    id: '3',
    date: '2024-05-22',
    shift: 'S1',
    line: 'L_MH_01',
    plannedHC: 42,
    actualHC: 41,
    absentHC: 1,
    plannedMinutes: 480,
    unplannedDowntime: 20,
    actualOutput: 1120,
    scrapQty: 14,
    reworkQty: 40,
    stdCycleTime: 22,
    unitCost: 15.5,
    laborCostPerMin: 0.25
  }
];

export const INITIAL_ACTIONS: Action[] = [
  { id: 'a1', title: 'Check crimping force sensor on St.4', owner: 'Amine B.', department: 'Maintenance', dueDate: '2024-05-24', status: 'In Progress', priority: 'L2', createdAt: '2024-05-21' },
  { id: 'a2', title: '5S audit for zone MH-West', owner: 'Mounir S.', department: 'OPEX', dueDate: '2024-05-22', status: 'Open', priority: 'L1', createdAt: '2024-05-20' },
  { id: 'a3', title: 'Review material shortage root cause', owner: 'Salma K.', department: 'Logistics', dueDate: '2024-05-21', status: 'Overdue', priority: 'L3', createdAt: '2024-05-18' }
];

export const INITIAL_ABNORMALITIES: Abnormality[] = [
  { id: 'ab1', type: 'Delivery', description: 'Container blockage at Port Rades', zone: 'Shipment', shift: 'S1', escalation: 'L3', timestamp: '2024-05-22T08:30:00', resolved: false },
  { id: 'ab2', type: 'Quality', description: 'Sudden spike in scrap - Line 05', zone: 'Assembly', shift: 'S1', escalation: 'L2', timestamp: '2024-05-22T09:15:00', resolved: false }
];

export const INITIAL_VSM: VSMStep[] = [
  { id: 'v1', name: 'Cutting', cycleTime: 4, changeover: 30, uptime: 95, scrap: 0.5, wip: 250, operators: 1 },
  { id: 'v2', name: 'Crimping', cycleTime: 12, changeover: 15, uptime: 90, scrap: 1.2, wip: 800, operators: 2 },
  { id: 'v3', name: 'Assembly', cycleTime: 120, changeover: 0, uptime: 98, scrap: 0.8, wip: 120, operators: 12 },
  { id: 'v4', name: 'Electrical Test', cycleTime: 15, changeover: 5, uptime: 99, scrap: 0.2, wip: 30, operators: 1 },
  { id: 'v5', name: 'Packing', cycleTime: 25, changeover: 0, uptime: 100, scrap: 0, wip: 10, operators: 1 }
];
