import { Composition } from "remotion";
import "./fonts";
import captions from "./data/poc-captions.json";
import { MerakiPoc } from "./MerakiPoc";

export const Root = () => (
  <Composition
    id="MerakiPoc"
    component={MerakiPoc}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={{ captions }}
  />
);
