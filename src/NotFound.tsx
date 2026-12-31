import { KeyLink } from './components/Key';
import { Layout } from './components/Layout';

export default function NotFound() {
  return (
    <Layout>
      <main className="wrap block title missing">
        <h1>Page not found</h1>
        <p className="lead">This page does not exist or has moved.</p>
        <KeyLink look="main" large href="/">
          Open the backtesting tool
        </KeyLink>
      </main>
    </Layout>
  );
}
