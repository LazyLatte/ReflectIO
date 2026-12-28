import { Page } from '../components/Page';

const About = () => (
  <Page title="About" back="/" className="text-page">
    <p>
      ReflectRGB is a puzzle game about light. Place mirrors on the grid to bend red, green and blue beams, mix them
      into new colors, and give every target the color it asks for.
    </p>
    <p>
      Made by{' '}
      <a href="https://github.com/LazyLatte" target="_blank" rel="noreferrer">
        LazyLatte (Kuan-Fu Chen)
      </a>
    </p>
  </Page>
);

export default About;
