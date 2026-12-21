import { Outlet } from 'react-router-dom';
import { SiteContentProvider } from '../../context/SiteContentContext.jsx';
import TopBar from './TopBar.jsx';
import Header from './Header.jsx';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function PublicLayout() {
  return (
    <SiteContentProvider>
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <TopBar />
        <Header />
        <Navbar />
        <main id="main-content" className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </SiteContentProvider>
  );
}
