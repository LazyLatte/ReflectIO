import { Board } from '../board/Board';
import { MenuLink } from '../components/MenuLink';
import { Page } from '../components/Page';
import { trace } from '../game/trace';
import { BLUE, GREEN, Level, Mirror, RED } from '../game/types';

const WHITE = RED | GREEN | BLUE;

/** A small solved board that shows what the game is about. */
const demo: Level = {
  width: 7,
  height: 7,
  lasers: [
    { pos: { x: 0, y: 3 }, dir: { x: 1, y: 0 }, color: RED },
    { pos: { x: 3, y: 6 }, dir: { x: 0, y: -1 }, color: GREEN },
    { pos: { x: 6, y: 0 }, dir: { x: -1, y: 1 }, color: BLUE },
  ],
  targets: [
    { pos: { x: 3, y: 3 }, color: WHITE },
    { pos: { x: 5, y: 5 }, color: RED },
    { pos: { x: 1, y: 1 }, color: GREEN },
    { pos: { x: 1, y: 5 }, color: BLUE },
  ],
  reflectors: [WHITE],
  lenses: [WHITE],
};
const demoMirrors: Mirror[] = [
  { id: 0, kind: 'reflector', color: WHITE, cell: { x: 5, y: 3 }, deg: 315 },
  { id: 1, kind: 'lens', color: WHITE, cell: { x: 3, y: 1 }, deg: 135 },
];
const demoResult = trace(demo, demoMirrors);

const Home = () => (
  <Page className="home">
    <div className="home-board" aria-hidden="true">
      <Board level={demo} mirrors={demoMirrors} result={demoResult} />
    </div>
    <div className="home-menu">
      <h1 className="logo">
        Reflect<span className="r">R</span><span className="g">G</span><span className="b">B</span>
      </h1>
      <nav>
        <MenuLink to="/select" accent="red">Start</MenuLink>
        <MenuLink to="/tutorial" accent="green">How to play</MenuLink>
        <MenuLink to="/about" accent="blue">About</MenuLink>
      </nav>
    </div>
  </Page>
);

export default Home;
