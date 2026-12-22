type JobPriority = 'low' | 'normal' | 'high' | 'critical'
type JobState = 'queued' | 'running' | 'complete' | 'blocked'
type JobCategory = 'runtime' | 'quality' | 'delivery' | 'research'

interface JobDefinition {
  key: string;
  title: string;
  category: JobCategory;
  priority: JobPriority;
  estimate: number;
  enabled: boolean;
  status: JobState;
  dependencies: string[];
  canStart: (completedKeys: string[]) => boolean;
}

interface PlanOptions {
  completedKeys?: string[];
  limit?: number;
}

interface CategorySummary {
  category: JobCategory;
  count: number;
  estimate: number;
}

interface JobSummary {
  state: JobState;
  selectedKeys: string[];
  selectedCount: number;
  completedCount: number;
  totalEstimate: number;
  categorySummaries: CategorySummary[];
}

const jobs:JobDefinition[] = [
  {
    key: 'job-001',
    title: 'Load application settings',
    category: 'runtime',
    priority: 'critical',
    estimate: 12,
    enabled: true,
    status: 'queued',
    dependencies: [],
    canStart: (completedKeys) => true
  },
  {
    key: 'job-002',
    title: 'Validate environment variables',
    category: 'quality',
    priority: 'high',
    estimate: 8,
    enabled: true,
    status: 'queued',
    dependencies: ['job-001'],
    canStart: (completedKeys) => completedKeys.includes('job-001')
  },
  {
    key: 'job-003',
    title: 'Initialize cache',
    category: 'runtime',
    priority: 'normal',
    estimate: 15,
    enabled: true,
    status: 'queued',
    dependencies: ['job-001'],
    canStart: (completedKeys) => completedKeys.includes('job-001')
  },
  {
    key: 'job-004',
    title: 'Build route manifest',
    category: 'delivery',
    priority: 'high',
    estimate: 20,
    enabled: true,
    status: 'queued',
    dependencies: ['job-002', 'job-003'],
    canStart: (completedKeys) => completedKeys.includes('job-002') && completedKeys.includes('job-003')
  },
  {
    key: 'job-005',
    title: 'Run accessibility checks',
    category: 'quality',
    priority: 'normal',
    estimate: 18,
    enabled: true,
    status: 'queued',
    dependencies: ['job-004'],
    canStart: (completedKeys) => completedKeys.includes('job-004')
  },
  {
    key: 'job-006',
    title: 'Prepare release notes',
    category: 'delivery',
    priority: 'low',
    estimate: 10,
    enabled: true,
    status: 'queued',
    dependencies: ['job-002'],
    canStart: (completedKeys) => completedKeys.includes('job-002')
  },
  {
    key: 'job-007',
    title: 'Collect performance metrics',
    category: 'research',
    priority: 'normal',
    estimate: 25,
    enabled: true,
    status: 'queued',
    dependencies: ['job-004', 'job-006'],
    canStart: (completedKeys) => completedKeys.includes('job-004') && completedKeys.includes('job-006')
  },
  {
    key: 'job-008',
    title: 'Review deployment plan',
    category: 'delivery',
    priority: 'critical',
    estimate: 14,
    enabled: true,
    status: 'queued',
    dependencies: ['job-005', 'job-007'],
    canStart: (completedKeys) => completedKeys.includes('job-005') && completedKeys.includes('job-007')
  },
  {
    key: 'job-009',
    title: 'Audit dependency changes',
    category: 'quality',
    priority: 'high',
    estimate: 16,
    enabled: true,
    status: 'queued',
    dependencies: ['job-003'],
    canStart: (completedKeys) => completedKeys.includes('job-003')
  },
  {
    key: 'job-010',
    title: 'Publish deployment summary',
    category: 'research',
    priority: 'normal',
    estimate: 6,
    enabled: true,
    status: 'queued',
    dependencies: ['job-008', 'job-009'],
    canStart: (completedKeys) => completedKeys.includes('job-008') && completedKeys.includes('job-009')
  }
]

function getReadyJobs(
  items:JobDefinition[],
  completedKeys:string[]
):JobDefinition[] {
  return items.filter((job) => job.enabled && job.status === 'queued' && job.canStart(completedKeys))
}

function getPriorityWeight(priority:JobPriority):number {
  switch (priority) {
    case 'critical':
      return 4
    case 'high':
      return 3
    case 'normal':
      return 2
    case 'low':
      return 1
    default:
      return 0
  }
}

function orderJobs(items:JobDefinition[]):JobDefinition[] {
  return items.toSorted((left, right) => {
    const priorityDifference = getPriorityWeight(right.priority) - getPriorityWeight(left.priority)
    const estimateDifference = left.estimate - right.estimate

    return priorityDifference || estimateDifference
  })
}

function getCategorySummaries(items:JobDefinition[]):CategorySummary[] {
  const categories:JobCategory[] = [
    'runtime',
    'quality',
    'delivery',
    'research'
  ]

  return categories.map((category) => {
    const matchingJobs = items.filter((job) => job.category === category)
    const estimate = matchingJobs.reduce((total, job) => total + job.estimate, 0)

    return {
      category,
      count: matchingJobs.length,
      estimate
    }
  })
}

function createJobSummary(
  items:JobDefinition[],
  options:PlanOptions
):JobSummary {
  const completedKeys = options.completedKeys ?? []
  const readyJobs = orderJobs(getReadyJobs(items, completedKeys))
  const selectedJobs = readyJobs.slice(0, options.limit ?? readyJobs.length)
  const completedCount = completedKeys.length
  const totalEstimate = selectedJobs.reduce((total, job) => total + job.estimate, 0)
  const hasSelectedJobs = !!selectedJobs.length
  const state:JobState = hasSelectedJobs ? 'running' : 'blocked'

  return {
    state,
    selectedKeys: selectedJobs.map((job) => job.key),
    selectedCount: selectedJobs.length,
    completedCount,
    totalEstimate,
    categorySummaries: getCategorySummaries(selectedJobs)
  }
}

function formatCategorySummary(summary:CategorySummary):string {
  return `${summary.category}: ${summary.count} jobs (${summary.estimate} min)`
}

function formatJobSummary(summary:JobSummary):string[] {
  const header = `Plan status: ${summary.state}`
  const progress = `Completed: ${summary.completedCount}`
  const selection = `Selected: ${summary.selectedCount}`
  const estimate = `Estimated time: ${summary.totalEstimate} minutes`

  const categoryLines = summary.categorySummaries.map((categorySummary) => {
    return formatCategorySummary(categorySummary)
  })

  return [
    header,
    progress,
    selection,
    estimate,
    ...categoryLines
  ]
}

function buildPlan(
  items:JobDefinition[],
  options:PlanOptions
) {
  const summary = createJobSummary(items, options)
  const lines = formatJobSummary(summary)
  const isEmpty = summary.selectedCount === 0

  return {
    summary,
    lines,
    isEmpty
  }
}

const plan = buildPlan(
  jobs,
  {
    completedKeys: ['job-001'],
    limit: 6
  }
)

export { plan }
