import { Routes, Route, Navigate } from 'react-router-dom'
import { PermissionGuard } from './PermissionGuard'
import { ProtectedRoute } from './ProtectedRoute'
import { GuestOnlyRoute } from './GuestOnlyRoute'
import { RoleGuard } from './RoleGuard'


//layout wrappers 
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AppLayout } from '@/components/layout/AppLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { SettingsLayout } from '@/components/layout/SettingsLayout'

//landing pages 
import { LandingPage } from '@/features/public/pages/LandingPage'
import { FeaturesPage } from '@/features/public/pages/FeaturesPage'
import { TechStackPage } from '@/features/public/pages/TechStackPage'



//auth pages
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { SignupPage } from '@/features/auth/pages/SignupPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { VerifyEmailFailedPage } from '@/features/auth/pages/VerifyEmailFailedPage'

//post pages
import { FeedPage } from '@/features/posts/pages/FeedPage'
import { PostDetailPage } from '@/features/posts/pages/PostDetailPage'
import { ExplorePage } from '@/features/posts/pages/ExplorePage'
import { NotificationsPage } from '@/features/notifications/pages/NotificationPage'
//ProfilePage 
import { ProfilePage } from '@/features/users/pages/ProfilePage'
//MessagesPage
import MessagesPage from '@/features/messages/pages/MessagesPage'

//Settings Pages
import { AppearanceTab } from '@/features/settings/pages/AppearanceTab'
import { ProfileTab } from '@/features/settings/pages/ProfileTab'
import { SecurityTab } from '@/features/settings/pages/SecurityTab'
import { NotificationsTab } from '@/features/settings/pages/NotificationsTab'
import { RolePermissionTab } from '@/features/settings/pages/RolePermissionTab'
import { SupportTab } from '@/features/settings/pages/SupportTab'
import { MyReportsTab } from '@/features/settings/pages/MyReportsTab' 

//Author Pages 
import { AuthorLayout } from '@/components/layout/AuthorLayout'
import { AuthorBlogsPage } from '@/features/blogs/pages/AuthorBlogsPage'
import { BlogListPage } from '@/features/blogs/pages/BlogListPage'
import { BlogEditorPage } from '@/features/blogs/pages/BlogEditorPage'
import { BlogPostPage } from '@/features/blogs/pages/BlogPostPage'

//Admin Pages 
import { AdminReportsPage } from '@/features/admin/pages/AdminReportsPage'
import { AdminUsersPage } from '@/features/admin/pages/AdminUsersPage'
import { AdminEmailsPage } from '@/features/admin/pages/AdminEmailPage'
import { AdminBlogReviewPage } from '@/features/blogs/pages/AdminBlogReviewPage'   //this one comes from blog module for some reason

// Place holder pages, will be replaced by real pages, 
// Comment out as you replace them. 
// const LandingPage = () => <div className="p-8">Landing page — Step 6</div>

// const ExplorePage = () => <div>Public feed — Step 5</div>
// const ProfilePage = () => <div>Profile page — Step 9</div>
// const FeedPage = () => <div>Following feed — Step 5</div>
// const MessagesPage = () => <div>Chat — Step 8</div>
// const NotificationsPage = () => <div>Notifications list — Step 7</div>

//Settings
// const ProfileTab = () => <div>Profile settings — Step 9</div>
// const SecurityTab = () => <div>Change password — Step 9</div>
// const NotificationsTab = () => <div>Email/push toggles — Step 9</div>
// const AppearanceTab = () => <div>Theme picker — Step 9</div>
// const RolePermissionTab = () => <div>Apply for mod/author role — Step 9</div>
//  const MyReportsTab = () => <div> Your reports appear here </div> 
// const SupportTab = () => <div>Donate — Step 9</div>

//Admin
// const AdminReportsPage = () => <div>Reports & role requests queue — Step 10</div>
// const AdminUsersPage = () => <div>User management / ban / roles — Step 10</div>
// const AdminEmailsPage = () => <div>Bulk email — Step 10</div>

//Author 
// const AuthorStudioPage = () => <div>Author studio — Step 11</div>
// const AuthorLayout = () => <div>Author Layout - Step 12</div>
// const AuthorBlogsPage = () => <div>Author Layout - Step 12</div>
// const BlogEditorPage = () => <div>Author Layout - Step 13</div>
// const BlogListPage = () => <div className="p-8">Blog listing — Step 6</div>
// const BlogPostPage = () => <div className="p-8">Individual blog post — Step 6</div>



export function AppRouter() {
  return (
    <Routes>
      {/* Marketing/content shell — landing + showcase + blog */}
      <Route element={<PublicLayout />}>   {/* Top Nav for landing page/blog */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/tech-stack" element={<TechStackPage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
      </Route>

      <Route element={<AuthLayout />}>     {/* Header for Login/Sign up */} 
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email/failed" element={<VerifyEmailFailedPage />} />
         {/* Guest Only Route: simple check, if logged in already > redirects to feed */}
        <Route element={<GuestOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>
      </Route>

      

      {/* App shell — sidebar/bottom-bar(in phone). Explore & Profile and single post page are public within it, rest is gated */}
      <Route element={<AppLayout />}>
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/post/:postId" element={<PostDetailPage />} />     {/* Single Post page */}
        <Route path="/u/:username" element={<ProfilePage />} />   {/*any user profile */}  

        {/* Protected Route: If not loggedin, send them to the login page  */}
        <Route element={<ProtectedRoute />}>
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/messages/:conversationId?" element={<MessagesPage />} /> 
             
          <Route path="/notifications" element={<NotificationsPage />} />
          

       
        </Route>
      </Route>

         {/* Author: its own shell */}
         {/* Author Permission: If user does not have permission > redirect to feed  */}
      <Route element={<ProtectedRoute />}>    
          <Route element={<PermissionGuard permission="blog:write" />}>
            <Route path="/author" element={<AuthorLayout />}>
              <Route index element={<AuthorBlogsPage />} />
              <Route path="new" element={<BlogEditorPage />} />
              <Route path="edit/:blogId" element={<BlogEditorPage />} />
            </Route>
          </Route>
      </Route>    


      {/* Settings — its own shell */  }
      {/* Protected Route: If not loggedin, send them to the login page  */}
      <Route element={<ProtectedRoute />}>
            <Route path="/settings" element={<SettingsLayout />}>
              <Route index element={<Navigate to="profile" replace />} />
              <Route path="profile" element={<ProfileTab />} />
              <Route path="security" element={<SecurityTab />} />
              <Route path="notifications" element={<NotificationsTab />} />
              <Route path="appearance" element={<AppearanceTab />} />
              <Route path="apply" element={<RolePermissionTab />} />
              <Route path="reports" element={<MyReportsTab />} />
              <Route path="donate" element={<SupportTab/>} />
            </Route>
      </Route>



      {/* Admin — its own shell */}
      {/* Protected Route: If not loggedin, send them to the login page  */}
      <Route element={<ProtectedRoute />}>
        {/* Role Guard: If user does not have allowed roles > redirect to feed  */}
        <Route element={<RoleGuard allowedRoles={['admin', 'moderator']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="blog/:blogId" element={<AdminBlogReviewPage />} />
            <Route index element={<Navigate to="reports" replace />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route element={<RoleGuard allowedRoles={['admin']} redirectTo="/admin/reports"/>}>
               <Route path="users" element={<AdminUsersPage />} />
               <Route path="emails" element={<AdminEmailsPage />} />
            </Route>   
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}