function slugify(value = '') {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function isListScreen(item) {
  return /\blist\b/i.test(item.screen);
}

function isCreateScreen(item) {
  return !isListScreen(item) && /\bcreate\b/i.test(item.screen);
}

function isRecordDetailScreen(item) {
  if (isListScreen(item) || isCreateScreen(item)) return false;
  if (/\bdetails?\b/i.test(item.screen)) return true;
  return item.view === 'detail' && /^(profile|preview|purchase invoice|receipt attachment)$/i.test(item.screen.trim());
}

function isEditScreen(item) {
  if (isListScreen(item) || isCreateScreen(item)) return false;
  return /\bedit(or)?\b/i.test(item.screen);
}

function hideFromTabs(item, screens) {
  if (item.showInTabs) return false;
  if (item.hideFromTabs) return true;
  if (isCreateScreen(item)) return true;
  if (!screens.some((entry) => entry.view === 'table')) return false;
  if (screens[0] === item && (isRecordDetailScreen(item) || isEditScreen(item))) return false;
  return isRecordDetailScreen(item) || isEditScreen(item);
}

function screenTokens(value = '') {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token && !['list', 'detail', 'details', 'edit', 'editor', 'and', 'the'].includes(token));
}

function namesRelated(table, action) {
  const actionTokens = screenTokens(action.screen);
  const tableTokens = screenTokens(table.screen);
  return actionTokens.some((token) => tableTokens.some((part) => part.startsWith(token) || token.startsWith(part)));
}

function ownerTable(screens, action) {
  const index = screens.indexOf(action);
  const tables = screens.filter((entry) => entry.view === 'table');
  const precedingTables = screens.slice(0, index).filter((entry) => entry.view === 'table');
  const related = tables.filter((entry) => namesRelated(entry, action));

  if (related.length) {
    return [...related].reverse().find((entry) => screens.indexOf(entry) < index) || related[0];
  }

  if (action.data) {
    const sameData =
      [...precedingTables].reverse().find((entry) => entry.data === action.data) ||
      tables.find((entry) => entry.data === action.data);
    if (sameData) return sameData;
  }

  return precedingTables.at(-1) || tables[0] || null;
}

function tableActions(table, screens) {
  const hiddenActions = screens.filter((entry) => hideFromTabs(entry, screens) && (isRecordDetailScreen(entry) || isEditScreen(entry)));
  const owned = hiddenActions.filter((entry) => ownerTable(screens, entry) === table);
  const primaryTable = screens.find((entry) => entry.view === 'table');
  const inherited =
    table === primaryTable
      ? hiddenActions.filter((entry) => {
          const owner = ownerTable(screens, entry);
          if (owner === table) return false;
          if (screens.some((candidate) => candidate.view === 'table' && namesRelated(candidate, entry))) return false;
          return !entry.data || !table.data || entry.data === table.data;
        })
      : [];
  const actions = [...owned, ...inherited];

  return {
    detailScreen: actions.find((entry) => isRecordDetailScreen(entry)),
    editScreen: actions.find((entry) => isEditScreen(entry)),
  };
}

