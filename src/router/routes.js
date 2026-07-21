const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', redirect: '/resumen' },
      { path: 'resumen', component: () => import('@/pages/GastosUltimosMesesPage.vue') },
      { path: 'ultimos-6-meses', redirect: '/resumen' },
      { path: 'gasto', component: () => import('@/pages/AgregarGastoPage.vue') },
      { path: 'categorias', component: () => import('@/pages/AgregarCategoriaPage.vue') }
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue')
  }
]

export default routes
