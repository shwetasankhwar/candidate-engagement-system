import Sidebar from './Sidebar';
import Toast from './Toast';
import AddCandidateModal from './AddCandidateModal';
import LoginModal from './LoginModal';
import Navbar from './Navbar';
import './Layout.css';

const Layout = ({ children }) => {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="page-container">
          {children}
        </div>
      </main>
      <AddCandidateModal />
      <LoginModal />
    </div>
  );
};

export default Layout;