function defineModule({ panel, module, heading, subtitle, cta, workflow, constraint, screens }) {
  const moduleSlug = slugify(module);
  const pathFor = (name) => `/${panel}/${moduleSlug}/${slugify(name)}`;
  const createScreen = screens.find((item) => isCreateScreen(item));
  const tabScreens = screens.filter((item) => !hideFromTabs(item, screens));
  const tabs = tabScreens.map((item) => item.screen);
  const listScreen =
    tabScreens.find((item) => ['table', 'dashboard', 'plans'].includes(item.view)) || tabScreens[0] || screens[0];
  const createLabel = /\bcreate\b/i.test(cta) ? cta : createScreen ? `+ ${createScreen.screen}` : cta;
  const ctaPointsToHidden = screens.some(
    (entry) => hideFromTabs(entry, screens) && new RegExp(entry.screen.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(cta),
  );
  const listCtaIsRecordAction = ctaPointsToHidden || /\b(details?|edit(or)?|profile|preview)\b/i.test(cta);

  return screens.map((item, index) => {
    const tabIndex = tabScreens.findIndex((entry) => entry.screen === item.screen);
    const nextTab = tabIndex >= 0 ? tabScreens[tabIndex + 1] : null;
    const { detailScreen, editScreen } = item.view === 'table' ? tableActions(item, screens) : {};
    let screenCta = cta;
    let screenCtaTo = screens[index + 1] ? pathFor(screens[index + 1].screen) : pathFor(screens[0].screen);

    if (hideFromTabs(item, screens)) {
      const owner = ownerTable(screens, item) || listScreen;
      screenCta = `Back to ${owner.screen}`;
      screenCtaTo = pathFor(owner.screen);
    } else if (item.screen === listScreen.screen) {
      screenCta = createScreen ? createLabel : listCtaIsRecordAction ? '' : cta;
      screenCtaTo = createScreen
        ? pathFor(createScreen.screen)
        : nextTab
          ? pathFor(nextTab.screen)
          : pathFor(listScreen.screen);
    } else if (nextTab) {
      screenCta = `${nextTab.screen} →`;
      screenCtaTo = pathFor(nextTab.screen);
    } else if (createScreen) {
      screenCta = createLabel;
      screenCtaTo = pathFor(createScreen.screen);
    } else {
      screenCta = listCtaIsRecordAction ? '' : cta;
      screenCtaTo = pathFor(listScreen.screen);
    }

    return {
      id: `${panel}-${moduleSlug}-${slugify(item.screen)}`,
      panel,
      module,
      screen: item.screen,
      path: pathFor(item.screen),
      heading,
      subtitle,
      cta: screenCta,
      ctaTo: screenCtaTo,
      tabs,
      workflow,
      constraint,
      hideFromTabs: hideFromTabs(item, screens),
      detailTo: detailScreen ? pathFor(detailScreen.screen) : '',
      editTo: editScreen ? pathFor(editScreen.screen) : '',
      listTo: pathFor(listScreen.screen),
      listData: listScreen.data || item.data || '',
      ...item,
    };
  });
}

export const screens = [
  ...defineModule({
    panel: 'super-admin',
    module: 'Platform Dashboard',
    heading: 'Platform overview',
    subtitle: 'View platform health and subscription performance',
    cta: '+ Create tenant',
    workflow: 'Drill into businesses and subscriptions → export aggregate statistics',
    constraint: 'Dashboard totals come from live platform records where they are available.',
    screens: [
      { screen: 'Overview', view: 'dashboard', dashboard: 'platform', ctaTo: '/super-admin/tenant-management/create-tenant' },
      { screen: 'Revenue trends', view: 'dashboard', dashboard: 'platform' },
      { screen: 'Business registrations', view: 'table', data: 'tenants', columns: [
        { key: 'name', label: 'BUSINESS' }, { key: 'type', label: 'TYPE' }, { key: 'updated', label: 'UPDATED' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Active plans', view: 'plans' },
      { screen: 'Support backlog', view: 'table', data: 'tickets', columns: [
        { key: 'name', label: 'SUBJECT' }, { key: 'tenant', label: 'BUSINESS' }, { key: 'updated', label: 'UPDATED' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin',
    module: 'Tenant Management',
    heading: 'Tenant Management',
    subtitle: 'Register and manage independent businesses',
    cta: 'Create tenant →',
    workflow: 'Create tenant → invite owner → activate or suspend → review usage',
    constraint: 'Tenant records stay current with the latest platform updates.',
    screens: [
      { screen: 'Tenant list', view: 'table', data: 'tenants', columns: [
        { key: 'name', label: 'NAME' }, { key: 'code', label: 'CODE' }, { key: 'slug', label: 'SLUG' }, { key: 'status', label: 'STATUS' }, { key: 'businessType', label: 'BUSINESS TYPE' },
      ] },
      { screen: 'Create tenant', view: 'form', fields: [
        { label: 'Name', value: '' }, { label: 'Code', value: '' }, { label: 'Slug', value: '' }, { label: 'Business type', value: '' }, { label: 'Owner', value: '' }, { label: 'Owner email', value: '' }, { label: 'Owner phone', value: '' }, { label: 'Branch name', value: 'Main Branch' }, { label: 'Branch code', value: 'main' },
      ] },
      { screen: 'Tenant detail', view: 'detail', data: 'tenants' },
      { screen: 'Edit tenant', view: 'tenant-editor', data: 'tenants' },
      { screen: 'Suspension history', view: 'table', data: 'tenants', detailTo: '/super-admin/tenant-management/tenant-detail', columns: [
        { key: 'name', label: 'BUSINESS' }, { key: 'code', label: 'CODE' }, { key: 'slug', label: 'SLUG' }, { key: 'ownerId', label: 'OWNER ID' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Business Types', heading: 'Business Types', subtitle: 'Define default packages for each business type', cta: 'Editor →',
    workflow: 'Create type → assign default modules → publish', constraint: 'Business types are created and updated from this console.',
    screens: [
      { screen: 'Business type list', view: 'table', data: 'businessTypes', columns: [
        { key: 'name', label: 'TYPE' }, { key: 'modules', label: 'MODULES' }, { key: 'tenants', label: 'TENANTS' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Create business type', view: 'business-type-editor', data: 'businessTypes' },
      { screen: 'Editor', view: 'business-type-editor', data: 'businessTypes' },
      { screen: 'Default module assignment', view: 'table', data: 'modules', columns: [
        { key: 'name', label: 'MODULE' }, { key: 'code', label: 'CODE' }, { key: 'plans', label: 'PLANS' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Module Management', heading: 'Module Management', subtitle: 'Control the platform module catalogue', cta: 'Detail →',
    workflow: 'Register module → publish permissions → review tenant overrides', constraint: 'Modules are created and updated from this console.',
    screens: [
      { screen: 'Module catalogue', view: 'table', data: 'modules', columns: [
        { key: 'name', label: 'MODULE' }, { key: 'code', label: 'CODE' }, { key: 'permissions', label: 'PERMISSIONS' }, { key: 'plans', label: 'PLANS' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Create module', view: 'form', fields: [
        { label: 'Name', value: '' }, { label: 'Code', value: '' }, { label: 'Permissions', value: '' }, { label: 'Dependencies', value: '' },
      ] },
      { screen: 'Detail', view: 'detail', data: 'modules' },
      { screen: 'Edit module', view: 'module-editor', data: 'modules' },
      { screen: 'Permission registry', view: 'table', data: 'modules', columns: [
        { key: 'name', label: 'MODULE' }, { key: 'code', label: 'CODE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Tenant overrides', view: 'table', data: 'tenants', disableRowClick: true, columns: [
        { key: 'name', label: 'BUSINESS' }, { key: 'plan', label: 'PLAN' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Subscription Plans', heading: 'Subscription Plans', subtitle: 'Define software packages for customers', cta: 'Create/edit →',
    workflow: 'Create plan → publish version → archive old plan', constraint: 'The platform API does not expose subscription plans yet.',
    screens: [
      { screen: 'Plan list', view: 'plans' },
      { screen: 'Create/edit', view: 'form', fields: [
        { label: 'Name', value: 'Growth' }, { label: 'Price', value: '$30 / month' }, { label: 'Users', value: '15' }, { label: 'Branches', value: '3' },
      ] },
      { screen: 'Comparison', view: 'plans' },
      { screen: 'Price versions', view: 'table', data: 'plans', columns: [
        { key: 'name', label: 'PLAN' }, { key: 'price', label: 'PRICE' }, { key: 'users', label: 'USERS' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Subscriptions and Billing', heading: 'Subscriptions and Billing', subtitle: 'Review tenant subscriptions and invoices', cta: 'Tenant billing detail →',
    workflow: 'Review subscription → inspect invoice → follow renewal', constraint: 'The platform API does not expose billing records yet.',
    screens: [
      { screen: 'Subscriptions list', view: 'table', data: 'subscriptions', columns: [
        { key: 'name', label: 'BUSINESS' }, { key: 'plan', label: 'PLAN' }, { key: 'renewal', label: 'RENEWAL' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Tenant billing detail', view: 'detail', data: 'subscriptions' },
      { screen: 'Invoice/payment records', view: 'table', data: 'invoices', columns: [
        { key: 'name', label: 'INVOICE' }, { key: 'tenant', label: 'BUSINESS' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Renewal calendar', view: 'table', data: 'subscriptions', columns: [
        { key: 'name', label: 'BUSINESS' }, { key: 'renewal', label: 'RENEWAL' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Feature Flags', heading: 'Feature Flags', subtitle: 'Control staged platform rollouts', cta: 'Targeting editor →',
    workflow: 'Create flag → target audience → review rollout history', constraint: 'The platform API does not expose feature flags yet.',
    screens: [
      { screen: 'Flag list', view: 'table', data: 'featureFlags', columns: [
        { key: 'name', label: 'FLAG' }, { key: 'audience', label: 'AUDIENCE' }, { key: 'rollout', label: 'ROLLOUT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Targeting editor', view: 'form', fields: [{ label: 'Flag', value: 'offline-pos' }, { label: 'Audience', value: 'Cashier' }, { label: 'Rollout', value: '40%' }] },
      { screen: 'Rollout history', view: 'table', data: 'featureFlags', columns: [
        { key: 'name', label: 'FLAG' }, { key: 'rollout', label: 'ROLLOUT' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Announcements and Maintenance', heading: 'Announcements and Maintenance', subtitle: 'Publish notices and maintenance windows', cta: 'Compose →',
    workflow: 'Compose → preview → publish → monitor maintenance', constraint: 'The platform API does not expose announcements yet.',
    screens: [
      { screen: 'Announcement list', view: 'table', data: 'announcements', columns: [
        { key: 'name', label: 'TITLE' }, { key: 'audience', label: 'AUDIENCE' }, { key: 'date', label: 'DATE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Compose', view: 'form', fields: [{ label: 'Title', value: '' }, { label: 'Audience', value: 'All tenants' }, { label: 'Message', value: '' }] },
      { screen: 'Preview', view: 'detail', data: 'announcements' },
      { screen: 'Maintenance status', view: 'detail', data: 'announcements' },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Support Tickets', heading: 'Support Tickets', subtitle: 'Resolve customer issues with traceable support conversations', cta: 'Details →',
    workflow: 'Reply → assign → resolve → reopen', constraint: 'The platform API does not expose support tickets yet.',
    screens: [
      { screen: 'Ticket inbox', view: 'table', data: 'tickets', columns: [
        { key: 'name', label: 'SUBJECT' }, { key: 'tenant', label: 'BUSINESS' }, { key: 'updated', label: 'UPDATED' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Details', view: 'detail', data: 'tickets' },
      { screen: 'Conversation', view: 'feed', data: 'tickets' },
      { screen: 'Attachment preview', view: 'detail', data: 'tickets' },
      { screen: 'Assignments', view: 'table', data: 'administrators', columns: [
        { key: 'name', label: 'AGENT' }, { key: 'role', label: 'ROLE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Platform Administrators and Roles', heading: 'Platform Administrators and Roles', subtitle: 'Manage platform accounts and permissions', cta: 'Invitation →',
    workflow: 'Invite admin → assign role → review access', constraint: 'Administrators are created from this console.',
    screens: [
      { screen: 'Platform accounts', view: 'table', data: 'administrators', columns: [
        { key: 'name', label: 'NAME' }, { key: 'role', label: 'ROLE' }, { key: 'email', label: 'EMAIL' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Invitation', view: 'form', fields: [{ label: 'Email', value: '' }, { label: 'Role', value: 'Support lead' }] },
      { screen: 'Create admin', view: 'form', showInTabs: true, fields: [
        { label: 'Name', value: '' }, { label: 'Email', value: '' }, { label: 'Password', value: '' },
      ] },
      { screen: 'Role and permission editor', view: 'form', fields: [{ label: 'Role', value: 'Support lead' }, { label: 'Permissions', value: 'Tickets, tenants' }] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Security and Devices', heading: 'Security and Devices', subtitle: 'Review login activity, sessions, and alerts', cta: 'Session list →',
    workflow: 'Review login → inspect session → revoke access', constraint: 'The platform API does not expose security events yet.',
    screens: [
      { screen: 'Login activity', view: 'table', data: 'loginActivity', columns: [
        { key: 'name', label: 'USER' }, { key: 'device', label: 'DEVICE' }, { key: 'location', label: 'LOCATION' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Session list', view: 'table', data: 'sessions', columns: [
        { key: 'name', label: 'USER' }, { key: 'device', label: 'DEVICE' }, { key: 'lastSeen', label: 'LAST SEEN' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Device details', view: 'detail', data: 'sessions' },
      { screen: 'Security alerts', view: 'table', data: 'loginActivity', columns: [
        { key: 'name', label: 'USER' }, { key: 'device', label: 'DEVICE' }, { key: 'time', label: 'TIME' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Audit Logs', heading: 'Audit Logs', subtitle: 'Trace platform administration activity', cta: 'Detail →',
    workflow: 'Filter events → open detail → export request', constraint: 'Audit rows are loaded from live platform activity.',
    screens: [
      { screen: 'Audit list', view: 'table', data: 'auditLogs', columns: [
        { key: 'name', label: 'EVENT' }, { key: 'actor', label: 'ACTOR' }, { key: 'target', label: 'TARGET' }, { key: 'time', label: 'TIME' },
      ] },
      { screen: 'Detail', view: 'detail', data: 'auditLogs' },
      { screen: 'Filter', view: 'form', fields: [{ label: 'Actor', value: '' }, { label: 'Event', value: '' }, { label: 'Date', value: '24 Dec 2026' }] },
      { screen: 'Export request', view: 'form', fields: [{ label: 'Range', value: 'December 2026' }, { label: 'Format', value: 'CSV' }] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'System Health and Jobs', heading: 'System Health and Jobs', subtitle: 'Monitor queues and failed background jobs', cta: 'Queues →',
    workflow: 'Review health → inspect queue → retry failed job', constraint: 'The platform API does not expose system jobs yet.',
    screens: [
      { screen: 'Health overview', view: 'dashboard', dashboard: 'health' },
      { screen: 'Queues', view: 'table', data: 'jobs', columns: [
        { key: 'name', label: 'JOB' }, { key: 'queue', label: 'QUEUE' }, { key: 'attempts', label: 'ATTEMPTS' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Failed jobs', view: 'table', data: 'jobs', columns: [
        { key: 'name', label: 'JOB' }, { key: 'queue', label: 'QUEUE' }, { key: 'attempts', label: 'ATTEMPTS' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Job details', view: 'detail', data: 'jobs' },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Usage and Storage', heading: 'Usage and Storage', subtitle: 'Track tenant consumption against plan limits', cta: 'Tenant usage list →',
    workflow: 'Review usage → open tenant → send limit alert', constraint: 'The platform API does not expose usage records yet.',
    screens: [
      { screen: 'Usage dashboard', view: 'dashboard', dashboard: 'usage' },
      { screen: 'Tenant usage list', view: 'table', data: 'tenantUsage', columns: [
        { key: 'name', label: 'BUSINESS' }, { key: 'storage', label: 'STORAGE' }, { key: 'users', label: 'USERS' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Limit alerts', view: 'table', data: 'tenantUsage', columns: [
        { key: 'name', label: 'BUSINESS' }, { key: 'storage', label: 'STORAGE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'super-admin', module: 'Platform Settings and Analytics', heading: 'Platform Settings and Analytics', subtitle: 'Manage global settings and analytics', cta: 'Analytics trends →',
    workflow: 'Update setting → review analytics → inspect history', constraint: 'Settings history uses listAuditLogs. Other settings have no platform method yet.',
    screens: [
      { screen: 'Global settings', view: 'form', fields: [{ label: 'Platform name', value: 'tenantSaaS' }, { label: 'Support email', value: 'support@example.com' }, { label: 'Default currency', value: 'USD' }] },
      { screen: 'Analytics trends', view: 'dashboard', dashboard: 'platform' },
      { screen: 'System configuration history', view: 'table', data: 'auditLogs', columns: [
        { key: 'name', label: 'EVENT' }, { key: 'actor', label: 'ACTOR' }, { key: 'time', label: 'TIME' },
      ] },
    ],
  }),

  ...defineModule({
    panel: 'business-admin', module: 'Business Dashboard', heading: 'Business overview', subtitle: 'Review branch sales, gross profit and items due for replenishment.', cta: '+ New sale',
    workflow: 'Filter → drill down to transactions → export summary', constraint: 'Totals reflect demonstration branch data.',
    screens: [
      { screen: 'Overview', view: 'dashboard', dashboard: 'business' },
      { screen: 'Trends', view: 'dashboard', dashboard: 'business' },
      { screen: 'Top customers & products', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' }, { key: 'quantity', label: 'QUANTITY' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Low stock', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' }, { key: 'quantity', label: 'QUANTITY' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Filters', view: 'form', fields: [{ label: 'Branch', value: 'Riyadh Central' }, { label: 'Period', value: 'December 2026' }] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Branches and Warehouses', heading: 'Branches and Warehouses', subtitle: 'Manage locations and assigned staff', cta: 'Warehouse list/detail →',
    workflow: 'Create branch → add warehouse → assign staff', constraint: 'Branch records are loaded from POST /api/v1/tenant. Warehouse pages stay in place with their current design.',
    screens: [
      { screen: 'Branch list', view: 'table', data: 'branches', disableRowClick: true, detailTo: '/business-admin/branches-and-warehouses/branch-detail', editTo: '/business-admin/branches-and-warehouses/edit-branch', cta: '+ Add Branch', ctaTo: '/business-admin/branches-and-warehouses/create-branch', columns: [
        { key: 'name', label: 'BRANCH' }, { key: 'code', label: 'CODE' }, { key: 'address', label: 'ADDRESS' }, { key: 'phone', label: 'PHONE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Create branch', view: 'form', fields: [
        { label: 'Name', value: '' }, { label: 'Code', value: '' }, { label: 'Address', value: '' }, { label: 'Phone', value: '' },
      ] },
      { screen: 'Branch detail', view: 'detail', data: 'branches' },
      { screen: 'Edit branch', view: 'branch-editor', data: 'branches' },
      { screen: 'Warehouse list/detail', view: 'table', data: 'warehouses', columns: [
        { key: 'name', label: 'WAREHOUSE' }, { key: 'branch', label: 'BRANCH' }, { key: 'skuCount', label: 'SKUS' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Assigned staff', view: 'table', data: 'memberships', columns: [
        { key: 'name', label: 'EMPLOYEE' }, { key: 'role', label: 'ROLE' }, { key: 'branch', label: 'BRANCH' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Users Employees and Roles', heading: 'Users Employees and Roles', subtitle: 'Invite staff and assign branch roles', cta: 'Employee details →',
    workflow: 'Invite user → assign role → assign branch', constraint: 'User list loads staff from POST /api/v1/tenant with method listMemberships.',
    screens: [
      { screen: 'User list', view: 'table', data: 'memberships', disableRowClick: true, detailTo: '/business-admin/users-employees-and-roles/employee-details', editTo: '/business-admin/users-employees-and-roles/edit-membership', cta: '+ Invite user', ctaTo: '/business-admin/users-employees-and-roles/invitation', columns: [
        { key: 'name', label: 'EMPLOYEE' }, { key: 'email', label: 'EMAIL' }, { key: 'branch', label: 'BRANCH' }, { key: 'role', label: 'ROLE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Employee details', view: 'detail', data: 'memberships' },
      { screen: 'Edit membership', view: 'membership-editor', data: 'memberships' },
      { screen: 'Invitation', view: 'form', hideFromTabs: true, fields: [{ label: 'Email', value: '' }, { label: 'Role', value: '' }] },
      { screen: 'Role list', view: 'table', data: 'roles', disableRowClick: true, detailTo: '/business-admin/users-employees-and-roles/role-detail', editTo: '/business-admin/users-employees-and-roles/role-editor', cta: '+ Add Role', ctaTo: '/business-admin/users-employees-and-roles/create-role', columns: [
        { key: 'name', label: 'ROLE' }, { key: 'code', label: 'CODE' }, { key: 'permissions', label: 'PERMISSIONS' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Role detail', view: 'detail', data: 'roles' },
      { screen: 'Create role', view: 'form', fields: [
        { label: 'Name', value: '' }, { label: 'Code', value: '' }, { label: 'Permissions', value: '' },
      ] },
      { screen: 'Role editor', view: 'role-editor', data: 'roles' },
      { screen: 'Branch assignments', view: 'table', data: 'memberships', disableRowClick: true, detailTo: '/business-admin/users-employees-and-roles/employee-details', columns: [
        { key: 'name', label: 'EMPLOYEE' }, { key: 'branch', label: 'BRANCH' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Products Categories and Attributes', heading: 'Products Categories and Attributes', subtitle: 'Manage products across different business types', cta: 'Create product →',
    workflow: 'Create variants → search SKU → archive product', constraint: 'Product catalogue is mock inventory data.',
    screens: [
      { screen: 'Product list', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' }, { key: 'warehouse', label: 'WAREHOUSE' }, { key: 'quantity', label: 'QUANTITY' },
      ] },
      { screen: 'Create product', view: 'form', fields: [
        { label: 'Name', value: '' }, { label: 'SKU', value: '' }, { label: 'Category', value: 'Solar' }, { label: 'Price', value: '' }, { label: 'Status', value: 'Active' },
      ] },
      { screen: 'Edit product', view: 'form', fields: [
        { label: 'Name', value: 'Solar panel 550 W' }, { label: 'SKU', value: 'PV-550' }, { label: 'Category', value: 'Solar' }, { label: 'Price', value: 'SAR 450' },
      ] },
      { screen: 'Product detail', view: 'detail', data: 'products' },
      { screen: 'Category tree', view: 'table', data: 'products', columns: [
        { key: 'category', label: 'CATEGORY' }, { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' },
      ] },
      { screen: 'Attributes', view: 'form', fields: [{ label: 'Attribute', value: 'Wattage' }, { label: 'Value', value: '550 W' }] },
      { screen: 'Variants', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Barcode/serial fields', view: 'form', fields: [{ label: 'Barcode', value: '' }, { label: 'Serial tracking', value: 'Optional' }] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Customers', heading: 'Customers', subtitle: 'Manage customer profiles, statements, and transactions', cta: 'Profile →',
    workflow: 'Find customer → review statement → inspect transactions', constraint: 'Customer balances are demonstration values.',
    screens: [
      { screen: 'Customer list', view: 'table', data: 'customers', columns: [
        { key: 'name', label: 'CUSTOMER' }, { key: 'phone', label: 'PHONE' }, { key: 'balance', label: 'BALANCE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Profile', view: 'detail', data: 'customers' },
      { screen: 'Statement', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'DOCUMENT' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Transactions', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'DOCUMENT' }, { key: 'amount', label: 'AMOUNT' }, { key: 'date', label: 'DATE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Suppliers', heading: 'Suppliers', subtitle: 'Manage supplier profiles, ledgers, and purchases', cta: 'Detail →',
    workflow: 'Open supplier → review ledger → inspect purchases', constraint: 'Supplier balances are demonstration values.',
    screens: [
      { screen: 'Supplier list', view: 'table', data: 'suppliers', columns: [
        { key: 'name', label: 'SUPPLIER' }, { key: 'phone', label: 'PHONE' }, { key: 'balance', label: 'BALANCE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Detail', view: 'detail', data: 'suppliers' },
      { screen: 'Ledger', view: 'table', data: 'purchases', columns: [
        { key: 'name', label: 'DOCUMENT' }, { key: 'supplier', label: 'SUPPLIER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Purchase history', view: 'table', data: 'purchases', columns: [
        { key: 'name', label: 'PO' }, { key: 'supplier', label: 'SUPPLIER' }, { key: 'date', label: 'DATE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Inventory Stock and Traceability', heading: 'Inventory Stock and Traceability', subtitle: 'Track stock, movements, and batches', cta: 'Movement history →',
    workflow: 'Review stock → inspect movement → trace batch', constraint: 'Stock quantities are mock warehouse data.',
    screens: [
      { screen: 'Stock overview', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' }, { key: 'warehouse', label: 'WAREHOUSE' }, { key: 'quantity', label: 'QUANTITY' },
      ] },
      { screen: 'Movement history', view: 'table', data: 'stockMovements', columns: [
        { key: 'name', label: 'SKU' }, { key: 'type', label: 'TYPE' }, { key: 'quantity', label: 'QTY' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Batches/serials', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' }, { key: 'quantity', label: 'QUANTITY' },
      ] },
      { screen: 'Low-stock report', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'quantity', label: 'QUANTITY' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Transfers Adjustments and Damage', heading: 'Transfers Adjustments and Damage', subtitle: 'Move, adjust, and write off stock', cta: 'Adjustment →',
    workflow: 'Create transfer → approve → review history', constraint: 'Inventory changes stay in demo state.',
    screens: [
      { screen: 'Transfer create/detail', view: 'form', fields: [{ label: 'From', value: 'Central warehouse' }, { label: 'To', value: 'West warehouse' }, { label: 'SKU', value: 'PV-553' }, { label: 'Quantity', value: '10' }] },
      { screen: 'Adjustment', view: 'form', fields: [{ label: 'SKU', value: 'PV-555' }, { label: 'Quantity', value: '-2' }, { label: 'Reason', value: 'Count correction' }] },
      { screen: 'Damage', view: 'form', fields: [{ label: 'SKU', value: 'PV-553' }, { label: 'Quantity', value: '1' }, { label: 'Reason', value: 'Damaged in transit' }] },
      { screen: 'Approval and history', view: 'table', data: 'stockMovements', columns: [
        { key: 'name', label: 'SKU' }, { key: 'type', label: 'TYPE' }, { key: 'quantity', label: 'QTY' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Sales and Quotations', heading: 'Sales and Quotations', subtitle: 'Create quotes, sales, and receipts', cta: 'Quote editor →',
    workflow: 'Create quote → convert to sale → issue receipt', constraint: 'Sales documents are demonstration records.',
    screens: [
      { screen: 'Quotations', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'QUOTE' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Quote editor', view: 'form', fields: [{ label: 'Customer', value: 'Noor Homes' }, { label: 'Amount', value: 'SAR 4,200' }, { label: 'Status', value: 'Open' }] },
      { screen: 'Sales', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'SALE' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Sale editor', view: 'form', fields: [{ label: 'Customer', value: 'Bright Offices' }, { label: 'Amount', value: 'SAR 2,180' }] },
      { screen: 'Sale detail', view: 'detail', data: 'sales' },
      { screen: 'Receipt', view: 'receipt' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Sales Returns', heading: 'Sales Returns', subtitle: 'Process customer returns against source invoices', cta: 'Source invoice lookup →',
    workflow: 'Find invoice → create return → approve', constraint: 'Return records are mock documents.',
    screens: [
      { screen: 'Return list', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'SALE' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Source invoice lookup', view: 'form', fields: [{ label: 'Invoice', value: 'SO-441' }] },
      { screen: 'Return form', view: 'form', fields: [{ label: 'Invoice', value: 'SO-441' }, { label: 'Reason', value: 'Damaged item' }] },
      { screen: 'Approval/detail', view: 'detail', data: 'sales' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Purchases and Receiving', heading: 'Purchases and Receiving', subtitle: 'Create purchase orders and receive goods', cta: 'Supplier selection →',
    workflow: 'Select supplier → create PO → receive goods', constraint: 'Purchase documents are demonstration records.',
    screens: [
      { screen: 'PO list/editor', view: 'table', data: 'purchases', columns: [
        { key: 'name', label: 'PO' }, { key: 'supplier', label: 'SUPPLIER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Supplier selection', view: 'table', data: 'suppliers', columns: [
        { key: 'name', label: 'SUPPLIER' }, { key: 'phone', label: 'PHONE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Goods receipt', view: 'form', fields: [{ label: 'PO', value: 'PO-220' }, { label: 'Warehouse', value: 'Central warehouse' }] },
      { screen: 'Purchase invoice', view: 'detail', data: 'purchases' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Purchase Returns', heading: 'Purchase Returns', subtitle: 'Return goods to suppliers', cta: 'Original purchase lookup →',
    workflow: 'Find purchase → create return → review detail', constraint: 'Purchase returns are mock documents.',
    screens: [
      { screen: 'Return list', view: 'table', data: 'purchases', columns: [
        { key: 'name', label: 'PO' }, { key: 'supplier', label: 'SUPPLIER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Original purchase lookup', view: 'form', fields: [{ label: 'Purchase', value: 'PO-219' }] },
      { screen: 'Editor', view: 'form', fields: [{ label: 'Purchase', value: 'PO-219' }, { label: 'Reason', value: 'Damaged goods' }] },
      { screen: 'Detail', view: 'detail', data: 'purchases' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Point of Sale', heading: 'Point of Sale', subtitle: 'Open a register, sell products, and close the shift.', cta: 'Start shift →',
    workflow: 'Open register → add items → take payment → issue receipt → close shift', constraint: 'POS uses local mock catalogue and cart state.',
    screens: [
      { screen: 'Register opening', view: 'pos' },
      { screen: 'Product search', view: 'pos' },
      { screen: 'Cart', view: 'pos' },
      { screen: 'Payment', view: 'pos' },
      { screen: 'Receipt', view: 'receipt' },
      { screen: 'Register closing', view: 'pos' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Chart of Accounts and Journals', heading: 'Chart of Accounts and Journals', subtitle: 'Maintain accounts, journals, and the general ledger', cta: 'Journal list →',
    workflow: 'Open account → post journal → review ledger', constraint: 'Accounting figures are demonstration values.',
    screens: [
      { screen: 'Account tree', view: 'table', data: 'journals', columns: [
        { key: 'account', label: 'ACCOUNT' }, { key: 'name', label: 'ENTRY' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Journal list', view: 'table', data: 'journals', columns: [
        { key: 'name', label: 'JOURNAL' }, { key: 'account', label: 'ACCOUNT' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Entry editor', view: 'entry-editor', showInTabs: true, subtitle: 'Enter matching debits and credits before posting.', cta: 'Journal list →', ctaTo: '/business-admin/chart-of-accounts-and-journals/journal-list', workflow: 'Create account, draft journal, validate, post, reverse, filter ledger', constraint: 'Debits equal credits; closed periods and mixed accounts rejected; posted entries immutable.', flowStep: '3 OF 4' },
      { screen: 'General ledger', view: 'table', data: 'journals', columns: [
        { key: 'account', label: 'ACCOUNT' }, { key: 'amount', label: 'AMOUNT' }, { key: 'date', label: 'DATE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Vouchers and Payments', heading: 'Vouchers and Payments', subtitle: 'Record receipts, payments, and journals', cta: 'Payment/receipt/journal forms →',
    workflow: 'Create voucher → review detail → inspect history', constraint: 'Vouchers are mock finance documents.',
    screens: [
      { screen: 'Voucher list', view: 'table', data: 'vouchers', columns: [
        { key: 'name', label: 'VOUCHER' }, { key: 'type', label: 'TYPE' }, { key: 'party', label: 'PARTY' }, { key: 'amount', label: 'AMOUNT' },
      ] },
      { screen: 'Payment/receipt/journal forms', view: 'voucher-form', subtitle: 'Choose accounts, amount and payment method for this voucher.', cta: 'Detail →', ctaTo: '/business-admin/vouchers-and-payments/detail', workflow: 'Draft, approve, post, print, void through reversal', constraint: 'Do not double post; permissions and fiscal period verified; posted vouchers immutable.', flowStep: '2 OF 4', previewTo: '/business-admin/vouchers-and-payments/detail', continueTo: '/business-admin/vouchers-and-payments/detail' },
      { screen: 'Detail', view: 'voucher-detail', showInTabs: true, data: 'voucherHistory', subtitle: 'Verify the parties and amounts before posting.', cta: 'History →', ctaTo: '/business-admin/vouchers-and-payments/history', workflow: 'Draft, approve, post, print, void through reversal', constraint: 'Do not double post; permissions and fiscal period verified; posted vouchers immutable.', flowStep: '3 OF 4', previewTo: '/business-admin/vouchers-and-payments/history', continueTo: '/business-admin/vouchers-and-payments/history' },
      { screen: 'History', view: 'voucher-history', data: 'voucherHistory', subtitle: 'Check who changed or approved the voucher.', cta: 'Back to overview →', ctaTo: '/business-admin/business-dashboard/overview', workflow: 'Draft, approve, post, print, void through reversal', constraint: 'Do not double post; permissions and fiscal period verified; posted vouchers immutable.', flowStep: '4 OF 4' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Expenses', heading: 'Expenses', subtitle: 'Record, categorise, and approve expenses', cta: 'Category →',
    workflow: 'Create expense → attach receipt → approve', constraint: 'Expense amounts are demonstration values.',
    screens: [
      { screen: 'Expense list/editor', view: 'table', data: 'expenses', columns: [
        { key: 'name', label: 'EXPENSE' }, { key: 'category', label: 'CATEGORY' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Category', view: 'form', fields: [{ label: 'Category', value: 'Facilities' }] },
      { screen: 'Approval', view: 'table', data: 'expenses', columns: [
        { key: 'name', label: 'EXPENSE' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Receipt attachment', view: 'detail', data: 'expenses' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Financial Reports', heading: 'Financial Reports', subtitle: 'Review profit, balances, and cash movement', cta: 'Balance sheet →',
    workflow: 'Choose report → filter period → export', constraint: 'Report totals are demonstration figures.',
    screens: [
      { screen: 'Profit and loss', view: 'report', data: 'journals' },
      { screen: 'Balance sheet', view: 'report', data: 'journals' },
      { screen: 'Trial balance', view: 'report', data: 'journals' },
      { screen: 'Cash flow', view: 'report', data: 'journals' },
      { screen: 'Receivables/payables', view: 'report', data: 'customers' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Operational Reports and Exports', heading: 'Operational Reports and Exports', subtitle: 'Review operational performance and exports', cta: 'Purchases →',
    workflow: 'Choose report → filter → export', constraint: 'Operational reports use mock business data.',
    screens: [
      { screen: 'Sales', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'SALE' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Purchases', view: 'table', data: 'purchases', columns: [
        { key: 'name', label: 'PO' }, { key: 'supplier', label: 'SUPPLIER' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Stock valuation', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'quantity', label: 'QUANTITY' }, { key: 'warehouse', label: 'WAREHOUSE' },
      ] },
      { screen: 'Low stock', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'quantity', label: 'QUANTITY' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Top products', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'PRODUCT' }, { key: 'sku', label: 'SKU' }, { key: 'quantity', label: 'QUANTITY' },
      ] },
      { screen: 'Export history', view: 'table', data: 'auditLogs', columns: [
        { key: 'name', label: 'EXPORT' }, { key: 'actor', label: 'USER' }, { key: 'time', label: 'TIME' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Subscriptions and Plan Access', heading: 'Subscriptions and Plan Access', subtitle: 'Review the current plan, modules, and usage', cta: 'Available modules →',
    workflow: 'Review plan → check modules → inspect usage', constraint: 'Plan access is demonstration data.',
    screens: [
      { screen: 'Plan details', view: 'detail', data: 'plans' },
      { screen: 'Available modules', view: 'table', data: 'modules', columns: [
        { key: 'name', label: 'MODULE' }, { key: 'code', label: 'CODE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Usage', view: 'dashboard', dashboard: 'usage' },
      { screen: 'Billing history', view: 'table', data: 'invoices', columns: [
        { key: 'name', label: 'INVOICE' }, { key: 'amount', label: 'AMOUNT' }, { key: 'date', label: 'DATE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Business Settings and Branding', heading: 'Business Settings and Branding', subtitle: 'Update profile, theme, and document settings', cta: 'Theme →',
    workflow: 'Update profile → save branding → preview invoice', constraint: 'Profile, currency, timezone, and language use getSettings and updateSettings. Theme, logo, and invoice pages stay in place.',
    screens: [
      { screen: 'Profile', view: 'form', fields: [{ label: 'Business name', value: 'Noor Trading' }, { label: 'Phone', value: '011 200 3000' }, { label: 'Email', value: 'hello@noor.example' }] },
      { screen: 'Theme', view: 'form', fields: [{ label: 'Primary color', value: '#4654d9' }, { label: 'Mode', value: 'Light' }] },
      { screen: 'Logo', view: 'form', fields: [{ label: 'Logo name', value: 'noor-trading.svg' }] },
      { screen: 'Invoice', view: 'form', fields: [{ label: 'Invoice prefix', value: 'SO-' }, { label: 'Footer', value: 'Thank you for your business' }] },
      { screen: 'Currency', view: 'form', fields: [{ label: 'Currency', value: 'SAR' }] },
      { screen: 'Timezone', view: 'form', fields: [{ label: 'Timezone', value: 'Asia/Riyadh' }] },
      { screen: 'Translation preferences', view: 'form', fields: [{ label: 'Language', value: 'English' }] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Services and Work Orders', heading: 'Services and Work Orders', subtitle: 'Manage service catalogue and job assignments', cta: 'Appointment/work-order list →',
    workflow: 'Create work order → assign job → close service', constraint: 'Service records are demonstration data.',
    screens: [
      { screen: 'Service catalogue', view: 'table', data: 'workOrders', columns: [
        { key: 'name', label: 'ORDER' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'assignee', label: 'ASSIGNEE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Appointment/work-order list', view: 'table', data: 'workOrders', columns: [
        { key: 'name', label: 'ORDER' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Detail', view: 'detail', data: 'workOrders' },
      { screen: 'Job assignment', view: 'form', fields: [{ label: 'Work order', value: 'WO-77' }, { label: 'Assignee', value: 'Faisal Omar' }] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Tailoring and Measurements', heading: 'Tailoring and Measurements', subtitle: 'Capture measurements and fittings', cta: 'Customer measurements →',
    workflow: 'Create template → record measurements → schedule fitting', constraint: 'Measurement records are mock data.',
    screens: [
      { screen: 'Measurement templates', view: 'form', fields: [{ label: 'Template', value: 'Thobe' }, { label: 'Fields', value: 'Chest, sleeve, length' }] },
      { screen: 'Customer measurements', view: 'table', data: 'customers', columns: [
        { key: 'name', label: 'CUSTOMER' }, { key: 'phone', label: 'PHONE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Tailoring orders', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'ORDER' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Fittings', view: 'table', data: 'workOrders', columns: [
        { key: 'name', label: 'FITTING' }, { key: 'customer', label: 'CUSTOMER' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Manufacturing and MRP', heading: 'Manufacturing and MRP', subtitle: 'Plan materials and production orders', cta: 'Work centers →',
    workflow: 'Create BOM → plan materials → release production', constraint: 'Manufacturing records are demonstration data.',
    screens: [
      { screen: 'BOM list/editor', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'ITEM' }, { key: 'sku', label: 'SKU' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Work centers', view: 'form', fields: [{ label: 'Work center', value: 'Assembly 01' }, { label: 'Capacity', value: '8 jobs' }] },
      { screen: 'Material planning', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'MATERIAL' }, { key: 'quantity', label: 'ON HAND' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Production orders', view: 'table', data: 'workOrders', columns: [
        { key: 'name', label: 'ORDER' }, { key: 'assignee', label: 'OWNER' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Operations', view: 'table', data: 'workOrders', columns: [
        { key: 'name', label: 'OPERATION' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Quality Control', heading: 'Quality Control', subtitle: 'Run inspections and log defects', cta: 'Inspection list →',
    workflow: 'Create template → inspect → log defect', constraint: 'Quality records are mock data.',
    screens: [
      { screen: 'Quality templates', view: 'form', fields: [{ label: 'Template', value: 'Incoming goods' }] },
      { screen: 'Inspection list', view: 'table', data: 'purchases', columns: [
        { key: 'name', label: 'INSPECTION' }, { key: 'supplier', label: 'SOURCE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Inspection details', view: 'detail', data: 'purchases' },
      { screen: 'Defect log', view: 'table', data: 'stockMovements', columns: [
        { key: 'name', label: 'SKU' }, { key: 'type', label: 'TYPE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Production Costing', heading: 'Production Costing', subtitle: 'Review cost, overhead, and variance', cta: 'Cost breakdown →',
    workflow: 'Open cost summary → allocate overhead → review variance', constraint: 'Cost figures are demonstration values.',
    screens: [
      { screen: 'Cost summary', view: 'report', data: 'journals' },
      { screen: 'Cost breakdown', view: 'report', data: 'journals' },
      { screen: 'Overhead allocation', view: 'form', fields: [{ label: 'Overhead pool', value: 'Factory' }, { label: 'Amount', value: 'SAR 2,400' }] },
      { screen: 'Variance', view: 'report', data: 'journals' },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Projects Tasks and Timesheets', heading: 'Projects Tasks and Timesheets', subtitle: 'Track projects, tasks, and time', cta: 'Task board →',
    workflow: 'Create project → plan tasks → log time', constraint: 'Project records are demonstration data.',
    screens: [
      { screen: 'Project list/detail', view: 'table', data: 'projects', columns: [
        { key: 'name', label: 'PROJECT' }, { key: 'owner', label: 'OWNER' }, { key: 'due', label: 'DUE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Task board', view: 'board' },
      { screen: 'Members', view: 'table', data: 'employees', columns: [
        { key: 'name', label: 'MEMBER' }, { key: 'role', label: 'ROLE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Materials', view: 'table', data: 'products', columns: [
        { key: 'name', label: 'MATERIAL' }, { key: 'quantity', label: 'QUANTITY' },
      ] },
      { screen: 'Expenses', view: 'table', data: 'expenses', columns: [
        { key: 'name', label: 'EXPENSE' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Timesheets', view: 'table', data: 'employees', columns: [
        { key: 'name', label: 'EMPLOYEE' }, { key: 'role', label: 'ROLE' }, { key: 'branch', label: 'BRANCH' },
      ] },
      { screen: 'Milestones', view: 'table', data: 'projects', columns: [
        { key: 'name', label: 'PROJECT' }, { key: 'due', label: 'DUE' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Business Support', heading: 'Business Support', subtitle: 'Create and follow support tickets', cta: 'Ticket list →',
    workflow: 'Create ticket → reply → attach file', constraint: 'Support tickets are mock records.',
    screens: [
      { screen: 'Create ticket', view: 'form', fields: [{ label: 'Subject', value: '' }, { label: 'Priority', value: 'Normal' }, { label: 'Message', value: '' }] },
      { screen: 'Ticket list', view: 'table', data: 'tickets', columns: [
        { key: 'name', label: 'SUBJECT' }, { key: 'updated', label: 'UPDATED' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Conversation', view: 'feed', data: 'accountNotifications' },
      { screen: 'Attachment upload', view: 'form', fields: [{ label: 'File name', value: '' }, { label: 'Ticket', value: 'Cannot access register' }] },
    ],
  }),
  ...defineModule({
    panel: 'business-admin', module: 'Business Audit and Activity', heading: 'Business Audit and Activity', subtitle: 'Review business activity history', cta: 'Detail →',
    workflow: 'Filter activity → open detail → inspect timeline', constraint: 'Audit rows are loaded from live tenant activity.',
    screens: [
      { screen: 'Audit list', view: 'table', data: 'auditLogs', columns: [
        { key: 'name', label: 'EVENT' }, { key: 'actor', label: 'ACTOR' }, { key: 'time', label: 'TIME' },
      ] },
      { screen: 'Detail', view: 'detail', data: 'auditLogs' },
      { screen: 'Per-record timeline', view: 'table', data: 'auditLogs', columns: [
        { key: 'name', label: 'EVENT' }, { key: 'target', label: 'RECORD' }, { key: 'time', label: 'TIME' },
      ] },
      { screen: 'Filter', view: 'form', fields: [{ label: 'Actor', value: '' }, { label: 'Date', value: '24 Dec 2026' }] },
    ],
  }),

  ...defineModule({
    panel: 'cashier', module: 'Cashier dashboard', heading: 'Cashier dashboard', subtitle: 'Review your assigned register and shift activity.', cta: 'Open register →',
    workflow: 'Open register → add items → take payment → issue receipt → close shift', constraint: 'Only demonstration records for the assigned branch are shown.',
    screens: [{ screen: 'My shift', view: 'dashboard', dashboard: 'cashier' }],
  }),
  ...defineModule({
    panel: 'cashier', module: 'Point of Sale', heading: 'Point of Sale', subtitle: 'Sell products and complete the cashier workflow.', cta: 'Start shift →',
    workflow: 'Scan → add/remove → hold cart → checkout → print → close shift', constraint: 'POS uses local mock catalogue and cart state.',
    screens: [
      { screen: 'Register opening', view: 'pos' },
      { screen: 'Product search', view: 'pos' },
      { screen: 'Cart', view: 'pos' },
      { screen: 'Payment', view: 'pos' },
      { screen: 'Receipt', view: 'receipt' },
      { screen: 'Register closing', view: 'pos' },
    ],
  }),
  ...defineModule({
    panel: 'cashier', module: 'Customers', heading: 'Customers', subtitle: 'Find customers and review their activity', cta: 'Profile →',
    workflow: 'Search customer → open profile → review statement', constraint: 'Customer records are demonstration data.',
    screens: [
      { screen: 'Customer list', view: 'table', data: 'customers', columns: [
        { key: 'name', label: 'CUSTOMER' }, { key: 'phone', label: 'PHONE' }, { key: 'balance', label: 'BALANCE' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Profile', view: 'detail', data: 'customers' },
      { screen: 'Statement', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'DOCUMENT' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Transactions', view: 'table', data: 'sales', columns: [
        { key: 'name', label: 'SALE' }, { key: 'date', label: 'DATE' }, { key: 'amount', label: 'AMOUNT' },
      ] },
    ],
  }),
  ...defineModule({
    panel: 'cashier', module: 'Notifications and Live Updates', heading: 'Notifications and Live Updates', subtitle: 'Review cashier alerts and connection status', cta: 'Unread badge →',
    workflow: 'Open center → mark read → update preferences', constraint: 'Notifications are mock live updates.',
    screens: [
      { screen: 'Notification center', view: 'feed', data: 'cashierNotifications' },
      { screen: 'Unread badge', view: 'feed', data: 'cashierNotifications' },
      { screen: 'Preferences', view: 'form', fields: [{ label: 'Sound', value: 'On' }, { label: 'Desktop alerts', value: 'On' }] },
      { screen: 'Connection status', view: 'detail', data: 'cashierNotifications' },
    ],
  }),
  ...defineModule({
    panel: 'cashier', module: 'Offline and Synchronization', heading: 'Offline and Synchronization', subtitle: 'Review pending drafts and sync status', cta: 'Pending queue →',
    workflow: 'Check connectivity → review queue → resolve conflicts', constraint: 'Sync state is local demonstration data.',
    screens: [
      { screen: 'Connectivity badge', view: 'detail', data: 'receipts' },
      { screen: 'Pending queue', view: 'table', data: 'receipts', columns: [
        { key: 'id', label: 'RECEIPT' }, { key: 'tender', label: 'TENDER' }, { key: 'amount', label: 'AMOUNT' },
      ] },
      { screen: 'Conflicts', view: 'table', data: 'receipts', columns: [
        { key: 'id', label: 'RECEIPT' }, { key: 'amount', label: 'AMOUNT' },
      ] },
      { screen: 'Sync detail', view: 'detail', data: 'receipts' },
      { screen: 'Device policy', view: 'form', fields: [{ label: 'Allow offline sales', value: 'Yes' }, { label: 'Max drafts', value: '20' }] },
    ],
  }),
  ...defineModule({
    panel: 'cashier', module: 'Profile Sessions and Preferences', heading: 'Profile Sessions and Preferences', subtitle: 'Manage cashier profile and sessions', cta: 'Password/MFA →',
    workflow: 'Update profile → review sessions → set preferences', constraint: 'Profile changes stay in local demo state.',
    screens: [
      { screen: 'Profile', view: 'form', fields: [{ label: 'Name', value: 'Eissa Noor' }, { label: 'Email', value: 'eissa@example.com' }] },
      { screen: 'Password/MFA', view: 'form', fields: [{ label: 'Current password', value: '' }, { label: 'New password', value: '' }] },
      { screen: 'Active sessions', view: 'table', data: 'accountSessions', columns: [
        { key: 'name', label: 'DEVICE' }, { key: 'location', label: 'LOCATION' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Language/theme', view: 'form', fields: [{ label: 'Language', value: 'English' }, { label: 'Theme', value: 'Light' }] },
      { screen: 'Assigned branches', view: 'table', data: 'branches', columns: [
        { key: 'name', label: 'BRANCH' }, { key: 'city', label: 'CITY' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),

  ...defineModule({
    panel: 'shared-account', module: 'Authentication and Onboarding', heading: 'Authentication and Onboarding', subtitle: 'Enter your credentials to access a business workspace.', cta: 'Sign in',
    workflow: 'Sign in → recover account → accept invitation → switch tenant', constraint: 'Authentication is a frontend demonstration only.',
    screens: [
      { screen: 'Login', view: 'auth' },
      { screen: 'CAPTCHA/countdown', view: 'auth' },
      { screen: 'MFA', view: 'auth' },
      { screen: 'Reset', view: 'auth' },
      { screen: 'Invite', view: 'auth' },
      { screen: 'Tenant selection', view: 'auth' },
      { screen: 'Access denied', view: 'auth' },
    ],
  }),
  ...defineModule({
    panel: 'shared-account', module: 'Notifications and Live Updates', heading: 'Notifications and Live Updates', subtitle: 'Review account alerts and connection status', cta: 'Unread badge →',
    workflow: 'Open center → mark read → update preferences', constraint: 'Notifications are mock account updates.',
    screens: [
      { screen: 'Notification center', view: 'feed', data: 'accountNotifications' },
      { screen: 'Unread badge', view: 'feed', data: 'accountNotifications' },
      { screen: 'Preferences', view: 'form', fields: [{ label: 'Email alerts', value: 'On' }, { label: 'In-app alerts', value: 'On' }] },
      { screen: 'Connection status', view: 'detail', data: 'accountNotifications' },
    ],
  }),
  ...defineModule({
    panel: 'shared-account', module: 'Offline and Synchronization', heading: 'Offline and Synchronization', subtitle: 'Review pending account sync activity', cta: 'Pending queue →',
    workflow: 'Check connectivity → review queue → resolve conflicts', constraint: 'Sync state is local demonstration data.',
    screens: [
      { screen: 'Connectivity badge', view: 'detail', data: 'accountSessions' },
      { screen: 'Pending queue', view: 'table', data: 'accountNotifications', columns: [
        { key: 'title', label: 'ITEM' }, { key: 'time', label: 'TIME' },
      ] },
      { screen: 'Conflicts', view: 'table', data: 'accountNotifications', columns: [
        { key: 'title', label: 'ITEM' }, { key: 'time', label: 'TIME' },
      ] },
      { screen: 'Sync detail', view: 'detail', data: 'accountNotifications' },
      { screen: 'Device policy', view: 'form', fields: [{ label: 'Trusted device', value: 'Windows desktop' }] },
    ],
  }),
  ...defineModule({
    panel: 'shared-account', module: 'Profile Sessions and Preferences', heading: 'Profile Sessions and Preferences', subtitle: 'Manage account profile and sessions', cta: 'Password/MFA →',
    workflow: 'Update profile → review sessions → set preferences', constraint: 'Profile changes stay in local demo state.',
    screens: [
      { screen: 'Profile', view: 'form', fields: [{ label: 'Name', value: 'Eissa Noor' }, { label: 'Email', value: 'eissa@example.com' }] },
      { screen: 'Password/MFA', view: 'form', fields: [{ label: 'Current password', value: '' }, { label: 'New password', value: '' }] },
      { screen: 'Active sessions', view: 'table', data: 'accountSessions', columns: [
        { key: 'name', label: 'DEVICE' }, { key: 'location', label: 'LOCATION' }, { key: 'lastSeen', label: 'LAST SEEN' }, { key: 'status', label: 'STATUS' },
      ] },
      { screen: 'Language/theme', view: 'form', fields: [{ label: 'Language', value: 'English' }, { label: 'Theme', value: 'Light' }] },
      { screen: 'Assigned branches', view: 'table', data: 'branches', columns: [
        { key: 'name', label: 'BRANCH' }, { key: 'city', label: 'CITY' }, { key: 'status', label: 'STATUS' },
      ] },
    ],
  }),
];
