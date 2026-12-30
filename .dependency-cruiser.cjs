/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment:
        'Circular dependencies make modules harder to reason about; break the cycle when practical.',
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      comment:
        "The dependency graph can't be parsed if a dependency isn't resolved.",
      from: {},
      to: {
        couldNotResolve: true,
      },
    },
    {
      name: 'main-down-to-app',
      severity: 'error',
      comment: 'main may depend on the app level only, not on its children.',
      from: {
        path: '^src/main\\.ts$',
      },
      to: {
        path: '^src/',
        pathNot: '^src/(app\\.module|setup-app)\\.ts$',
      },
    },
    {
      name: 'app-no-upward',
      severity: 'error',
      comment: 'The app level must not depend on main.',
      from: {
        path: '^src/(app\\.module|setup-app)\\.ts$',
      },
      to: {
        path: '^src/main\\.ts$',
      },
    },
    {
      name: 'children-no-upward',
      severity: 'error',
      comment:
        'controllers, product and infrastructure must not depend on app or main.',
      from: {
        path: '^src/(controllers|product|infrastructure)/',
      },
      to: {
        path: '^src/(main|app\\.module|setup-app)\\.ts$',
      },
    },
    {
      name: 'product-isolated',
      severity: 'error',
      comment: 'product must not depend on controllers or infrastructure.',
      from: {
        path: '^src/product/',
      },
      to: {
        path: '^src/(controllers|infrastructure)/',
      },
    },
    {
      name: 'infrastructure-isolated',
      severity: 'error',
      comment: 'infrastructure must not depend on controllers or product.',
      from: {
        path: '^src/infrastructure/',
      },
      to: {
        path: '^src/(controllers|product)/',
      },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
