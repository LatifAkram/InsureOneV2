export interface Activity {
  id: string
  title: string
  description: string
  time: string
  color: 'purple' | 'blue' | 'green'
}

export const mockActivities: Activity[] = [
  {
    id: '1',
    title: 'Auto Policy Renewed',
    description: 'POL-2024-1847',
    time: '2 days ago',
    color: 'purple',
  },
  {
    id: '2',
    title: 'Claim Filed — Glass Damage',
    description: 'CLM-2024-2847',
    time: '5 days ago',
    color: 'blue',
  },
  {
    id: '3',
    title: 'Premium Payment Received',
    description: '$1,200',
    time: 'Mar 1, 2025',
    color: 'green',
  },
]
