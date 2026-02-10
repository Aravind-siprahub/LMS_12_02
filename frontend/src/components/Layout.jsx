import Sidebar from './Sidebar';
import TopBar from './TopBar';

const Layout = ({ children }) => {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-main)' }}>
            <Sidebar />
            <div style={{ marginLeft: '260px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <TopBar />
                <main style={{ padding: '0 40px 40px 40px', flex: 1 }}>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
