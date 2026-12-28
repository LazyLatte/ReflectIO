import { Link } from 'react-router-dom';
import { Page } from '../components/Page';

const NotFound = () => (
  <Page title="Not found" back="/" className="text-page">
    <p>There is nothing at this address.</p>
    <Link className="button primary" to="/">Go to the start page</Link>
  </Page>
);

export default NotFound;
