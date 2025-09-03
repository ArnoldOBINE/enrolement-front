export const menuConfig = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    roles: [
      'SUPER_ADMIN',
      'ADMIN',
      'SUPERVISEUR_CAMPAGNE',
      'ENROLEUR',
      'OPERATEUR',
      'COORDONATEUR_VILLE',
      'CONSULTANT'
    ]
  },
  {
    label: 'Sessions',
    to: '/sessions',
    roles: [
      'SUPER_ADMIN',
      'ADMIN',
      'SUPERVISEUR_CAMPAGNE',
      'ENROLEUR',
      'OPERATEUR',
      'COORDONATEUR_VILLE',
      'CONSULTANT'
    ]
  },
  {
    label: 'Enrôlements',
    to: '/enrolements',
    roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'ENROLEUR', 'OPERATEUR']
  },
  {
    label: 'Référentiels',
    roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
    children: [
      { label: 'Pays', to: '/pays' },
      { label: 'Régions', to: '/regions' },
      { label: 'Préfectures', to: '/prefectures' },
      { label: 'Sous-préfectures', to: '/sous-prefectures' },
      { label: 'Villes', to: '/villes' },
      { label: 'Sites', to: '/sites' },
      { label: 'Stations', to: '/stations' }
    ]
  },
  {
    label: 'Coordinateurs',
    to: '/coordinateurs-ville',
    roles: ['SUPER_ADMIN', 'ADMIN', 'COORDONATEUR_VILLE']
  },
  { label: 'Utilisateurs', to: '/utilisateurs', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { label: 'Biométrie', to: '/admin/empreintes-cache', roles: ['SUPER_ADMIN', 'ADMIN'] }
]
