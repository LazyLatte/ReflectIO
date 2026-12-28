import { MenuLink } from '../components/MenuLink';
import { Page } from '../components/Page';
import { tutorials } from '../levels';

const Tutorials = () => (
  <Page title="How to play" back="/" className="tutorials">
    <nav>
      {tutorials.map(({ title }, i) => (
        <MenuLink key={title} to={`/tutorial/${i + 1}`} accent="white">
          {i + 1}. {title}
        </MenuLink>
      ))}
    </nav>
  </Page>
);

export default Tutorials;
