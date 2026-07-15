
export default function() {
  return [
    {
      title: 'Dashboard',
      to: '/admin/dashboard',
      htmlBefore: '<i class="material-icons">edit</i>',
      htmlAfter: ''
    },
    {
      title: 'Users',
      htmlBefore: '<i class="material-icons">people</i>',
      items: [
        { title: 'All Users',      to: '/admin/users' },
        { title: 'Active Users',   to: '/admin/users/active' },
        { title: 'Blocked Users',  to: '/admin/users/blocked' }
      ]
    },
    {
      title: 'Reports',
      htmlBefore: '<i class="material-icons">assignment</i>',
      items: [
        { title: 'All Reports',     to: '/admin/reports' },
        { title: 'Reported',        to: '/admin/reports/reported' },
        { title: 'In Progress',     to: '/admin/reports/under-review' },
        { title: 'On Hold',         to: '/admin/reports/on-hold' },
        { title: 'Approved',        to: '/admin/reports/approved' },
        { title: 'Rejected',        to: '/admin/reports/rejected' }
      ]
    },
    {
      title: 'Support',
      htmlBefore: '<i class="material-icons">help_outline</i>',
      items: [
        { title: 'Messages', to: '/admin/support-messages' }
      ]
    },
    {
      title: 'Settings',
      htmlBefore: '<i class="material-icons">settings</i>',
      items: [
        { title: 'Support Settings', to: '/admin/support-settings' },
        { title: 'Image Provider', to: '/admin/settings/image-provider' },
        { title: 'Report Roles',    to: '/admin/roles' },
        { title: 'Report Scam Categories', to: '/admin/incident-types' },
        { title: 'Report Platforms Type',       to: '/admin/platforms' }
      ]
    }
  ];
}
