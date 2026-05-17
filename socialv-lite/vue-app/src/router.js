import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from './pages/Dashboard.vue'
import Profile from './pages/Profile.vue'
import EditProfile from './pages/EditProfile.vue'
import AccountSetting from './pages/AccountSetting.vue'
import PrivacySetting from './pages/PrivacySetting.vue'
import Group from './pages/Group.vue'
import Todo from './pages/Todo.vue'
import Calendar from './pages/Calendar.vue'
import Auth from './pages/Auth.vue'
import RecoverPassword from './pages/RecoverPassword.vue'
import LockScreen from './pages/LockScreen.vue'
import EmailInbox from './pages/EmailInbox.vue'
import EmailCompose from './pages/EmailCompose.vue'
import Faq from './pages/Faq.vue'
import FriendList from './pages/FriendList.vue'
import GroupDetail from './pages/GroupDetail.vue'
import ProfileImages from './pages/ProfileImages.vue'
import ProfileVideos from './pages/ProfileVideos.vue'
import ProfileForum from './pages/ProfileForum.vue'
import ProfileBadges from './pages/ProfileBadges.vue'
import ProfileEvents from './pages/ProfileEvents.vue'
import UIColors from './pages/UIColors.vue'
import UITypography from './pages/UITypography.vue'
import UIAlerts from './pages/UIAlerts.vue'
import UIBadges from './pages/UIBadges.vue'
import UICards from './pages/UICards.vue'
import UIButtons from './pages/UIButtons.vue'
import UIBreadcrumb from './pages/UIBreadcrumb.vue'
import UICarousel from './pages/UICarousel.vue'
import UIEmbedVideo from './pages/UIEmbedVideo.vue'
import UIGrid from './pages/UIGrid.vue'
import UIImages from './pages/UIImages.vue'
import UIListGroup from './pages/UIListGroup.vue'
import UIModal from './pages/UIModal.vue'
import UINotifications from './pages/UINotifications.vue'
import UIPopovers from './pages/UIPopovers.vue'
import UIProgressbars from './pages/UIProgressbars.vue'
import UITabs from './pages/UITabs.vue'
import UITooltips from './pages/UITooltips.vue'
import FormLayout from './pages/FormLayout.vue'
import FormValidation from './pages/FormValidation.vue'
import FormSwitch from './pages/FormSwitch.vue'
import FormCheckbox from './pages/FormCheckbox.vue'
import FormRadio from './pages/FormRadio.vue'
import FormWizard from './pages/FormWizard.vue'
import FormWizardValidate from './pages/FormWizardValidate.vue'
import FormWizardVertical from './pages/FormWizardVertical.vue'
import TablesBasic from './pages/TablesBasic.vue'
import DataTable from './pages/DataTable.vue'
import TableEditable from './pages/TableEditable.vue'
import IconFontawesome from './pages/IconFontawesome.vue'
import IconLineawesome from './pages/IconLineawesome.vue'
import IconRemixicon from './pages/IconRemixicon.vue'
import ConfirmMail from './pages/ConfirmMail.vue'
const PagesTimeline = () => import('./pages/PagesTimeline.vue')
const PagesInvoice = () => import('./pages/PagesInvoice.vue')
const BlankPage = () => import('./pages/BlankPage.vue')
const Error404 = () => import('./pages/Error404.vue')
const Error500 = () => import('./pages/Error500.vue')
const PagesPricing = () => import('./pages/PagesPricing.vue')
const PagesPricingOne = () => import('./pages/PagesPricingOne.vue')
const PagesMaintenance = () => import('./pages/PagesMaintenance.vue')
const PagesComingSoon = () => import('./pages/PagesComingSoon.vue')
const PostDetail = () => import('./pages/PostDetail.vue')
const StoryArchive = () => import('./pages/StoryArchive.vue')

