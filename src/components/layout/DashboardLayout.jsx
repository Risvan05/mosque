import Sidebar from './Sidebar.jsx'
import Navbar from './Navbar.jsx'

export default function DashboardLayout({ title, children }) {
  return (
    <div className="flex min-h-screen bg-limestone">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar title={title} />
        <main className="flex-1 px-6 py-8 md:px-10">{children}</main>
      </div>
    </div>
  )
}
