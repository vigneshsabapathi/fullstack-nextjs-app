export const complianceModules = {
  'all-compliance': {
    name: 'All Compliance',
    description: 'Comprehensive compliance dashboard',
    icon: 'FileText',
    color: 'blue'
  },
  'master-data': {
    name: 'Master Data',
    description: 'Company information and compliance data',
    icon: 'Database',
    color: 'green'
  },
  'gst': {
    name: 'GST',
    description: 'Goods and Services Tax compliance',
    icon: 'Receipt',
    color: 'orange'
  },
  'income-tax': {
    name: 'Income Tax',
    description: 'Income tax returns and TDS management',
    icon: 'IndianRupee',
    color: 'purple'
  },
  'esi': {
    name: 'ESI',
    description: 'Employee State Insurance compliance',
    icon: 'Shield',
    color: 'cyan'
  },
  'pf': {
    name: 'PF',
    description: 'Provident Fund compliance management',
    icon: 'PiggyBank',
    color: 'pink'
  },
  'professional-tax': {
    name: 'Professional Tax',
    description: 'Professional tax compliance by state',
    icon: 'Briefcase',
    color: 'indigo'
  }
};

export type ComplianceModule = keyof typeof complianceModules;