const routes = [
  { path: '/', component: Dashboard },
  { path: '/story-archive', component: StoryArchive },
  { path: '/profile/edit', component: EditProfile },
  { path: '/profile/images', component: ProfileImages },
  { path: '/profile/videos', component: ProfileVideos },
  { path: '/profile/forum', component: ProfileForum },
  { path: '/profile/badges', component: ProfileBadges },
  { path: '/profile/events', component: ProfileEvents },
  { path: '/profile/:userId?', component: Profile },
  { path: '/account-setting', component: AccountSetting },
  { path: '/privacy-setting', component: PrivacySetting },
  { path: '/group', component: Group },
  { path: '/group/detail', component: GroupDetail },
  { path: '/todo', component: Todo },
  { path: '/calendar', component: Calendar },
  { path: '/ui/colors', component: UIColors },
  { path: '/ui/typography', component: UITypography },
  { path: '/ui/alerts', component: UIAlerts },
  { path: '/ui/badges', component: UIBadges },
  { path: '/ui/cards', component: UICards },
  { path: '/ui/buttons', component: UIButtons },
  { path: '/ui/breadcrumb', component: UIBreadcrumb },
  { path: '/ui/carousel', component: UICarousel },
  { path: '/ui/video', component: UIEmbedVideo },
  { path: '/ui/grid', component: UIGrid },
  { path: '/ui/images', component: UIImages },
  { path: '/ui/list-group', component: UIListGroup },
  { path: '/ui/modal', component: UIModal },
  { path: '/ui/notifications', component: UINotifications },
  { path: '/ui/popovers', component: UIPopovers },
  { path: '/ui/progressbars', component: UIProgressbars },
  { path: '/ui/tabs', component: UITabs },
  { path: '/ui/tooltips', component: UITooltips },
  { path: '/form/layout', component: FormLayout },
  { path: '/form/validation', component: FormValidation },
  { path: '/form/switch', component: FormSwitch },
  { path: '/form/checkbox', component: FormCheckbox },
  { path: '/form/radio', component: FormRadio },
  { path: '/form/wizard', component: FormWizard },
  { path: '/form/wizard-validate', component: FormWizardValidate },
  { path: '/form/wizard-vertical', component: FormWizardVertical },
  { path: '/tables/basic', component: TablesBasic },
  { path: '/tables/data', component: DataTable },
  { path: '/tables/editable', component: TableEditable },
  { path: '/icons/fontawesome', component: IconFontawesome },
  { path: '/icons/lineawesome', component: IconLineawesome },
  { path: '/icons/remixicon', component: IconRemixicon },
  { path: '/email/inbox', component: EmailInbox },
  { path: '/email/compose', component: EmailCompose },
  { path: '/faq', component: Faq },
  { path: '/friends', component: FriendList },
  { path: '/group-settings/:id', component: () => import('./pages/GroupSettings.vue') },
  { path: '/search', component: () => import('./pages/SearchResult.vue') },
  { path: '/search-result/:id', component: () => import('./pages/SearchResult.vue'), name: 'UserProfile' },
  { path: '/post/:id', component: PostDetail },
  { path: '/login', component: Auth, meta: { layout: 'auth', requiresAuth: false } },
  { path: '/signup', component: Auth, meta: { layout: 'auth', requiresAuth: false } },
  { path: '/recover', component: RecoverPassword, meta: { layout: 'auth', requiresAuth: false } },
  { path: '/lock', component: LockScreen, meta: { layout: 'auth', requiresAuth: false } },
  { path: '/confirm-mail', component: ConfirmMail, meta: { layout: 'auth', requiresAuth: false } },
  {
    path: '/pages/timeline',
    name: 'pages.timeline',
    component: PagesTimeline
  },
  {
    path: '/pages/invoice',
    name: 'pages.invoice',
    component: PagesInvoice
  },
  {
    path: '/pages/blank-page',
    name: 'pages.blank-page',
    component: BlankPage
  },
  {
    path: '/pages/error-404',
    name: 'pages.error-404',
    component: Error404,
    meta: { layout: 'auth', requiresAuth: false }
  },
  {
    path: '/pages/error-500',
    name: 'pages.error-500',
    component: Error500,
    meta: { layout: 'auth', requiresAuth: false }
  },

  {
    path: '/pages/pricing',
    name: 'pages.pricing',
    component: PagesPricing
  },
  {
    path: '/pages/pricing-one',
    name: 'pages.pricing-one',
    component: PagesPricingOne
  },
  {
    path: '/pages/maintenance',
    name: 'pages.maintenance',
    component: PagesMaintenance,
    meta: { layout: 'auth', requiresAuth: false }
  },
  {
    path: '/pages/coming-soon',
    name: 'pages.coming-soon',
    component: PagesComingSoon,
    meta: { layout: 'auth', requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    name: '404',
    component: Error404,
    meta: { layout: 'auth', requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(''))

    return JSON.parse(jsonPayload)
  } catch (e) {
    return null
  }
}

import { login } from './api/auth'

// ... existing code ...

router.beforeEach(async (to, from, next) => {
  const publicPages = ['/login', '/signup', '/recover', '/lock', '/confirm-mail', '/pages/error-404', '/pages/error-500', '/pages/maintenance', '/pages/coming-soon']
  const authRequired = !to.meta.requiresAuth && !publicPages.includes(to.path)
  const token = localStorage.getItem('token')
  const loggedIn = !!token

  if (authRequired && !loggedIn) {
    return next('/login')
  }

  // Check token expiration
  if (loggedIn) {
    const decoded = parseJwt(token)
    if (decoded && decoded.exp) {
      const currentTime = Date.now() / 1000
      if (decoded.exp < currentTime + 60) {
        // Token expired, try silent login
        const encryptedCredentials = localStorage.getItem('encryptedCredentials')

        if (encryptedCredentials) {
          try {
            const credentials = JSON.parse(atob(encryptedCredentials))
            const data = await login(credentials)
            // Extract new token similar to Login.vue logic
            const responseData = data.data
            const newToken = responseData?.token || responseData?.accessToken || (typeof responseData === 'string' ? responseData : null) || data.token

            if (newToken) {
              localStorage.setItem('token', newToken)
              // Proceed to destination
              return next()
            }
          } catch (err) {
          }
        }

        // If silent login failed or no credentials
        localStorage.removeItem('token')
        localStorage.removeItem('encryptedCredentials')
        return next('/login')
      }
    }
  }

  if (loggedIn && to.path === '/login') {
    return next('/')
  }

  next()
})

export default router

